import { parse as parseDomain } from 'tldts';
import type {
  UrlFindings,
  UrlIndicatorFinding,
} from '@cyberrakshak/shared';

const OFFLINE_URL_LIMITATIONS: readonly string[] = [
  'Analyzed URL syntax and structure offline only — CyberRakshak AI never opens, fetches, resolves, or executes submitted links.',
  'Cannot verify live webpage content, domain registration age (WHOIS), TLS certificate validity, or real-time external reputation feeds.',
  'HTTPS indicates transport encryption only and does not guarantee that a website or sender is legitimate.',
  'Ordinary login paths (such as /login or /signin) appear on legitimate sites and are never treated alone as proof of phishing.',
];

const DANGEROUS_SCHEMES = new Set([
  'javascript:',
  'data:',
  'vbscript:',
  'file:',
  'blob:',
  'about:',
]);

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'rb.gy',
  'is.gd',
  'cutt.ly',
  'ow.ly',
  'shorturl.at',
  'rebrand.ly',
  'tiny.cc',
  'bit.do',
  's.id',
  'v.gd',
]);

const RESERVED_SECOND_LEVEL_DOMAINS = new Set([
  'example.com',
  'example.net',
  'example.org',
]);

const RESERVED_TLDS = new Set(['example', 'invalid', 'test', 'localhost']);

const ORDINARY_LOGIN_PATH_RE =
  /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:login|signin|sign-in|log-in|auth(?:\/login|\/signin)?|account(?:\/login|\/signin)?|sso\/login)\/?$/i;

interface ProtectedBrandRule {
  brand: string;
  officialDomains: readonly string[];
}

const PROTECTED_BRANDS: readonly ProtectedBrandRule[] = [
  { brand: 'PayPal', officialDomains: ['paypal.com', 'paypal.me'] },
  { brand: 'Google', officialDomains: ['google.com', 'google.co.in', 'gmail.com'] },
  { brand: 'Microsoft', officialDomains: ['microsoft.com', 'live.com', 'outlook.com', 'office.com'] },
  { brand: 'Apple', officialDomains: ['apple.com', 'icloud.com'] },
  { brand: 'Amazon', officialDomains: ['amazon.com', 'amazon.in', 'amazon.co.uk', 'amzn.to'] },
  { brand: 'Netflix', officialDomains: ['netflix.com'] },
  { brand: 'WhatsApp', officialDomains: ['whatsapp.com', 'wa.me'] },
  { brand: 'HDFC Bank', officialDomains: ['hdfcbank.com', 'hdfc.com'] },
  { brand: 'ICICI Bank', officialDomains: ['icicibank.com'] },
  { brand: 'State Bank of India (SBI)', officialDomains: ['sbi.co.in', 'onlinesbi.sbi', 'bank.sbi'] },
  { brand: 'Axis Bank', officialDomains: ['axisbank.com'] },
  { brand: 'Kotak Mahindra Bank', officialDomains: ['kotak.com'] },
  { brand: 'Paytm', officialDomains: ['paytm.com'] },
  { brand: 'PhonePe', officialDomains: ['phonepe.com'] },
  { brand: 'NPCI / UPI', officialDomains: ['npci.org.in'] },
  { brand: 'UIDAI / Aadhaar', officialDomains: ['uidai.gov.in'] },
  { brand: 'Income Tax India', officialDomains: ['incometax.gov.in', 'incometaxindia.gov.in'] },
  { brand: 'FedEx', officialDomains: ['fedex.com'] },
  { brand: 'DHL', officialDomains: ['dhl.com'] },
  { brand: 'Chase', officialDomains: ['chase.com'] },
  { brand: 'Bank of America', officialDomains: ['bankofamerica.com'] },
];

const REDIRECT_PARAM_NAMES = new Set([
  'redirect',
  'redirect_uri',
  'redirect_url',
  'next',
  'return',
  'return_url',
  'returnto',
  'url',
  'target',
  'dest',
  'destination',
  'continue',
  'goto',
]);

