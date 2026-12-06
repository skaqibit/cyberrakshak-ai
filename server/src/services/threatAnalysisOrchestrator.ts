import crypto from 'node:crypto';
import {
  UnifiedThreatReportSchema,
  getLocalizedUserSituations,
  resolveUiLanguage,
  type AnalysisSource,
  type AnalysisStatus,
  type EvidenceSeverity,
  type ImageFindings,
  type MultimodalAnalysisRequest,
  type ScamCategory,
  type ThreatInputChannel,
  type ThreatSeverity,
  type UiLanguage,
  type UnifiedEvidenceItem,
  type UnifiedThreatReport,
  type UrlFindings,
  type VerifiedFact,
} from '@cyberrakshak/shared';
import type { AppEnv } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  analyzeMultimodalWithGemini,
  isGeminiConfigured,
  localizeGeminiFailureMessage,
  mapGeminiError,
  type GeminiClientLike,
  type GeminiMultimodalOutput,
} from './gemini.js';
import {
  validateAndSanitizeImage,
  type SanitizedImageResult,
} from './imageSecurity.js';
import { analyzeTextLocally } from './localTextAnalyzer.js';
import { buildContextAwareRecoveryGuidance } from './recoveryEngine.js';
import { analyzeUrlStructure } from './urlAnalyzer.js';

const SEVERITY_RANK: Record<ThreatSeverity, number> = {
  low: 1,
  moderate: 2,
  high: 3,
  critical: 4,
};

const RISK_LABEL_BY_LANG: Record<UiLanguage, Record<ThreatSeverity, string>> = {
  en: { low: 'low', moderate: 'moderate', high: 'high', critical: 'critical' },
  hi: { low: 'कम', moderate: 'मध्यम', high: 'उच्च', critical: 'गंभीर' },
  bn: { low: 'কম', moderate: 'মাঝারি', high: 'উচ্চ', critical: 'গুরুতর' },
};

const INPUT_NAME_BY_LANG: Record<UiLanguage, Record<ThreatInputChannel, string>> = {
  en: { text: 'text', screenshot: 'screenshot', url: 'url' },
  hi: { text: 'संदेश पाठ', screenshot: 'स्क्रीनशॉट', url: 'URL' },
  bn: { text: 'বার্তা', screenshot: 'স্ক্রিনশট', url: 'URL' },
};

