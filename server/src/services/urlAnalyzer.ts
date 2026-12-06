import { parse as parseDomain } from 'tldts';
import {
  resolveUiLanguage,
  type SupportedLanguage,
  type UiLanguage,
  type UrlFindings,
  type UrlIndicatorFinding,
} from '@cyberrakshak/shared';

const OFFLINE_URL_LIMITATIONS_BY_LANG: Record<UiLanguage, readonly string[]> = {
  en: [
    'Analyzed URL syntax and structure offline only — CyberRakshak AI never opens, fetches, resolves, or executes submitted links.',
    'Cannot verify live webpage content, domain registration age (WHOIS), TLS certificate validity, or real-time external reputation feeds.',
    'HTTPS indicates transport encryption only and does not guarantee that a website or sender is legitimate.',
    'Ordinary login paths (such as /login or /signin) appear on legitimate sites and are never treated alone as proof of phishing.',
  ],
  hi: [
    'URL के सिंटैक्स और संरचना की केवल ऑफ़लाइन जांच की गई है — CyberRakshak AI कभी भी दिए गए लिंक को खोलता, फ़ेच या निष्पादित नहीं करता।',
    'लाइव वेबपेज सामग्री, डोमेन पंजीकरण अवधि (WHOIS), TLS प्रमाणपत्र की वैधता या रीयल-टाइम बाहरी प्रतिष्ठा फ़ीड की पुष्टि नहीं की जा सकती।',
    'HTTPS केवल डेटा एन्क्रिप्शन का संकेत देता है; यह वेबसाइट या भेजने वाले के असली होने की गारंटी नहीं देता।',
    'सामान्य लॉगिन पथ (जैसे /login या /signin) वैध वेबसाइटों पर भी होते हैं और इन्हें अकेले फ़िशिंग का प्रमाण नहीं माना जाता।',
  ],
  bn: [
    'শুধুমাত্র অফলাইনে URL-এর গঠন ও সিনট্যাক্স বিশ্লেষণ করা হয়েছে — CyberRakshak AI কখনোই জমা দেওয়া লিংক খোলে না, ফেচ করে না বা চালায় না।',
    'লাইভ ওয়েবপেজের বিষয়বস্তু, ডোমেইন রেজিস্ট্রেশনের বয়স (WHOIS), TLS সার্টিফিকেটের বৈধতা বা রিয়েল-টাইম বাহ্যিক রেপুটেশন ফিড যাচাই করা সম্ভব নয়।',
    'HTTPS শুধুমাত্র ট্রান্সপোর্ট এনক্রিপশন বোঝায়; এটি কোনো ওয়েবসাইট বা প্রেরকের বৈধতার গ্যারান্টি দেয় না।',
    'সাধারণ লগইন পাথ (যেমন /login বা /signin) বৈধ সাইটেও থাকে এবং অন্য প্রমাণ ছাড়া এগুলোকে এককভাবে ফিশিংয়ের প্রমাণ ধরা হয় না।',
  ],
};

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
  { brand: 'Flipkart', officialDomains: ['flipkart.com'] },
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
  { brand: 'EPFO', officialDomains: ['epfindia.gov.in'] },
  { brand: 'IRCTC', officialDomains: ['irctc.co.in'] },
  { brand: 'India Post', officialDomains: ['indiapost.gov.in'] },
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