function normalizeConfusables(input: string): string {
  return input
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/5/g, 's')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) {
    return 99;
  }

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array.from({ length: n + 1 }, () => 0)
  );

  for (let i = 0; i <= m; i++) dp[i]![0] = i;
  for (let j = 0; j <= n; j++) dp[0]![j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i]![j] = Math.min(
        dp[i - 1]![j]! + 1,
        dp[i]![j - 1]! + 1,
        dp[i - 1]![j - 1]! + cost
      );
    }
  }

  return dp[m]![n]!;
}

function extractRawAuthority(rawUrl: string): string {
  const schemeIdx = rawUrl.indexOf('://');
  if (schemeIdx === -1) {
    return '';
  }
  const afterScheme = rawUrl.slice(schemeIdx + 3);
  const slashIdx = afterScheme.search(/[/?#]/);
  return slashIdx === -1 ? afterScheme : afterScheme.slice(0, slashIdx);
}

function checkReservedExampleDomain(
  hostname: string,
  registrableDomain: string | null,
  publicSuffix: string | null
): boolean {
  if (hostname === 'localhost') {
    return true;
  }
  if (registrableDomain && RESERVED_SECOND_LEVEL_DOMAINS.has(registrableDomain)) {
    return true;
  }
  if (publicSuffix && RESERVED_TLDS.has(publicSuffix)) {
    return true;
  }
  const lastLabel = hostname.split('.').pop() ?? '';
  if (RESERVED_TLDS.has(lastLabel)) {
    return true;
  }
  // RFC 5737 documentation IPv4 prefixes: 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24
  if (
    hostname.startsWith('192.0.2.') ||
    hostname.startsWith('198.51.100.') ||
    hostname.startsWith('203.0.113.')
  ) {
    return true;
  }
  return false;
}

/**
 * Performs offline, SSRF-safe URL structure and indicator analysis using tldts.
 * Never performs DNS lookups or outbound HTTP requests.
 */
export function analyzeUrlStructure(rawUrlInput: string): UrlFindings {
  const rawUrl = rawUrlInput.trim();
  const indicators: UrlIndicatorFinding[] = [];

  const schemePrefixMatch = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(rawUrl);
  const rawScheme = schemePrefixMatch?.[1]
    ? `${schemePrefixMatch[1].toLowerCase()}:`
    : undefined;

  if (rawScheme && DANGEROUS_SCHEMES.has(rawScheme)) {
    indicators.push({
      code: 'dangerous_scheme',
      severity: 'critical',
      title: `Dangerous executable or data URL scheme (${rawScheme})`,
      detail: `Links beginning with "${rawScheme}" can execute scripts or embed deceptive payloads rather than navigating to a normal website.`,
    });

    return {
      rawUrl,
      validSyntax: true,
      scheme: rawScheme,
      isHttps: false,
      isReservedExampleDomain: false,
      hasOrdinaryLoginPath: false,
      indicators,
      limitations: [...OFFLINE_URL_LIMITATIONS],
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    indicators.push({
      code: 'invalid_syntax',
      severity: 'moderate',
      title: 'Malformed or incomplete URL syntax',
      detail:
        'The submitted link could not be parsed as a standard URL with an explicit web scheme.',
    });

    return {
      rawUrl,
      validSyntax: false,
      ...(rawScheme ? { scheme: rawScheme } : {}),
      isHttps: false,
      isReservedExampleDomain: false,
      hasOrdinaryLoginPath: false,
      indicators,
      limitations: [...OFFLINE_URL_LIMITATIONS],
    };
  }

  const scheme = parsed.protocol.toLowerCase();
  const hostname = parsed.hostname.toLowerCase();
  const isHttps = scheme === 'https:';
  const hasOrdinaryLoginPath = ORDINARY_LOGIN_PATH_RE.test(parsed.pathname);

  if (scheme !== 'http:' && scheme !== 'https:') {
    indicators.push({
      code: 'unsupported_scheme',
      severity: 'high',
      title: `Unsupported or non-web URL scheme (${scheme})`,
      detail: `This link uses "${scheme}" instead of standard web HTTPS. Non-web schemes can trigger local apps or unexpected handlers.`,
    });
  } else if (scheme === 'http:') {
    indicators.push({
      code: 'non_https',
      severity: 'moderate',
      title: 'Unencrypted HTTP connection (non-HTTPS)',
      detail:
        'Traffic over plain HTTP is unencrypted. Sensitive logins or payments should never occur on HTTP pages.',
    });
  }

  if (parsed.username.length > 0 || parsed.password.length > 0) {
    indicators.push({
      code: 'embedded_credentials',
      severity: 'high',
      title: 'Embedded username or password in URL',
      detail:
        'Using "@" in a URL authority (e.g., https://trusted.com@other.site) is a classic deception trick to mask the real host.',
    });
  }

  const rawAuthority = extractRawAuthority(rawUrl);
  const rawHostOnly = rawAuthority.includes('@')
    ? rawAuthority.slice(rawAuthority.lastIndexOf('@') + 1)
    : rawAuthority;
  const hasNonAsciiHost = /[^\x20-\x7e]/.test(rawHostOnly);
  const hasPunycode = hostname.includes('xn--');

  if (hasPunycode || hasNonAsciiHost) {
    indicators.push({
      code: 'punycode_or_unicode',
      severity: 'high',
      title: 'Internationalized (Unicode / Punycode) domain characters',
      detail:
        'The domain uses Punycode (xn--) or non-ASCII Unicode characters, which can be abused in lookalike homograph attacks.',
    });
  }

  const domainInfo = parseDomain(hostname, { allowPrivateDomains: true });
  const isIpHost =
    domainInfo.isIp === true ||
    /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname) ||
    hostname.startsWith('[') ||
    /^(0x[0-9a-f]+|\d{8,10})$/i.test(hostname);

  const registrableDomain = domainInfo.domain ?? null;
  const publicSuffix = domainInfo.publicSuffix ?? null;
  const subdomain = domainInfo.subdomain ?? null;
  const domainWithoutSuffix = (domainInfo.domainWithoutSuffix ?? '').toLowerCase();

  const isReservedExampleDomain = checkReservedExampleDomain(
    hostname,
    registrableDomain,
    publicSuffix
  );

  if (isReservedExampleDomain) {
    indicators.push({
      code: 'reserved_example_domain',
      severity: 'info',
      title: `Reserved documentation/testing domain (${hostname})`,
      detail:
        'This hostname belongs to an RFC 2606 / RFC 6761 reserved example, test, invalid, or documentation namespace that cannot be registered for live public websites.',
    });
  }

  if (isIpHost && !isReservedExampleDomain) {
    indicators.push({
      code: 'ip_address_host',
      severity: 'high',
      title: 'Direct IP-address host instead of a domain name',
      detail:
        'Legitimate consumer banking, shopping, and login portals rarely ask users to sign in via a raw IP address.',
    });
  }

  if (registrableDomain && URL_SHORTENERS.has(registrableDomain)) {
    indicators.push({
      code: 'url_shortener',
      severity: 'moderate',
      title: `URL shortening service (${registrableDomain})`,
      detail:
        'Shortened links conceal the true destination domain until visited. Avoid entering credentials after following shortened links.',
    });
  }

  if (registrableDomain && !isIpHost) {
    const normalizedSubdomain = normalizeConfusables(subdomain ?? '');
    const normalizedDomainLabel = normalizeConfusables(domainWithoutSuffix);

    for (const rule of PROTECTED_BRANDS) {
      const brandToken = rule.brand.toLowerCase().replace(/[^a-z0-9]/g, '');
      const shortBrandTokens = [
        brandToken,
        ...rule.officialDomains
          .map((d) => d.split('.')[0] ?? '')
          .filter((t) => t.length >= 3),
      ];
      const isOfficialDomain = rule.officialDomains.includes(registrableDomain);

      if (isOfficialDomain) {
        continue;
      }

      const matchedSubdomainToken = shortBrandTokens.find(
        (token) => token.length >= 3 && normalizedSubdomain.includes(token)
      );

      if (matchedSubdomainToken) {
        indicators.push({
          code: 'misleading_subdomain',
          severity: 'high',
          title: `Misleading subdomain referencing ${rule.brand}`,
          detail: isReservedExampleDomain
            ? `Subdomain "${matchedSubdomainToken}" mimics ${rule.brand} inside a reserved example/test domain (${hostname}).`
            : `The subdomain mentions "${matchedSubdomainToken}", while the actual registrable domain is "${registrableDomain}". Attackers use trusted brand names in subdomains to disguise unrelated hosts.`,
          matchedBrand: rule.brand,
        });
        break;
      }

      if (isReservedExampleDomain) {
        continue;
      }

      const primaryToken = rule.officialDomains[0]?.split('.')[0] ?? brandToken;
      const containsBrandWithExtras =
        primaryToken.length >= 4 &&
        (normalizedDomainLabel.includes(primaryToken) ||
          (domainWithoutSuffix.includes('-') &&
            domainWithoutSuffix
              .split('-')
              .some((part) => normalizeConfusables(part) === primaryToken)));

      const editDistance =
        primaryToken.length >= 4
          ? levenshtein(normalizedDomainLabel, primaryToken)
          : 99;

      if (
        containsBrandWithExtras ||
        (editDistance > 0 && editDistance <= 2 && primaryToken.length >= 5) ||
        (normalizeConfusables(domainWithoutSuffix) === primaryToken &&
          domainWithoutSuffix !== primaryToken)
      ) {
        indicators.push({
          code: 'lookalike_domain',
          severity: 'high',
          title: `Potential lookalike or impersonated domain (${registrableDomain})`,
          detail: `The registrable domain "${registrableDomain}" closely resembles or embeds "${rule.brand}" without matching its official domain (${rule.officialDomains[0]}).`,
          matchedBrand: rule.brand,
        });
        break;
      }
    }
  }

  const percentMatches = rawUrl.match(/%[0-9a-fA-F]{2}/g) ?? [];
  if (
    /%25[0-9a-fA-F]{2}/i.test(rawUrl) ||
    /%40/.test(rawAuthority) ||
    percentMatches.length >= 8
  ) {
    indicators.push({
      code: 'unusual_encoding',
      severity: 'moderate',
      title: 'Unusual URL percent-encoding patterns',
      detail:
        'Heavy or nested percent-encoding can obscure the real path, host delimiters, or redirect target.',
    });
  }

  const subdomainDepth = subdomain
    ? subdomain.split('.').filter(Boolean).length
    : 0;
  const queryParamKeys = Array.from(new Set(parsed.searchParams.keys()));
  const suspiciousRedirectKeys = queryParamKeys.filter((k) =>
    REDIRECT_PARAM_NAMES.has(k.toLowerCase())
  );

  if (suspiciousRedirectKeys.length > 0) {
    indicators.push({
      code: 'suspicious_redirect_param',
      severity: 'moderate',
      title: `Redirect query parameter detected (${suspiciousRedirectKeys.slice(0, 3).join(', ')})`,
      detail:
        'Links containing redirect parameters can forward users from an initial domain to an untrusted third-party site.',
    });
  }

  if (
    rawUrl.length > 160 ||
    subdomainDepth >= 3 ||
    queryParamKeys.length >= 6
  ) {
    indicators.push({
      code: 'excessive_complexity',
      severity: 'low',
      title: 'Unusually complex URL structure',
      detail: `Observed ${rawUrl.length} characters, ${subdomainDepth} subdomain level(s), and ${queryParamKeys.length} query parameter key(s).`,
    });
  }

  return {
    rawUrl,
    normalizedUrl: parsed.href,
    validSyntax: true,
    scheme,
    hostname,
    registrableDomain,
    publicSuffix,
    subdomain,
    isHttps,
    isReservedExampleDomain,
    hasOrdinaryLoginPath,
    indicators,
    limitations: [...OFFLINE_URL_LIMITATIONS],
  };
}