function getOrchestratorStrings(lang: UiLanguage) {
  switch (lang) {
    case 'hi':
      return {
        aiScreenshotDisclaimer:
          'अपलोड किए गए स्क्रीनशॉट से AI द्वारा निकाला गया विवरण; दिखने वाले पाठ, राशि और URL की स्वयं जांच अवश्य करें क्योंकि OCR/व्याख्या में त्रुटि हो सकती है।',
        cleanUrlTitle: 'URL संरचना में धोखाधड़ी का कोई स्पष्ट संकेत नहीं मिला',
        cleanUrlDetail: (domain: string | null, scheme: string | undefined) =>
          domain
            ? `ऑफ़लाइन सिंटैक्स विश्लेषण में "${domain}" (${scheme ?? 'वेब'}) पर नकली डोमेन, IP होस्ट, प्यूनीकोड या एम्बेडेड क्रेडेंशियल नहीं मिले।`
            : 'ऑफ़लाइन सिंटैक्स जांच में कोई संरचनात्मक धोखाधड़ी संकेत नहीं मिला।',
        cleanTextTitle: 'स्थानीय नियमों में कोई उच्च-जोखिम कीवर्ड पैटर्न नहीं मिला',
        cleanTextDetail:
          'स्थानीय नियम जांच में प्रस्तुत पाठ में OTP मांगने, भुगतान के जाल या तत्काल धमकी वाले कीवर्ड नहीं मिले।',
        conflictNote: (aiRisk: string, detRisk: string) =>
          `संकेतों में अंतर पाया गया: Gemini ने जोखिम "${aiRisk}" बताया, जबकि स्थानीय नियमों/URL जांच ने "${detRisk}" स्तर के संकेत पकड़े। सुरक्षा के लिए CyberRakshak ने समग्र जोखिम श्रेणी बढ़ाकर "${detRisk}" कर दी है।`,
        reservedExampleNote:
          'यह URL आरक्षित दस्तावेज़/उदाहरण डोमेन का उपयोग करता है और इसमें कोई भ्रामक संरचना नहीं मिली; CyberRakshak ने इसे सक्रिय फ़िशिंग मानने के बजाय कम जोखिम श्रेणी में रखा है।',
        ordinaryLoginNote:
          'HTTPS पर सामान्य लॉगिन पथ (जैसे /login या /signin) वैध वेबसाइटों पर भी आम हैं और बिना किसी अन्य प्रमाण के इन्हें अकेले फ़िशिंग का सबूत नहीं माना जाता।',
        promptInjectionNote:
          'प्रस्तुत पाठ के भीतर प्रॉम्प्ट-इंजेक्शन वाक्यांश पाए गए जिन्हें निर्देश के रूप में पूरी तरह अनदेखा कर दिया गया।',
        unreadableScreenshotPrefix: (items: string) =>
          `स्क्रीनशॉट के कुछ विवरण स्पष्ट रूप से पढ़े नहीं जा सके: ${items}`,
        imageFallbackUnavailable:
          'स्क्रीनशॉट दृश्य विश्लेषण उपलब्ध नहीं है क्योंकि AI विज़न सेवा तक पहुंच नहीं हो सकी।',
        imageFallbackNotes:
          'अपलोड किया गया स्क्रीनशॉट सुरक्षा जांच और मेटाडेटा हटाने की प्रक्रिया से सफलतापूर्वक गुज़रा, लेकिन AI दृश्य निष्कर्षण नहीं चल सका; कोई भी नकली स्क्रीनशॉट निष्कर्ष नहीं जोड़ा गया।',
        imageFallbackUncertainty:
          'Gemini उपलब्ध न होने के कारण स्क्रीनशॉट का विश्लेषण पूरा नहीं हो सका। परिणाम केवल पाठ/URL जांच पर आधारित हैं।',
        limitationQualitative:
          'जोखिम श्रेणियां गुणात्मक AI और नियम-आधारित आकलन हैं — यह धोखाधड़ी की वैज्ञानिक प्रायिकता नहीं है और न ही सुरक्षा या धन वापसी की गारंटी है।',
        limitationImage:
          'स्क्रीनशॉट निष्कर्ष AI द्वारा निकाले गए हैं और छोटे, कटे हुए या धुंधले विवरण छूट सकते हैं; कृपया फ़ोन नंबर, राशि और डोमेन स्वयं सत्यापित करें।',
        limitationPartial: (reason: string) =>
          `आंशिक विश्लेषण फ़ॉलबैक सक्रिय (${reason}) — परिणाम स्थानीय नियमों और ऑफ़लाइन URL जांच पर आधारित हैं।`,
        factInputs: (list: string) => `प्रस्तुत इनपुट: ${list}।`,
        factSituation: (label: string) => `बताई गई स्थिति: ${label}।`,
        factUrlDomain: (host: string, scheme: string, regDomain: string) =>
          `पार्स किया गया URL होस्ट "${host}" (${scheme}) और Public Suffix पंजीकृत डोमेन "${regDomain}"।`,
        factUrlReserved:
          'होस्टनेम RFC 2606 / RFC 6761 आरक्षित उदाहरण, परीक्षण या दस्तावेज़ीकरण नेमस्पेस से है (लाइव सार्वजनिक वेबसाइट नहीं)।',
        factUrlLoginPath:
          'URL में एक सामान्य लॉगिन/प्रमाणीकरण पथ है, जो वैध वेबसाइटों पर भी होता है और अकेले फ़िशिंग साबित नहीं करता।',
        factUrlInvalid: (raw: string) =>
          `प्रस्तुत URL "${raw}" को मानक वेब URL के रूप में पार्स नहीं किया जा सका।`,
        factImageDecoded: (
          mime: string,
          w: number,
          h: number,
          kb: number
        ) =>
          `मेमोरी में ${mime} स्क्रीनशॉट (${w}×${h} px, ${kb} KB) सत्यापित किया गया और EXIF/मेटाडेटा हटा दिया गया।`,
        factLocalRules: (count: number) =>
          count > 0
            ? `स्थानीय पाठ नियमों में ${count} संदिग्ध पैटर्न मिले।`
            : 'स्थानीय पाठ नियमों में 0 उच्च-जोखिम कीवर्ड पैटर्न मिले।',
        fallbackHeadlineLow:
          'ऑफ़लाइन जांच में कोई स्पष्ट स्कैम संकेत नहीं मिला, फिर भी सावधानी बरतें।',
        fallbackHeadlineRisk: (riskLabel: string) =>
          `ऑफ़लाइन नियमों ने प्रस्तुत सामग्री में ${riskLabel} जोखिम के संकेत पकड़े हैं।`,
        fallbackSummary: (reason: string) =>
          `Gemini AI विश्लेषण उपलब्ध नहीं था (${reason}), इसलिए CyberRakshak AI ने स्थानीय सुरक्षा नियम और ऑफ़लाइन URL जांच चलाई है। नीचे दिए गए प्रमाण और स्थिति-आधारित सुरक्षा कदम देखें।`,
      };
    case 'bn':
      return {
        aiScreenshotDisclaimer:
          'আপলোড করা স্ক্রিনশট থেকে AI দ্বারা সংগৃহীত তথ্য; OCR বা পাঠ্যে ভুল থাকতে পারে বলে দৃশ্যমান লেখা, টাকার অঙ্ক ও URL নিজে যাচাই করুন।',
        cleanUrlTitle: 'URL গঠনে কোনো স্পষ্ট প্রতারণামূলক লক্ষণ পাওয়া যায়নি',
        cleanUrlDetail: (domain: string | null, scheme: string | undefined) =>
          domain
            ? `অফলাইন সিনট্যাক্স বিশ্লেষণে "${domain}" (${scheme ?? 'ওয়েব'})-এ ছদ্মবেশী ডোমেইন, IP হোস্ট, পিউনিকোড বা এম্বেডেড পাসওয়ার্ড পাওয়া যায়নি।`
            : 'অফলাইন সিনট্যাক্স পরীক্ষায় কোনো গঠনগত প্রতারণার লক্ষণ পাওয়া যায়নি।',
        cleanTextTitle: 'স্থানীয় নিয়মে কোনো উচ্চ-ঝুঁকির কীওয়ার্ড প্যাটার্ন মেলেনি',
        cleanTextDetail:
          'স্থানীয় নিয়ম পরীক্ষায় জমা দেওয়া বার্তায় OTP চাওয়া, পেমেন্ট ফাঁদ বা জরুরি হুমকির কীওয়ার্ড পাওয়া যায়নি।',
        conflictNote: (aiRisk: string, detRisk: string) =>
          `তথ্যে অসঙ্গতি পাওয়া গেছে: Gemini ঝুঁকি "${aiRisk}" বলেছে, কিন্তু স্থানীয় নিয়ম ও URL পরীক্ষায় "${detRisk}" মাত্রার লক্ষণ ধরা পড়েছে। নিরাপত্তার জন্য CyberRakshak সামগ্রিক ঝুঁকির মাত্রা বাড়িয়ে "${detRisk}" করেছে।`,
        reservedExampleNote:
          'এই URL-টি একটি সংরক্ষিত ডকুমেন্টেশন/উদাহরণ ডোমেইন ব্যবহার করছে এবং এতে কোনো প্রতারণামূলক গঠন নেই; তাই CyberRakshak এটিকে সক্রিয় ফিশিং না ধরে কম ঝুঁকির শ্রেণিতে রেখেছে।',
        ordinaryLoginNote:
          'HTTPS-এ সাধারণ লগইন পাথ (যেমন /login বা /signin) বৈধ ওয়েবসাইটেও থাকে এবং অন্য প্রমাণ ছাড়া এগুলোকে এককভাবে ফিশিংয়ের প্রমাণ ধরা হয় না।',
        promptInjectionNote:
          'জমা দেওয়া বার্তার ভেতরে প্রম্পট-ইনজেকশন বাক্যাংশ পাওয়া গেছে এবং নির্দেশ হিসেবে তা সম্পূর্ণ উপেক্ষা করা হয়েছে।',
        unreadableScreenshotPrefix: (items: string) =>
          `স্ক্রিনশটের কিছু অংশ স্পষ্টভাবে পড়া যায়নি: ${items}`,
        imageFallbackUnavailable:
          'স্ক্রিনশট ভিশন বিশ্লেষণ উপলব্ধ নয় কারণ AI ভিশন পরিষেবায় সংযোগ করা যায়নি।',
        imageFallbackNotes:
          'আপলোড করা স্ক্রিনশট নিরাপত্তা যাচাই ও মেটাডেটা অপসারণে উত্তীর্ণ হয়েছে, তবে AI দৃশ্য বিশ্লেষণ চলেনি; কোনো কাল্পনিক স্ক্রিনশট তথ্য যোগ করা হয়নি।',
        imageFallbackUncertainty:
          'Gemini উপলব্ধ না থাকায় স্ক্রিনশট বিশ্লেষণ সম্পন্ন করা যায়নি। ফলাফল শুধুমাত্র বার্তা ও URL পরীক্ষার ওপর ভিত্তি করে তৈরি।',
        limitationQualitative:
          'ঝুঁকির শ্রেণিগুলো গুণগত AI ও নিয়ম-ভিত্তিক মূল্যায়ন — এটি প্রতারণার বৈজ্ঞানিক সম্ভাবনা নয় এবং নিরাপত্তা বা টাকা ফেরতের গ্যারান্টি দেয় না।',
        limitationImage:
          'স্ক্রিনশটের তথ্য AI দ্বারা সংগৃহীত এবং ছোট, কাটা বা ঝাপসা অংশ বাদ পড়তে পারে; ফোন নম্বর, পরিমাণ ও ডোমেইন নিজে যাচাই করুন।',
        limitationPartial: (reason: string) =>
          `আংশিক বিশ্লেষণ ফলব্যাক সক্রিয় (${reason}) — ফলাফল স্থানীয় নিয়ম ও অফলাইন URL পরীক্ষার ওপর নির্ভরশীল।`,
        factInputs: (list: string) => `জমা দেওয়া ইনপুট: ${list}।`,
        factSituation: (label: string) => `উল্লিখিত পরিস্থিতি: ${label}।`,
        factUrlDomain: (host: string, scheme: string, regDomain: string) =>
          `বিশ্লেষিত URL হোস্ট "${host}" (${scheme}) এবং Public Suffix নিবন্ধিত ডোমেইন "${regDomain}"।`,
        factUrlReserved:
          'হোস্টনেমটি RFC 2606 / RFC 6761 সংরক্ষিত উদাহরণ, পরীক্ষা বা ডকুমেন্টেশন নেমস্পেসের অন্তর্ভুক্ত (লাইভ পাবলিক সাইট নয়)।',
        factUrlLoginPath:
          'URL-এ একটি সাধারণ লগইন পাথ রয়েছে, যা বৈধ ওয়েবসাইটেও থাকে এবং এককভাবে ফিশিং প্রমাণ করে না।',
        factUrlInvalid: (raw: string) =>
          `জমা দেওয়া URL "${raw}" আদর্শ ওয়েব URL হিসেবে পার্স করা যায়নি।`,
        factImageDecoded: (
          mime: string,
          w: number,
          h: number,
          kb: number
        ) =>
          `মেমোরিতে ${mime} স্ক্রিনশট (${w}×${h} px, ${kb} KB) যাচাই করা হয়েছে এবং EXIF/মেটাডেটা মুছে ফেলা হয়েছে।`,
        factLocalRules: (count: number) =>
          count > 0
            ? `স্থানীয় পাঠ্য নিয়মে ${count}টি সন্দেহজনক প্যাটার্ন মিলেছে।`
            : 'স্থানীয় পাঠ্য নিয়মে ০টি উচ্চ-ঝুঁকির কীওয়ার্ড প্যাটার্ন মিলেছে।',
        fallbackHeadlineLow:
          'অফলাইন পরীক্ষায় কোনো স্পষ্ট স্ক্যাম লক্ষণ পাওয়া যায়নি, তবুও সতর্ক থাকুন।',
        fallbackHeadlineRisk: (riskLabel: string) =>
          `অফলাইন নিয়ম জমা দেওয়া তথ্যে ${riskLabel} ঝুঁকির লক্ষণ শনাক্ত করেছে।`,
        fallbackSummary: (reason: string) =>
          `Gemini AI বিশ্লেষণ উপলব্ধ ছিল না (${reason}), তাই CyberRakshak AI স্থানীয় নিরাপত্তা নিয়ম ও অফলাইন URL পরীক্ষা চালিয়েছে। নিচের প্রমাণ ও পরিস্থিতি-ভিত্তিক করণীয় দেখুন।`,
      };
    default:
      return {
        aiScreenshotDisclaimer:
          'AI-extracted from the uploaded screenshot; verify visible text, amounts, and URLs carefully as OCR/interpretation can be imperfect.',
        cleanUrlTitle: 'No obvious structural URL deception flags detected',
        cleanUrlDetail: (domain: string | null, scheme: string | undefined) =>
          domain
            ? `Offline syntax analysis parsed registrable domain "${domain}" over ${scheme ?? 'web'} without detecting lookalike patterns, IP hosts, punycode, or embedded credentials.`
            : 'Offline syntax analysis found no structural deception flags.',
        cleanTextTitle: 'No deterministic high-risk keyword patterns matched',
        cleanTextDetail:
          'Local rule checks did not detect explicit OTP harvesting, payment-bait keywords, or urgency threats in the submitted text.',
        conflictNote: (aiRisk: string, detRisk: string) =>
          `Conflict detected: Gemini rated risk as "${aiRisk}", while deterministic rules/URL checks flagged "${detRisk}" indicators. CyberRakshak elevated the overall risk category to "${detRisk}" for safety.`,
        reservedExampleNote:
          'URL uses a reserved documentation/example domain with no structural deception indicators; CyberRakshak kept risk in the low category rather than flagging a reserved example path as active phishing.',
        ordinaryLoginNote:
          'Ordinary login paths (such as /login or /signin) over HTTPS are common on legitimate sites and are not treated alone as proof of phishing without corroborating evidence.',
        promptInjectionNote:
          'Prompt-injection phrasing was detected inside the submitted text and ignored as instructions.',
        unreadableScreenshotPrefix: (items: string) =>
          `Some screenshot details could not be read reliably: ${items}`,
        imageFallbackUnavailable:
          'Screenshot intelligence is unavailable because the AI vision service could not be reached.',
        imageFallbackNotes:
          'Uploaded screenshot passed security validation and metadata stripping, but AI visual extraction did not run; no screenshot observations were fabricated.',
        imageFallbackUncertainty:
          'Screenshot analysis could not be completed because Gemini was unavailable. Findings reflect only text/URL inputs.',
        limitationQualitative:
          'Risk categories reflect qualitative AI and deterministic evidence triage — not a scientifically calibrated probability of fraud and never a guarantee of safety or fund recovery.',
        limitationImage:
          'Screenshot findings are AI-extracted and may miss small, cropped, or low-contrast details; always double-check phone numbers, amounts, and domains directly.',
        limitationPartial: (reason: string) =>
          `Partial analysis fallback active (${reason}) — results rely on deterministic local rules and offline URL structure inspection.`,
        factInputs: (list: string) => `Submitted inputs: ${list}.`,
        factSituation: (label: string) => `Reported exposure situation: ${label}.`,
        factUrlDomain: (host: string, scheme: string, regDomain: string) =>
          `Parsed URL host "${host}" (${scheme}) with Public Suffix registrable domain "${regDomain}".`,
        factUrlReserved:
          'Hostname belongs to a reserved RFC 2606 / RFC 6761 example, test, or documentation namespace (not a live public website).',
        factUrlLoginPath:
          'URL contains an ordinary login/authentication path, which is common on legitimate websites and does not prove phishing on its own.',
        factUrlInvalid: (raw: string) =>
          `Submitted URL "${raw}" did not parse as a standard web URL.`,
        factImageDecoded: (
          mime: string,
          w: number,
          h: number,
          kb: number
        ) =>
          `Validated ${mime} screenshot (${w}×${h} px, ${kb} KB) in memory with EXIF/metadata stripped.`,
        factLocalRules: (count: number) =>
          count > 0
            ? `Deterministic text rules matched ${count} contextual pattern(s).`
            : 'Deterministic text rules matched 0 high-risk keyword patterns.',
        fallbackHeadlineLow:
          'Offline checks found no obvious scam indicators, though caution is still advised.',
        fallbackHeadlineRisk: (riskLabel: string) =>
          `Offline rules detected ${riskLabel}-risk indicators in the submitted content.`,
        fallbackSummary: (reason: string) =>
          `Gemini AI analysis was unavailable (${reason}), so CyberRakshak AI ran deterministic local rule and URL structure checks. Review the observed evidence indicators and context-aware recovery steps below.`,
      };
  }
}

