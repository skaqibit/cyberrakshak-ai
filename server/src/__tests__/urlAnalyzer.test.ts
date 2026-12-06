import { afterEach, describe, expect, it, vi } from 'vitest';
import { analyzeUrlStructure } from '../services/urlAnalyzer.js';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('urlAnalyzer (offline SSRF-safe URL intelligence)', () => {
  it('never executes outbound network calls via fetch', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    analyzeUrlStructure('https://login.paypal.com.evil.co.uk/auth?next=1');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('recognizes legitimate HTTPS URLs without deception flags', () => {
    const result = analyzeUrlStructure('https://www.paypal.com/signin');
    expect(result.validSyntax).toBe(true);
    expect(result.isHttps).toBe(true);
    expect(result.registrableDomain).toBe('paypal.com');
    expect(result.publicSuffix).toBe('com');
    expect(result.indicators).toHaveLength(0);
    expect(result.limitations.length).toBeGreaterThanOrEqual(2);
  });

  it('detects misleading brand subdomains via Public Suffix List parsing', () => {
    const result = analyzeUrlStructure(
      'https://login.paypal.com.verify-user.co.uk/session'
    );
    expect(result.registrableDomain).toBe('verify-user.co.uk');
    expect(result.publicSuffix).toBe('co.uk');
    expect(result.indicators.some((i) => i.code === 'misleading_subdomain')).toBe(
      true
    );
  });

  it('detects misspelled / lookalike registrable domains', () => {
    const result = analyzeUrlStructure(
      'https://paypa1-account-check.com/login'
    );
    expect(result.indicators.some((i) => i.code === 'lookalike_domain')).toBe(
      true
    );
  });

  it('detects Unicode and Punycode domain indicators', () => {
    const puny = analyzeUrlStructure('https://xn--pypal-kva.com/login');
    expect(puny.indicators.some((i) => i.code === 'punycode_or_unicode')).toBe(
      true
    );

    const unicode = analyzeUrlStructure('https://pаypal-check.com/login');
    expect(
      unicode.indicators.some((i) => i.code === 'punycode_or_unicode')
    ).toBe(true);
  });

  it('detects IP hosts, URL shorteners, embedded credentials, non-HTTPS, encoding, and complexity', () => {
    const ipUrl = analyzeUrlStructure('http://192.168.1.50/banking/login');
    expect(ipUrl.indicators.some((i) => i.code === 'ip_address_host')).toBe(true);
    expect(ipUrl.indicators.some((i) => i.code === 'non_https')).toBe(true);

    const shortener = analyzeUrlStructure('https://bit.ly/3xY9zAb');
    expect(shortener.indicators.some((i) => i.code === 'url_shortener')).toBe(
      true
    );

    const creds = analyzeUrlStructure('https://sbi.co.in@evil-login.org/auth');
    expect(creds.indicators.some((i) => i.code === 'embedded_credentials')).toBe(
      true
    );

    const encodedComplex = analyzeUrlStructure(
      'https://portal.example.org/auth?redirect=https://other.invalid&a=1&b=2&c=3&d=4&e=5&f=6&x=%252f%252f'
    );
    expect(
      encodedComplex.indicators.some((i) => i.code === 'unusual_encoding')
    ).toBe(true);
    expect(
      encodedComplex.indicators.some(
        (i) => i.code === 'suspicious_redirect_param'
      )
    ).toBe(true);
    expect(
      encodedComplex.indicators.some((i) => i.code === 'excessive_complexity')
    ).toBe(true);
  });

  it('flags dangerous and unsupported URL schemes and malformed syntax', () => {
    const jsUrl = analyzeUrlStructure('javascript:alert(document.cookie)');
    expect(jsUrl.validSyntax).toBe(true);
    expect(jsUrl.indicators.some((i) => i.code === 'dangerous_scheme')).toBe(
      true
    );

    const ftpUrl = analyzeUrlStructure('ftp://files.example.org/payload');
    expect(ftpUrl.indicators.some((i) => i.code === 'unsupported_scheme')).toBe(
      true
    );

    const invalid = analyzeUrlStructure('not a valid url');
    expect(invalid.validSyntax).toBe(false);
    expect(invalid.indicators.some((i) => i.code === 'invalid_syntax')).toBe(
      true
    );
  });

  it('recognizes reserved RFC 2606 / RFC 6761 example domains and does not treat ordinary login paths as proof of phishing', () => {
    const exampleLogin = analyzeUrlStructure('https://example.com/login');
    expect(exampleLogin.validSyntax).toBe(true);
    expect(exampleLogin.isReservedExampleDomain).toBe(true);
    expect(exampleLogin.hasOrdinaryLoginPath).toBe(true);
    expect(
      exampleLogin.indicators.some((i) => i.code === 'reserved_example_domain')
    ).toBe(true);
    expect(
      exampleLogin.indicators.filter((i) => i.severity !== 'info')
    ).toHaveLength(0);

    const testDomain = analyzeUrlStructure('https://portal.sample.test/signin');
    expect(testDomain.isReservedExampleDomain).toBe(true);
    expect(testDomain.hasOrdinaryLoginPath).toBe(true);
    expect(
      testDomain.indicators.filter((i) => i.severity !== 'info')
    ).toHaveLength(0);

    const ordinaryPublicLogin = analyzeUrlStructure('https://github.com/login');
    expect(ordinaryPublicLogin.isReservedExampleDomain).toBe(false);
    expect(ordinaryPublicLogin.hasOrdinaryLoginPath).toBe(true);
    expect(ordinaryPublicLogin.indicators).toHaveLength(0);
  });

  it('catches control-character obfuscated dangerous schemes and localizes findings in Hindi and Bengali', () => {
    const tabJs = analyzeUrlStructure('java\tscript:alert(1)', 'en');
    expect(tabJs.indicators.some((i) => i.code === 'dangerous_scheme')).toBe(
      true
    );
    expect(tabJs.indicators[0]?.severity).toBe('critical');

    const hiResult = analyzeUrlStructure(
      'https://irctc-ticket-refund.com/login',
      'hi'
    );
    expect(hiResult.indicators.some((i) => i.code === 'lookalike_domain')).toBe(
      true
    );
    expect(hiResult.indicators[0]?.title).toMatch(/[\u0900-\u097F]/);
    expect(hiResult.limitations[0]).toMatch(/[\u0900-\u097F]/);

    const bnResult = analyzeUrlStructure(
      'https://epfindia.fake-claim.co.in/auth',
      'bn'
    );
    expect(
      bnResult.indicators.some((i) => i.code === 'misleading_subdomain')
    ).toBe(true);
    expect(bnResult.indicators[0]?.title).toMatch(/[\u0980-\u09FF]/);
    expect(bnResult.limitations[0]).toMatch(/[\u0980-\u09FF]/);
  });
});