function localizeUrlMessages(lang: UiLanguage) {
  switch (lang) {
    case 'hi':
      return {
        dangerousSchemeTitle: (scheme: string) =>
          `खतरनाक निष्पादन योग्य या डेटा URL स्कीम (${scheme})`,
        dangerousSchemeDetail: (scheme: string) =>
          `"${scheme}" से शुरू होने वाले लिंक सामान्य वेबसाइट खोलने के बजाय स्क्रिप्ट चला सकते हैं या भ्रामक पेलोड लोड कर सकते हैं।`,
        invalidSyntaxTitle: 'अधूरा या अमान्य URL सिंटैक्स',
        invalidSyntaxDetail:
          'दिए गए लिंक को स्पष्ट वेब स्कीम वाले मानक URL के रूप में पढ़ा नहीं जा सका।',
        unsupportedSchemeTitle: (scheme: string) =>
          `असमर्थित या गैर-वेब URL स्कीम (${scheme})`,
        unsupportedSchemeDetail: (scheme: string) =>
          `यह लिंक मानक HTTPS के बजाय "${scheme}" का उपयोग करता है। गैर-वेब स्कीम डिवाइस पर स्थानीय ऐप या अनपेक्षित हैंडलर शुरू कर सकती हैं।`,
        nonHttpsTitle: 'बिना एन्क्रिप्शन वाला HTTP कनेक्शन (गैर-HTTPS)',
        nonHttpsDetail:
          'सामान्य HTTP पर डेटा एन्क्रिप्टेड नहीं होता। संवेदनशील लॉगिन या भुगतान कभी भी HTTP पृष्ठों पर नहीं करने चाहिए।',
        embeddedCredsTitle: 'URL में एम्बेडेड उपयोगकर्ता नाम या पासवर्ड',
        embeddedCredsDetail:
          'URL में "@" (जैसे https://trusted.com@other.site) का उपयोग असली होस्ट को छिपाने की एक आम भ्रामक तकनीक है।',
        punycodeTitle: 'अंतर्राष्ट्रीय (Unicode / Punycode) डोमेन वर्ण',
        punycodeDetail:
          'डोमेन में Punycode (xn--) या गैर-ASCII Unicode वर्ण हैं, जिनका उपयोग मिलते-जुलते नकली (होमोग्राफ़) हमलों में किया जा सकता है।',
        reservedTitle: (hostname: string) =>
          `आरक्षित दस्तावेज़/परीक्षण डोमेन (${hostname})`,
        reservedDetail:
          'यह होस्टनेम RFC 2606 / RFC 6761 आरक्षित उदाहरण, परीक्षण या दस्तावेज़ीकरण नेमस्पेस से संबंधित है और लाइव सार्वजनिक वेबसाइट नहीं हो सकता।',
        ipHostTitle: 'डोमेन नाम के बजाय सीधा IP-पता होस्ट',
        ipHostDetail:
          'वैध बैंक, शॉपिंग और सरकारी लॉगिन पोर्टल शायद ही कभी उपयोगकर्ताओं से सीधे IP पते पर साइन-इन करने को कहते हैं।',
        shortenerTitle: (domain: string) => `URL शॉर्टनिंग सेवा (${domain})`,
        shortenerDetail:
          'छोटे किए गए लिंक खुलने तक असली गंतव्य डोमेन को छिपाते हैं। शॉर्ट लिंक खोलने के बाद क्रेडेंशियल दर्ज करने से बचें।',
        misleadingSubdomainTitle: (brand: string) =>
          `${brand} का हवाला देने वाला भ्रामक सबडोमेन`,
        misleadingSubdomainReservedDetail: (token: string, brand: string, hostname: string) =>
          `सबडोमेन "${token}" एक आरक्षित परीक्षण डोमेन (${hostname}) के भीतर ${brand} की नकल करता है।`,
        misleadingSubdomainDetail: (token: string, regDomain: string) =>
          `सबडोमेन में "${token}" लिखा है, जबकि वास्तविक पंजीकृत डोमेन "${regDomain}" है। हमलावर किसी असंबंधित साइट को असली दिखाने के लिए सबडोमेन में विश्वसनीय ब्रांड नाम डालते हैं।`,
        lookalikeTitle: (regDomain: string) =>
          `संभावित मिलता-जुलता या नकली डोमेन (${regDomain})`,
        lookalikeDetail: (regDomain: string, brand: string, official: string) =>
          `पंजीकृत डोमेन "${regDomain}" इसके आधिकारिक डोमेन (${official}) से मेल खाए बिना "${brand}" जैसा दिखता या उसका नाम शामिल करता है।`,
        unusualEncodingTitle: 'असामान्य URL प्रतिशत-एन्कोडिंग पैटर्न',
        unusualEncodingDetail:
          'अत्यधिक या नेस्टेड प्रतिशत-एन्कोडिंग वास्तविक पथ, होस्ट सीमा या रीडायरेक्ट लक्ष्य को छिपा सकती है।',
        redirectParamTitle: (keys: string) =>
          `रीडायरेक्ट क्वेरी पैरामीटर पाया गया (${keys})`,
        redirectParamDetail:
          'रीडायरेक्ट पैरामीटर वाले लिंक उपयोगकर्ता को प्रारंभिक डोमेन से किसी अविश्वसनीय बाहरी साइट पर भेज सकते हैं।',
        complexityTitle: 'असामान्य रूप से जटिल URL संरचना',
        complexityDetail: (len: number, subDepth: number, keysLen: number) =>
          `URL में ${len} वर्ण, ${subDepth} सबडोमेन स्तर और ${keysLen} क्वेरी पैरामीटर कुंजियां देखी गईं।`,
      };
    case 'bn':
      return {
        dangerousSchemeTitle: (scheme: string) =>
          `বিপজ্জনক এক্সিকিউটেবল বা ডেটা URL স্কিম (${scheme})`,
        dangerousSchemeDetail: (scheme: string) =>
          `"${scheme}" দিয়ে শুরু হওয়া লিংক সাধারণ ওয়েবসাইটে না নিয়ে স্ক্রিপ্ট চালাতে বা প্রতারণামূলক পেলোড লোড করতে পারে।`,
        invalidSyntaxTitle: 'অসম্পূর্ণ বা অকার্যকর URL সিনট্যাক্স',
        invalidSyntaxDetail:
          'জমা দেওয়া লিংকটি স্পষ্ট ওয়েব স্কিমসহ একটি আদর্শ URL হিসেবে বিশ্লেষণ করা যায়নি।',
        unsupportedSchemeTitle: (scheme: string) =>
          `অসমর্থিত বা নন-ওয়েব URL স্কিম (${scheme})`,
        unsupportedSchemeDetail: (scheme: string) =>
          `এই লিংকটি সাধারণ HTTPS-এর বদলে "${scheme}" ব্যবহার করছে। নন-ওয়েব স্কিম ডিভাইসের স্থানীয় অ্যাপ বা অপ্রত্যাশিত হ্যান্ডলার চালু করতে পারে।`,
        nonHttpsTitle: 'এনক্রিপশনবিহীন HTTP সংযোগ (নন-HTTPS)',
        nonHttpsDetail:
          'সাধারণ HTTP সংযোগ এনক্রিপ্টেড নয়। সংবেদনশীল লগইন বা পেমেন্ট কখনোই HTTP পৃষ্ঠায় করা উচিত নয়।',
        embeddedCredsTitle: 'URL-এ এম্বেডেড ইউজারনেম বা পাসওয়ার্ড',
        embeddedCredsDetail:
          'URL-এ "@" (যেমন https://trusted.com@other.site) ব্যবহার করা প্রকৃত হোস্ট লুকানোর একটি পুরনো প্রতারণার কৌশল।',
        punycodeTitle: 'আন্তর্জাতিক (Unicode / Punycode) ডোমেইন অক্ষর',
        punycodeDetail:
          'ডোমেইনে Punycode (xn--) বা নন-ASCII Unicode অক্ষর রয়েছে, যা দেখতে একই রকম নকল (হোমোগ্রাফ) আক্রমণে ব্যবহৃত হতে পারে।',
        reservedTitle: (hostname: string) =>
          `সংরক্ষিত ডকুমেন্টেশন/পরীক্ষামূলক ডোমেইন (${hostname})`,
        reservedDetail:
          'এই হোস্টনেমটি RFC 2606 / RFC 6761 সংরক্ষিত উদাহরণ বা পরীক্ষার নেমস্পেসের অন্তর্ভুক্ত এবং এটি কোনো লাইভ পাবলিক ওয়েবসাইট হতে পারে না।',
        ipHostTitle: 'ডোমেইন নামের বদলে সরাসরি IP-ঠিকানা হোস্ট',
        ipHostDetail:
          'বৈধ ব্যাংক, শপিং বা সরকারি লগইন পোর্টাল সাধারণত ব্যবহারকারীদের সরাসরি IP ঠিকানায় সাইন-ইন করতে বলে না।',
        shortenerTitle: (domain: string) => `URL শর্টেনিং পরিষেবা (${domain})`,
        shortenerDetail:
          'ছোট করা লিংক খোলার আগে আসল গন্তব্য ডোমেইন আড়াল করে। শর্ট লিংক খোলার পর কখনোই পাসওয়ার্ড বা OTP দেবেন না।',
        misleadingSubdomainTitle: (brand: string) =>
          `${brand}-এর নাম ব্যবহারকারী বিভ্রান্তিকর সাবডোমেইন`,
        misleadingSubdomainReservedDetail: (token: string, brand: string, hostname: string) =>
          `সাবডোমেইন "${token}" একটি সংরক্ষিত পরীক্ষামূলক ডোমেইনের (${hostname}) ভেতরে ${brand}-এর অনুকরণ করছে।`,
        misleadingSubdomainDetail: (token: string, regDomain: string) =>
          `সাবডোমেইনে "${token}" উল্লেখ আছে, কিন্তু আসল নিবন্ধিত ডোমেইন হলো "${regDomain}"। প্রতারকরা অন্য সাইটকে আসল দেখাতে সাবডোমেইনে পরিচিত ব্র্যান্ডের নাম ব্যবহার করে।`,
        lookalikeTitle: (regDomain: string) =>
          `সম্ভাব্য অনুরূপ বা ছদ্মবেশী ডোমেইন (${regDomain})`,
        lookalikeDetail: (regDomain: string, brand: string, official: string) =>
          `নিবন্ধিত ডোমেইন "${regDomain}" তার আসল ডোমেইন (${official})-এর সাথে না মিলেও "${brand}"-এর মতো দেখতে বা নামটি ধারণ করছে।`,
        unusualEncodingTitle: 'অস্বাভাবিক URL পার্সেন্ট-এনকোডিং প্যাটার্ন',
        unusualEncodingDetail:
          'অতিরিক্ত বা নেস্টেড পার্সেন্ট-এনকোডিং আসল পাথ, হোস্ট বা রিডাইরেক্ট গন্তব্য লুকানোর জন্য ব্যবহৃত হতে পারে।',
        redirectParamTitle: (keys: string) =>
          `রিডাইরেক্ট কোয়েরি প্যারামিটার শনাক্ত হয়েছে (${keys})`,
        redirectParamDetail:
          'রিডাইরেক্ট প্যারামিটারযুক্ত লিংক ব্যবহারকারীকে প্রথম ডোমেইন থেকে অন্য অবিশ্বস্ত সাইটে পাঠিয়ে দিতে পারে।',
        complexityTitle: 'অস্বাভাবিক জটিল URL গঠন',
        complexityDetail: (len: number, subDepth: number, keysLen: number) =>
          `লিংকটিতে ${len}টি অক্ষর, ${subDepth}টি সাবডোমেইন স্তর এবং ${keysLen}টি কোয়েরি প্যারামিটার কী দেখা গেছে।`,
      };
    default:
      return {
        dangerousSchemeTitle: (scheme: string) =>
          `Dangerous executable or data URL scheme (${scheme})`,
        dangerousSchemeDetail: (scheme: string) =>
          `Links beginning with "${scheme}" can execute scripts or embed deceptive payloads rather than navigating to a normal website.`,
        invalidSyntaxTitle: 'Malformed or incomplete URL syntax',
        invalidSyntaxDetail:
          'The submitted link could not be parsed as a standard URL with an explicit web scheme.',
        unsupportedSchemeTitle: (scheme: string) =>
          `Unsupported or non-web URL scheme (${scheme})`,
        unsupportedSchemeDetail: (scheme: string) =>
          `This link uses "${scheme}" instead of standard web HTTPS. Non-web schemes can trigger local apps or unexpected handlers.`,
        nonHttpsTitle: 'Unencrypted HTTP connection (non-HTTPS)',
        nonHttpsDetail:
          'Traffic over plain HTTP is unencrypted. Sensitive logins or payments should never occur on HTTP pages.',
        embeddedCredsTitle: 'Embedded username or password in URL',
        embeddedCredsDetail:
          'Using "@" in a URL authority (e.g., https://trusted.com@other.site) is a classic deception trick to mask the real host.',
        punycodeTitle: 'Internationalized (Unicode / Punycode) domain characters',
        punycodeDetail:
          'The domain uses Punycode (xn--) or non-ASCII Unicode characters, which can be abused in lookalike homograph attacks.',
        reservedTitle: (hostname: string) =>
          `Reserved documentation/testing domain (${hostname})`,
        reservedDetail:
          'This hostname belongs to an RFC 2606 / RFC 6761 reserved example, test, invalid, or documentation namespace that cannot be registered for live public websites.',
        ipHostTitle: 'Direct IP-address host instead of a domain name',
        ipHostDetail:
          'Legitimate consumer banking, shopping, and login portals rarely ask users to sign in via a raw IP address.',
        shortenerTitle: (domain: string) => `URL shortening service (${domain})`,
        shortenerDetail:
          'Shortened links conceal the true destination domain until visited. Avoid entering credentials after following shortened links.',
        misleadingSubdomainTitle: (brand: string) =>
          `Misleading subdomain referencing ${brand}`,
        misleadingSubdomainReservedDetail: (token: string, brand: string, hostname: string) =>
          `Subdomain "${token}" mimics ${brand} inside a reserved example/test domain (${hostname}).`,
        misleadingSubdomainDetail: (token: string, regDomain: string) =>
          `The subdomain mentions "${token}", while the actual registrable domain is "${regDomain}". Attackers use trusted brand names in subdomains to disguise unrelated hosts.`,
        lookalikeTitle: (regDomain: string) =>
          `Potential lookalike or impersonated domain (${regDomain})`,
        lookalikeDetail: (regDomain: string, brand: string, official: string) =>
          `The registrable domain "${regDomain}" closely resembles or embeds "${brand}" without matching its official domain (${official}).`,
        unusualEncodingTitle: 'Unusual URL percent-encoding patterns',
        unusualEncodingDetail:
          'Heavy or nested percent-encoding can obscure the real path, host delimiters, or redirect target.',
        redirectParamTitle: (keys: string) =>
          `Redirect query parameter detected (${keys})`,
        redirectParamDetail:
          'Links containing redirect parameters can forward users from an initial domain to an untrusted third-party site.',
        complexityTitle: 'Unusually complex URL structure',
        complexityDetail: (len: number, subDepth: number, keysLen: number) =>
          `Observed ${len} characters, ${subDepth} subdomain level(s), and ${keysLen} query parameter key(s).`,
      };
  }
}