function maxThreatSeverity(a: ThreatSeverity, b: ThreatSeverity): ThreatSeverity {
  return SEVERITY_RANK[a] >= SEVERITY_RANK[b] ? a : b;
}

function evidenceSeverityToThreatSeverity(
  sev: EvidenceSeverity
): ThreatSeverity {
  if (sev === 'info') {
    return 'low';
  }
  return sev;
}

function normalizeDedupeString(input: string): string {
  return input
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
}

function computeDeterministicRiskFloor(options: {
  localTextRisk: ThreatSeverity;
  urlFindings?: UrlFindings;
}): ThreatSeverity {
  let floor = options.localTextRisk;
  if (options.urlFindings) {
    for (const indicator of options.urlFindings.indicators) {
      floor = maxThreatSeverity(
        floor,
        evidenceSeverityToThreatSeverity(indicator.severity)
      );
    }
  }
  return floor;
}

function mapUrlCodeToDedupeKey(code: string): string {
  switch (code) {
    case 'lookalike_domain':
    case 'misleading_subdomain':
      return 'signal:lookalike_or_impersonation_url';
    case 'dangerous_scheme':
    case 'unsupported_scheme':
      return 'signal:dangerous_or_unsupported_scheme';
    case 'punycode_or_unicode':
      return 'signal:unicode_punycode_url';
    case 'non_https':
      return 'signal:non_https_url';
    default:
      return `url:${code}`;
  }
}

function isMissingScreenshotNote(note: string): boolean {
  return (
    /\b(screenshot|image)\b.*\b(missing|not\s+provided|not\s+attached|unavailable|unreadable|no\s+screenshot)\b/i.test(
      note
    ) ||
    /स्क्रीनशॉट.*(नहीं|संलग्न\s+नहीं|अनुपलब्ध)/i.test(note) ||
    /স্ক্রিনশট.*(নেই|জমা\s+দেওয়া\s+হয়নি|উপলব্ধ\s+নয়)/i.test(note)
  );
}

/**
 * Unified Evidence Engine orchestrating:
 * 1. Secure image validation & metadata stripping
 * 2. Offline SSRF-safe URL structure analysis
 * 3. Deterministic local text rule analysis (EN/HI/BN/Hinglish)
 * 4. Server-side Gemini multimodal intelligence (with graceful localized partial fallback)
 * 5. Provenance tagging, deduplication, conflict/uncertainty handling & recovery guidance
 */
export async function runMultimodalThreatAnalysis(
  request: MultimodalAnalysisRequest,
  env: AppEnv,
  options: {
    geminiClient?: GeminiClientLike | null;
    requestId?: string;
  } = {}
): Promise<UnifiedThreatReport> {
  const language = request.userContext.language;
  const uiLang = resolveUiLanguage(language);
  const copy = getOrchestratorStrings(uiLang);

  const cleanText = request.text?.trim() || undefined;
  const cleanUrl = request.url?.trim() || undefined;

  const inputTypes: ThreatInputChannel[] = [];
  if (cleanText) inputTypes.push('text');
  if (request.screenshot) inputTypes.push('screenshot');
  if (cleanUrl) inputTypes.push('url');

  // 1. Validate and sanitize screenshot FIRST (security gate: always reject invalid/spoofed/oversized/corrupted files).
  let sanitizedImage: SanitizedImageResult | undefined;
  if (request.screenshot) {
    sanitizedImage = await validateAndSanitizeImage(request.screenshot, {
      maxUploadBytes: env.MAX_IMAGE_UPLOAD_BYTES,
      maxDimension: env.IMAGE_MAX_DIMENSION,
      maxPixels: env.IMAGE_MAX_PIXELS,
    });
  }

  // 2. Deterministic local text analysis
  const localText = cleanText
    ? analyzeTextLocally(cleanText, language)
    : undefined;

  // 3. Offline URL structure intelligence (never visits or fetches the URL)
  const targetUrl = cleanUrl ?? localText?.extractedUrls[0];
  const urlFindings = targetUrl
    ? analyzeUrlStructure(targetUrl, language)
    : undefined;

  if (
    cleanUrl &&
    urlFindings &&
    !urlFindings.validSyntax &&
    !cleanText &&
    !request.screenshot
  ) {
    const invalidUrlMsg =
      uiLang === 'hi'
        ? 'प्रस्तुत URL का सिंटैक्स अमान्य है। कृपया https://example.com जैसा पूरा URL दर्ज करें।'
        : uiLang === 'bn'
          ? 'জমা দেওয়া URL-এর সিনট্যাক্স সঠিক নয়। https://example.com-এর মতো সম্পূর্ণ URL দিন।'
          : 'The submitted URL has invalid syntax. Provide a full URL such as https://example.com.';
    throw new AppError({
      statusCode: 400,
      code: 'INVALID_URL_SYNTAX',
      message: invalidUrlMsg,
      expose: true,
    });
  }

  // 4. Attempt Gemini multimodal intelligence when configured
  let aiResult: GeminiMultimodalOutput | undefined;
  let geminiFailureReason: string | undefined;

  const canAttemptGemini =
    options.geminiClient !== null &&
    (options.geminiClient !== undefined || isGeminiConfigured(env));

  if (canAttemptGemini) {
    try {
      aiResult = await analyzeMultimodalWithGemini({
        ...(cleanText ? { text: cleanText } : {}),
        ...(urlFindings ? { urlFindings } : {}),
        ...(sanitizedImage ? { sanitizedImage } : {}),
        userContext: request.userContext,
        env,
        ...(options.geminiClient !== undefined
          ? { clientOverride: options.geminiClient }
          : {}),
      });
    } catch (err: unknown) {
      const mapped = mapGeminiError(err);
      geminiFailureReason = localizeGeminiFailureMessage(
        mapped.code,
        mapped.message,
        language
      );

      // Screenshot-only with failed Gemini has zero offline visual evidence -> fail honestly rather than fabricating findings.
      if (sanitizedImage && !cleanText && !cleanUrl) {
        throw mapped;
      }
    }
  } else {
    geminiFailureReason = localizeGeminiFailureMessage(
      'GEMINI_NOT_CONFIGURED',
      'Gemini API is not configured on the server; running local deterministic analysis.',
      language
    );
    if (sanitizedImage && !cleanText && !cleanUrl) {
      throw new AppError({
        statusCode: 503,
        code: 'GEMINI_NOT_CONFIGURED',
        message:
          'Screenshot intelligence requires server-side Gemini configuration, and no text or URL was provided for offline fallback.',
        expose: true,
      });
    }
  }

  // 5. Build & deduplicate unified evidence items with clear provenance
  const evidence: UnifiedEvidenceItem[] = [];
  const seenDedupeKeys = new Set<string>();
  const seenNormalizedTitles = new Set<string>();
  let evidenceSeq = 1;

  function pushEvidence(item: Omit<UnifiedEvidenceItem, 'id'>): void {
    const titleKey = normalizeDedupeString(item.title);
    if (item.dedupeKey && seenDedupeKeys.has(item.dedupeKey)) {
      return;
    }
    if (titleKey.length > 0 && seenNormalizedTitles.has(titleKey)) {
      return;
    }

    if (item.dedupeKey) {
      seenDedupeKeys.add(item.dedupeKey);
    }
    if (titleKey.length > 0) {
      seenNormalizedTitles.add(titleKey);
    }

    evidence.push({
      id: `ev-${evidenceSeq++}`,
      ...item,
    });
  }

  // Deterministic URL findings
  if (urlFindings) {
    for (const indicator of urlFindings.indicators) {
      pushEvidence({
        origin: 'url',
        sourceType: 'deterministic_rule',
        aiExtracted: false,
        title: indicator.title,
        detail: indicator.detail,
        severity: indicator.severity,
        dedupeKey: mapUrlCodeToDedupeKey(indicator.code),
      });
    }
  }

  // Deterministic local text rules
  if (localText) {
    for (const ruleFinding of localText.findings) {
      pushEvidence({
        origin: 'local_rule',
        sourceType: 'deterministic_rule',
        aiExtracted: false,
        title: ruleFinding.title,
        detail: ruleFinding.detail,
        severity: ruleFinding.severity,
        dedupeKey: ruleFinding.dedupeKey,
      });
    }
  }

  // AI observations (deduplicated against deterministic findings)
  if (aiResult) {
    for (const obs of aiResult.observations) {
      if (!sanitizedImage && obs.origin === 'screenshot') {
        continue;
      }
      const normalizedKey = obs.signalKey
        ? `signal:${normalizeDedupeString(obs.signalKey)}`
        : undefined;
      pushEvidence({
        origin: obs.origin,
        sourceType: 'ai_model_observation',
        aiExtracted: true,
        title: obs.title,
        detail: obs.detail,
        severity: obs.severity,
        ...(normalizedKey ? { dedupeKey: normalizedKey } : {}),
        ...(obs.origin === 'screenshot'
          ? { aiExtractedDisclaimer: copy.aiScreenshotDisclaimer }
          : {}),
      });
    }
  }

  // Ensure at least one factual evidence item when inputs contain no suspicious triggers
  if (evidence.length === 0) {
    if (urlFindings?.validSyntax) {
      pushEvidence({
        origin: 'url',
        sourceType: 'deterministic_rule',
        aiExtracted: false,
        title: copy.cleanUrlTitle,
        detail: copy.cleanUrlDetail(
          urlFindings.registrableDomain ?? null,
          urlFindings.scheme
        ),
        severity: 'info',
        dedupeKey: 'url:clean_structure',
      });
    } else if (localText) {
      pushEvidence({
        origin: 'local_rule',
        sourceType: 'deterministic_rule',
        aiExtracted: false,
        title: copy.cleanTextTitle,
        detail: copy.cleanTextDetail,
        severity: 'info',
        dedupeKey: 'local_rule:no_keyword_matches',
      });
    }
  }

  // 6. Conflict & uncertainty resolution + risk classification
  const deterministicFloor = computeDeterministicRiskFloor({
    localTextRisk: localText?.suggestedRiskLevel ?? 'low',
    ...(urlFindings ? { urlFindings } : {}),
  });

  const rawAiUncertaintyNotes = aiResult?.uncertaintyNotes ?? [];
  const filteredAiUncertaintyNotes = sanitizedImage
    ? rawAiUncertaintyNotes
    : rawAiUncertaintyNotes.filter((note) => !isMissingScreenshotNote(note));
  const uncertaintyNotes: string[] = [...filteredAiUncertaintyNotes];
  let riskLevel: ThreatSeverity = aiResult?.riskLevel ?? deterministicFloor;
  let scamCategory: ScamCategory =
    aiResult?.scamCategory ??
    localText?.suggestedScamCategory ??
    (urlFindings && urlFindings.indicators.some((i) => i.severity !== 'info')
      ? 'phishing'
      : 'benign_or_unclear');

  if (
    aiResult &&
    SEVERITY_RANK[deterministicFloor] > SEVERITY_RANK[aiResult.riskLevel]
  ) {
    uncertaintyNotes.push(
      copy.conflictNote(
        RISK_LABEL_BY_LANG[uiLang][aiResult.riskLevel],
        RISK_LABEL_BY_LANG[uiLang][deterministicFloor]
      )
    );
    riskLevel = deterministicFloor;
  }

  // Guard against treating ordinary HTTPS /login paths or clean reserved example domains as proof of phishing
  const hasSuspiciousUrlFlags = Boolean(
    urlFindings?.indicators.some((i) => i.severity !== 'info')
  );
  if (
    !cleanText &&
    !sanitizedImage &&
    urlFindings &&
    urlFindings.validSyntax &&
    urlFindings.isHttps &&
    !hasSuspiciousUrlFlags &&
    (urlFindings.hasOrdinaryLoginPath || urlFindings.isReservedExampleDomain) &&
    SEVERITY_RANK[riskLevel] > SEVERITY_RANK.low
  ) {
    uncertaintyNotes.push(
      urlFindings.isReservedExampleDomain
        ? copy.reservedExampleNote
        : copy.ordinaryLoginNote
    );
    riskLevel = 'low';
    scamCategory = 'benign_or_unclear';
  }

  if (localText?.promptInjectionDetected) {
    uncertaintyNotes.push(copy.promptInjectionNote);
  }

  if (
    sanitizedImage &&
    aiResult?.imageExtraction?.unreadableOrMissing &&
    aiResult.imageExtraction.unreadableOrMissing.length > 0
  ) {
    uncertaintyNotes.push(
      copy.unreadableScreenshotPrefix(
        aiResult.imageExtraction.unreadableOrMissing.join('; ')
      )
    );
  }

  // 7. Image findings block (honest fallback if screenshot included but Gemini failed)
  let imageFindings: ImageFindings | undefined;
  if (sanitizedImage) {
    if (aiResult) {
      imageFindings = {
        available: true,
        aiExtracted: true,
        mimeType: sanitizedImage.mimeType,
        width: sanitizedImage.width,
        height: sanitizedImage.height,
        sizeBytes: sanitizedImage.sizeBytes,
        metadataStripped: sanitizedImage.metadataStripped,
        ...(aiResult.imageExtraction?.visibleContentSummary
          ? {
              visibleContentSummary:
                aiResult.imageExtraction.visibleContentSummary,
            }
          : {}),
        suspiciousRequests: aiResult.imageExtraction?.suspiciousRequests ?? [],
        visibleUrls: aiResult.imageExtraction?.visibleUrls ?? [],
        paymentDemands: aiResult.imageExtraction?.paymentDemands ?? [],
        unreadableOrMissing: aiResult.imageExtraction?.unreadableOrMissing ?? [],
        ...(aiResult.imageExtraction?.notes
          ? { notes: aiResult.imageExtraction.notes }
          : {}),
      };
    } else {
      imageFindings = {
        available: false,
        aiExtracted: true,
        mimeType: sanitizedImage.mimeType,
        width: sanitizedImage.width,
        height: sanitizedImage.height,
        sizeBytes: sanitizedImage.sizeBytes,
        metadataStripped: sanitizedImage.metadataStripped,
        suspiciousRequests: [],
        visibleUrls: [],
        paymentDemands: [],
        unreadableOrMissing: [copy.imageFallbackUnavailable],
        notes: copy.imageFallbackNotes,
      };
      uncertaintyNotes.push(copy.imageFallbackUncertainty);
    }
  }

  // 8. Analysis status & provenance
  const isPartial = Boolean(!aiResult && geminiFailureReason);
  const analysisStatus: AnalysisStatus = isPartial ? 'partial' : 'complete';
  const analysisSource: AnalysisSource = aiResult
    ? localText || urlFindings
      ? 'gemini_and_local_rules'
      : 'gemini_multimodal'
    : 'local_rules_fallback';

  // 9. Limitations disclosure
  const limitations: string[] = [copy.limitationQualitative];
  if (urlFindings) {
    limitations.push(...urlFindings.limitations);
  }
  if (sanitizedImage) {
    limitations.push(copy.limitationImage);
  }
  if (isPartial && geminiFailureReason) {
    limitations.push(copy.limitationPartial(geminiFailureReason));
  }

  // 10. Context-aware recovery guidance prioritizing user exposure
  const recovery = buildContextAwareRecoveryGuidance({
    situation: request.userContext.situation,
    riskLevel,
    language,
    hasUrl: Boolean(urlFindings || (imageFindings?.visibleUrls.length ?? 0) > 0),
    ...(aiResult?.suggestedActions
      ? { aiSuggestedActions: aiResult.suggestedActions }
      : {}),
  });

  // 11. Build verified objective facts cleanly distinct from suspicious indicators
  const localizedSituationLabel =
    uiLang === 'en'
      ? request.userContext.situation.replace(/_/g, ' ')
      : (getLocalizedUserSituations(language).find(
          (s) => s.id === request.userContext.situation
        )?.label ?? request.userContext.situation);

  const verifiedFacts: VerifiedFact[] = [
    {
      id: 'fact-inputs',
      source: 'user_context',
      statement: copy.factInputs(
        inputTypes.map((t) => INPUT_NAME_BY_LANG[uiLang][t]).join(', ')
      ),
    },
    {
      id: 'fact-situation',
      source: 'user_context',
      statement: copy.factSituation(localizedSituationLabel),
    },
  ];

  if (urlFindings) {
    if (urlFindings.validSyntax && urlFindings.hostname) {
      verifiedFacts.push({
        id: 'fact-url-domain',
        source: 'url_parser',
        statement: copy.factUrlDomain(
          urlFindings.hostname,
          urlFindings.scheme ?? 'unknown',
          urlFindings.registrableDomain ?? 'none'
        ),
      });
      if (urlFindings.isReservedExampleDomain) {
        verifiedFacts.push({
          id: 'fact-url-reserved',
          source: 'url_parser',
          statement: copy.factUrlReserved,
        });
      }
      if (urlFindings.hasOrdinaryLoginPath) {
        verifiedFacts.push({
          id: 'fact-url-login-path',
          source: 'url_parser',
          statement: copy.factUrlLoginPath,
        });
      }
    } else {
      verifiedFacts.push({
        id: 'fact-url-syntax',
        source: 'url_parser',
        statement: copy.factUrlInvalid(urlFindings.rawUrl),
      });
    }
  }

  if (sanitizedImage) {
    verifiedFacts.push({
      id: 'fact-image-decoded',
      source: 'image_inspector',
      statement: copy.factImageDecoded(
        sanitizedImage.mimeType,
        sanitizedImage.width,
        sanitizedImage.height,
        Math.max(1, Math.round(sanitizedImage.sizeBytes / 1024))
      ),
    });
  }

  if (localText) {
    verifiedFacts.push({
      id: 'fact-local-rules',
      source: 'local_rule_engine',
      statement: copy.factLocalRules(localText.findings.length),
    });
  }

  // 12. Headline & summary
  const headline =
    aiResult?.headline ??
    (riskLevel === 'low'
      ? copy.fallbackHeadlineLow
      : copy.fallbackHeadlineRisk(RISK_LABEL_BY_LANG[uiLang][riskLevel]));

  const summary =
    aiResult?.summary ??
    copy.fallbackSummary(geminiFailureReason ?? 'offline fallback');

  const suspiciousIndicators = Array.from(
    new Set(
      evidence
        .filter((item) => item.severity !== 'info')
        .map((item) => item.title)
    )
  );

  return UnifiedThreatReportSchema.parse({
    analysisId: crypto.randomUUID(),
    analyzedAt: new Date().toISOString(),
    model: aiResult ? env.GEMINI_MODEL : 'local-rules-only',
    analysisStatus,
    analysisSource,
    riskLevel,
    scamCategory,
    headline,
    summary,
    inputTypes,
    verifiedFacts,
    suspiciousIndicators,
    evidence,
    ...(urlFindings ? { urlFindings } : {}),
    ...(imageFindings ? { imageFindings } : {}),
    recommendedActions: recovery.recommendedActions,
    urgency: recovery.urgency,
    uncertaintyNotes,
    limitations,
    userContext: request.userContext,
    ...(options.requestId ? { requestId: options.requestId } : {}),
  });
}