/**
 * Performs offline, SSRF-safe URL structure and indicator analysis using tldts.
 * Never performs DNS lookups or outbound HTTP requests.
 */
export function analyzeUrlStructure(
  rawUrlInput: string,
  language: SupportedLanguage = 'en'
): UrlFindings {
  const uiLang = resolveUiLanguage(language);
  const copy = localizeUrlMessages(uiLang);
  const limitations = [...OFFLINE_URL_LIMITATIONS_BY_LANG[uiLang]];

  const rawUrl = rawUrlInput.trim();
  const indicators: UrlIndicatorFinding[] = [];

  // Strip ASCII control/whitespace characters when sniffing scheme to catch obfuscations like "java\tscript:"
  const controlStripped = Array.from(rawUrl)
    .filter((ch) => ch.charCodeAt(0) > 0x20)
    .join('');
  const schemePrefixMatch = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(controlStripped);
  const rawScheme = schemePrefixMatch?.[1]
    ? `${schemePrefixMatch[1].toLowerCase()}:`
    : undefined;

  if (rawScheme && DANGEROUS_SCHEMES.has(rawScheme)) {
    indicators.push({
      code: 'dangerous_scheme',
      severity: 'critical',
      title: copy.dangerousSchemeTitle(rawScheme),
      detail: copy.dangerousSchemeDetail(rawScheme),
    });

    return {
      rawUrl,
      validSyntax: true,
      scheme: rawScheme,
      isHttps: false,
      isReservedExampleDomain: false,
      hasOrdinaryLoginPath: false,
      indicators,
      limitations,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    indicators.push({
      code: 'invalid_syntax',
      severity: 'moderate',
      title: copy.invalidSyntaxTitle,
      detail: copy.invalidSyntaxDetail,
    });

    return {
      rawUrl,
      validSyntax: false,
      ...(rawScheme ? { scheme: rawScheme } : {}),
      isHttps: false,
      isReservedExampleDomain: false,
      hasOrdinaryLoginPath: false,
      indicators,
      limitations,
    };
  }

  const scheme = parsed.protocol.toLowerCase();
  if (DANGEROUS_SCHEMES.has(scheme)) {
    indicators.push({
      code: 'dangerous_scheme',
      severity: 'critical',
      title: copy.dangerousSchemeTitle(scheme),
      detail: copy.dangerousSchemeDetail(scheme),
    });

    return {
      rawUrl,
      validSyntax: true,
      scheme,
      isHttps: false,
      isReservedExampleDomain: false,
      hasOrdinaryLoginPath: false,
      indicators,
      limitations,
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const isHttps = scheme === 'https:';
  const hasOrdinaryLoginPath = ORDINARY_LOGIN_PATH_RE.test(parsed.pathname);

  if (scheme !== 'http:' && scheme !== 'https:') {
    indicators.push({
      code: 'unsupported_scheme',
      severity: 'high',
      title: copy.unsupportedSchemeTitle(scheme),
      detail: copy.unsupportedSchemeDetail(scheme),
    });
  } else if (scheme === 'http:') {
    indicators.push({
      code: 'non_https',
      severity: 'moderate',
      title: copy.nonHttpsTitle,
      detail: copy.nonHttpsDetail,
    });
  }

  if (parsed.username.length > 0 || parsed.password.length > 0) {
    indicators.push({
      code: 'embedded_credentials',
      severity: 'high',
      title: copy.embeddedCredsTitle,
      detail: copy.embeddedCredsDetail,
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
      title: copy.punycodeTitle,
      detail: copy.punycodeDetail,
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
      title: copy.reservedTitle(hostname),
      detail: copy.reservedDetail,
    });
  }

  if (isIpHost && !isReservedExampleDomain) {
    indicators.push({
      code: 'ip_address_host',
      severity: 'high',
      title: copy.ipHostTitle,
      detail: copy.ipHostDetail,
    });
  }

  if (registrableDomain && URL_SHORTENERS.has(registrableDomain)) {
    indicators.push({
      code: 'url_shortener',
      severity: 'moderate',
      title: copy.shortenerTitle(registrableDomain),
      detail: copy.shortenerDetail,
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
          title: copy.misleadingSubdomainTitle(rule.brand),
          detail: isReservedExampleDomain
            ? copy.misleadingSubdomainReservedDetail(
                matchedSubdomainToken,
                rule.brand,
                hostname
              )
            : copy.misleadingSubdomainDetail(
                matchedSubdomainToken,
                registrableDomain
              ),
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
          title: copy.lookalikeTitle(registrableDomain),
          detail: copy.lookalikeDetail(
            registrableDomain,
            rule.brand,
            rule.officialDomains[0] ?? rule.brand
          ),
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
      title: copy.unusualEncodingTitle,
      detail: copy.unusualEncodingDetail,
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
      title: copy.redirectParamTitle(suspiciousRedirectKeys.slice(0, 3).join(', ')),
      detail: copy.redirectParamDetail,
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
      title: copy.complexityTitle,
      detail: copy.complexityDetail(
        rawUrl.length,
        subdomainDepth,
        queryParamKeys.length
      ),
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
    limitations,
  };
}
