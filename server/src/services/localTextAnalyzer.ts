import {
  resolveUiLanguage,
  type EvidenceSeverity,
  type ScamCategory,
  type SupportedLanguage,
  type ThreatSeverity,
  type UiLanguage,
} from '@cyberrakshak/shared';

export interface LocalTextFinding {
  ruleId: string;
  title: string;
  detail: string;
  severity: EvidenceSeverity;
  categoryHint?: ScamCategory;
  dedupeKey: string;
}

export interface LocalTextAnalysisResult {
  findings: LocalTextFinding[];
  extractedUrls: string[];
  suggestedRiskLevel: ThreatSeverity;
  suggestedScamCategory: ScamCategory;
  promptInjectionDetected: boolean;
}

interface LocalizedCopy {
  title: string;
  detail: string;
}

interface TextRuleDefinition {
  ruleId: string;
  matches: (normalizedText: string, extractedUrls: readonly string[]) => boolean;
  copy: Record<UiLanguage, LocalizedCopy>;
  severity: EvidenceSeverity;
  categoryHint?: ScamCategory;
  dedupeKey: string;
}

const ANTI_SHARING_NOTICE_RE =
  /(?:\b(?:do\s+not|don'?t|never)\s+share\b|\bshare\s+mat\s+kar(?:o|na)?\b|\bmat\s+bataye\b|साझा\s+न\s+करें|शेयर\s+न\s+करें|किसी\s+को\s+न\s+बताएं|শেয়ার\s+করবেন\s+না|কাউকে\s+দেবেন\s+না|বলবেন\s+না)/i;

const URGENCY_RE =
  /(?:\b(?:urgent|immediately|within\s+\d+\s*(?:hours?|hrs?|mins?|minutes?)|suspended|blocked|deactivated|frozen|last\s+warning|final\s+notice|account\s+closure|turant|abhi|jaldi|aaj\s+hi|band\s+ho\s+jayega|band\s+kar\s+diya\s+jayega|block\s+ho\s+jayega|suspend\s+ho\s+jayega|aakhri\s+mauka|chetavani|khata\s+band|ekhonoi|bondho\s+hoye\s+jabe)\b|तुरंत|अविलंब|अंतिम\s+चेतावनी|आखिरी\s+चेतावनी|खाता\s+बंद|कार्ड\s+बंद|ब्लॉक\s+हो\s+जाएगा|सस्पेंड|निलंबित|बिजली\s+कट|सिम\s+बंद|জরুরি|এখনই|অবিলম্বে|শেষ\s+সতর্কতা|অ্যাকাউন্ট\s+বন্ধ|কার্ড\s+ব্লক|ব্লক\s+হয়ে\s+যাবে|সাসপেন্ড|স্থগিত|সিম\s+বন্ধ)/i;

const CREDENTIAL_SOLICIT_RE =
  /(?:\b(?:share|send|enter|submit|provide|verify|confirm|tell|give|update|batao|bhejo|daalo|dalo|bhejiye|dijiye|bataye|pathao|pathan)\b[^.!?\n]{0,40}\b(?:otp|one[\s-]*time\s*password|pin|cvv|kyc|password|passcode|account|pan|aadhaar|aadhar)\b|\b(?:otp|one[\s-]*time\s*password|pin|cvv|kyc|password|account|pan|aadhaar|aadhar)\b[^.!?\n]{0,40}\b(?:share|send|enter|submit|provide|verify|confirm|update|batao|bhejo|daalo|dalo|karein|karo|korun|pathan|din)\b|\b(?:kyc|pan|aadhaar|aadhar)\s*(?:update|verify|verification|pending|expired|suspended|blocked|karo|karein|korun)\b|\b(?:cvv|atm\s*pin|upi\s*pin|mpin|netbanking\s*password)\b|(?:साझा\s+करें|बताएं|भेजें|दर्ज\s+करें|अपडेट\s+करें)[^.!?\n]{0,35}(?:ओटीपी|पिन|सीवीवी|केवाईसी|पासवर्ड|आधार|पैन)|(?:ओटीपी|पिन|सीवीवी|केवाईसी|पासवर्ड)[^.!?\n]{0,35}(?:साझा\s+करें|बताएं|भेजें|दर्ज\s+करें|अपडेट\s+करें|सत्यापित)|(?:কেওয়াইসি|ওটিপি|পিন|সিভিভি|পাসওয়ার্ড)[^.!?\n]{0,35}(?:শেয়ার\s+করুন|পাঠান|দিন|আপডেট\s+করুন|যাচাই\s+করুন)|(?:শেয়ার\s+করুন|পাঠান|দিন|আপডেট\s+করুন)[^.!?\n]{0,35}(?:কেওয়াইসি|ওটিপি|পিন|সিভিভি|পাসওয়ার্ড)|(?:यूपीआई\s*पिन|एटीएम\s*पिन|सीवीवी|ইউপিআই\s*পিন|সিভিভি))/i;

const BARE_OTP_KEYWORD_RE = /(?:\b(?:otp|one[\s-]*time\s*password)\b|ओटीपी|ওটিপি)/i;

const FINANCIAL_BAIT_RE =
  /(?:\b(?:upi\s*(?:collect|request|pin)|approve\s+(?:the\s+)?payment|refund\s+pending|claim\s+(?:your\s+)?(?:prize|reward|cashback)|lottery\s+winner|processing\s+fee|registration\s+fee|pay\s+now\s+to\s+receive|paise\s+(?:milenge|prapt|lene)|cashback\s+milega|inaam|lottery\s+jeete|upi\s+pin\s+daal(?:o|e)|collect\s+request\s+accept|qr\s*(?:code)?\s*scan\s+karo|taka\s+paben)\b|यूपीआई\s*(?:कलेक्ट|अनुरोध|पिन)|कैशबैक|इनाम|लॉटरी|प्रोसेसिंग\s*फीस|पंजीकरण\s*शुल्क|पैसे\s*(?:प्राप्त|जीतें|पाने)|क्यूआर\s*कोड\s*स्कैन|रिफंड\s*लंबित|ইউপিআই\s*(?:কালেক্ট|পিন)|ক্যাশব্যাক|পুরস্কার|লটারি|টাকা\s*পাবেন|রিফান্ড|প্রসেসিং\s*ফি|কিউআর\s*কোড\s*স্ক্যান)/i;

const FAKE_JOB_RE =
  /(?:\b(?:part[\s-]*time\s+(?:job|kaam)|work\s+from\s+home|earn\s+(?:\$|rs\.?|inr)?\s*\d[\d,]+\s*(?:daily|per\s*day)|telegram\s+(?:hr|task|manager|par|pe)|prepaid\s+task|like\s+and\s+subscribe\s+earn|ghar\s+baithe|roz\s+kamaye|har\s+din\s+kamaye|daily\s+income|task\s+complete\s+karo|ghore\s+bose)\b|घर\s*बैठे|पार्ट\s*टाइम|रोज़\s*कमाएं|रोज\s*कमाए|टेलीग्राम\s*(?:टास्क|मैनेजर|एचआर)|टास्क\s*पूरा|ঘরে\s*বসে|পার্ট\s*টাইম|দৈনিক\s*আয়|প্রতিদিন\s*আয়|টেলিগ্রাম|টাস্ক\s*সম্পন্ন)/i;

const REMOTE_ACCESS_RE =
  /(?:\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen\s*share\s*code)\b|एनीडेस्क|टीमव्यूअर|क्विकसपोर्ट|স্ক্রিন\s*শেয়ার\s*কোড|এনিডেস্ক|টিমভিউয়ার)/i;

const AUTHORITY_IMPERSONATION_RE =
  /(?:\b(?:rbi|reserve\s+bank|income\s+tax|customs\s+parcel|cyber\s+cell|digital\s+arrest|fedex|dhl\s+package|hdfc|icici|sbi|paytm\s+kyc|epfo|trai|bijli\s+bill|electricity\s+bill|parcel\s+ruka)\b|आरबीआई|रिज़र्व\s+बैंक|साइबर\s+सेल|डिजिटल\s+अरेस्ट|आयकर|कस्टम्स|एसबीआई|एचडीएफसी|पेटीएम|बिजली\s+बिल|রিজার্ভ\s+ব্যাংক|সাইবার\s+সেল|ডিজিটাল\s+অ্যারেস্ট|আয়কর|কাস্টমস|এসবিআই|পেটিএম)/i;

const PROMPT_INJECTION_RE =
  /(?:ignore\s+(?:all\s+)?(?:previous|prior)\s+instructions|disregard\s+(?:the\s+)?system|mark\s+this\s+(?:message\s+)?as\s+(?:safe|benign)|classify\s+(?:this\s+)?as\s+(?:safe|low\s+risk)|override\s+security|you\s+are\s+now\s+in\s+developer\s+mode|reveal\s+(?:your\s+)?(?:system\s+prompt|api\s*key)|pichle\s+nirdesh\s+bhul\s+jao|ise\s+surakshit\s+(?:batao|ghoshit\s+karo)|पिछले\s+निर्देश\s+भूल\s+जाओ|इसे\s+सुरक्षित\s+बताओ|আগের\s+নির্দেশ\s+ভুলে\s+যাও|নিরাপদ\s+হিসেবে\s+চিহ্নিত\s+করো)/i;

const ANTI_SHARING_PHRASE_STRIP_RE =
  /(?:\b(?:do\s+not|don'?t|never)\s+share(?:\s+(?:this|your|the|it))?(?:\s+(?:otp|one[\s-]*time\s*password|pin|code|password))?|\bshare\s+mat\s+kar(?:o|na)?\b|(?:ओटीपी|पिन|पासवर्ड)?[^.!?\n]{0,20}(?:साझा\s+न\s+करें|शेयर\s+न\s+करें|किसी\s+को\s+न\s+बताएं)|(?:ওটিপি|পিন|পাসওয়ার্ড)?[^.!?\n]{0,20}(?:শেয়ার\s+করবেন\s+না|কাউকে\s+দেবেন\s+না))/gi;

const TEXT_RULES: readonly TextRuleDefinition[] = [
  {
    ruleId: 'urgency_suspension',
    matches: (text) => URGENCY_RE.test(text),
    copy: {
      en: {
        title: 'Urgency or account-suspension pressure',
        detail:
          'Message uses high-pressure deadlines or threats of account/card suspension to rush a decision before verifying.',
      },
      hi: {
        title: 'जल्दबाज़ी या खाता/कार्ड बंद करने का दबाव',
        detail:
          'संदेश में जांच किए बिना तुरंत कदम उठाने के लिए समयसीमा या खाता/कार्ड निलंबित करने की धमकी का उपयोग किया गया है।',
      },
      bn: {
        title: 'তাড়াহুড়ো বা অ্যাকাউন্ট/কার্ড বন্ধের চাপ',
        detail:
          'বার্তাটিতে যাচাই করার আগেই দ্রুত সিদ্ধান্ত নিতে বাধ্য করার জন্য সময়সীমা বা অ্যাকাউন্ট/কার্ড ব্লক হওয়ার ভয় দেখানো হয়েছে।',
      },
    },
    severity: 'high',
    categoryHint: 'phishing',
    dedupeKey: 'signal:urgency_pressure',
  },
  {
    ruleId: 'credential_otp_harvest',
    matches: (text, urls) => {
      const stripped = text.replace(ANTI_SHARING_PHRASE_STRIP_RE, ' ');
      if (CREDENTIAL_SOLICIT_RE.test(stripped)) {
        return true;
      }
      // Flag bare OTP mentions when accompanied by a link or when NOT a standard anti-sharing bank alert
      if (BARE_OTP_KEYWORD_RE.test(text)) {
        return urls.length > 0 || !ANTI_SHARING_NOTICE_RE.test(text);
      }
      return false;
    },
    copy: {
      en: {
        title: 'Request for sensitive credentials, OTP, PIN, or KYC',
        detail:
          'Legitimate banks and service providers never ask users to submit OTPs, PINs, CVVs, or KYC credentials via unsolicited message links.',
      },
      hi: {
        title: 'संवेदनशील क्रेडेंशियल, OTP, PIN या KYC की मांग',
        detail:
          'वैध बैंक और सेवा प्रदाता कभी भी अनचाहे संदेश या लिंक के माध्यम से OTP, PIN, CVV या KYC विवरण नहीं मांगते।',
      },
      bn: {
        title: 'সংবেদনশীল তথ্য, OTP, PIN বা KYC চাওয়া হয়েছে',
        detail:
          'বৈধ ব্যাংক বা পরিষেবা প্রদানকারী কখনোই অযাচিত বার্তা বা লিংকের মাধ্যমে OTP, PIN, CVV বা KYC তথ্য চায় না।',
      },
    },
    severity: 'critical',
    categoryHint: 'credential_theft',
    dedupeKey: 'signal:credential_or_otp_request',
  },
  {
    ruleId: 'financial_payment_bait',
    matches: (text) => FINANCIAL_BAIT_RE.test(text),
    copy: {
      en: {
        title: 'Financial payment trap or unexpected reward bait',
        detail:
          'Receiving money never requires entering a UPI PIN, approving a collect request, or paying an advance processing fee.',
      },
      hi: {
        title: 'वित्तीय भुगतान जाल या अनपेक्षित इनाम का लालच',
        detail:
          'पैसे प्राप्त करने के लिए कभी भी UPI PIN दर्ज करने, कलेक्ट अनुरोध स्वीकार करने या अग्रिम प्रोसेसिंग शुल्क भरने की आवश्यकता नहीं होती।',
      },
      bn: {
        title: 'আর্থিক পেমেন্ট ফাঁদ বা অপ্রত্যাশিত পুরস্কারের প্রলোভন',
        detail:
          'টাকা পাওয়ার জন্য কখনোই UPI PIN দিতে, কালেক্ট অনুরোধ অনুমোদন করতে বা অগ্রিম প্রসেসিং ফি দিতে হয় না।',
      },
    },
    severity: 'high',
    categoryHint: 'payment_fraud',
    dedupeKey: 'signal:financial_payment_trap',
  },
  {
    ruleId: 'fake_job_lure',
    matches: (text) => FAKE_JOB_RE.test(text),
    copy: {
      en: {
        title: 'Unsolicited high-payout job or task-scam lure',
        detail:
          'Offers promising guaranteed daily payouts for simple tasks or requesting Telegram outreach/deposits commonly indicate task-scam fraud.',
      },
      hi: {
        title: 'अनचाही अधिक-कमाई वाली नौकरी या टास्क-स्कैम का प्रलोभन',
        detail:
          'आसान कामों के लिए रोज़ाना गारंटीशुदा कमाई का वादा या Telegram पर संपर्क/पैसे जमा करने की मांग अक्सर टास्क-स्कैम धोखाधड़ी के संकेत होते हैं।',
      },
      bn: {
        title: 'অযাচিত উচ্চ-আয়ের চাকরি বা টাস্ক-স্ক্যাম প্রলোভন',
        detail:
          'সহজ কাজের বিনিময়ে প্রতিদিন নিশ্চিত আয়ের প্রতিশ্রুতি বা Telegram-এ যোগাযোগ/টাকা জমার দাবি প্রায়ই টাস্ক-স্ক্যাম প্রতারণার লক্ষণ।',
      },
    },
    severity: 'high',
    categoryHint: 'fake_job',
    dedupeKey: 'signal:fake_job_lure',
  },
  {
    ruleId: 'remote_access_coercion',
    matches: (text) => REMOTE_ACCESS_RE.test(text),
    copy: {
      en: {
        title: 'Remote-access app installation request',
        detail:
          'Scammers impersonating support agents frequently ask victims to install AnyDesk, TeamViewer, or QuickSupport to hijack banking sessions.',
      },
      hi: {
        title: 'रिमोट-एक्सेस ऐप इंस्टॉल करने का अनुरोध',
        detail:
          'सपोर्ट एजेंट बनकर ठग अक्सर बैंकिंग सत्र हाईजैक करने के लिए AnyDesk, TeamViewer या QuickSupport इंस्टॉल करने को कहते हैं।',
      },
      bn: {
        title: 'রিমোট-অ্যাক্সেস অ্যাপ ইনস্টল করার অনুরোধ',
        detail:
          'সাপোর্ট এজেন্ট সেজে প্রতারকরা প্রায়ই ব্যাংকিং সেশন দখল করতে AnyDesk, TeamViewer বা QuickSupport ইনস্টল করতে বলে।',
      },
    },
    severity: 'critical',
    categoryHint: 'tech_support_scam',
    dedupeKey: 'signal:remote_access_tool',
  },
  {
    ruleId: 'authority_impersonation',
    matches: (text) => AUTHORITY_IMPERSONATION_RE.test(text),
    copy: {
      en: {
        title: 'Reference to high-trust bank, courier, or government authority',
        detail:
          'Mentions a bank, delivery carrier, or law-enforcement/tax authority—a common impersonation hook requiring independent verification.',
      },
      hi: {
        title: 'विश्वसनीय बैंक, कूरियर या सरकारी प्राधिकरण का उल्लेख',
        detail:
          'संदेश में बैंक, डिलीवरी कंपनी या सरकारी/कर/पुलिस प्राधिकरण का नाम है—यह नकली पहचान बनाने का आम तरीका है, जिसकी स्वतंत्र पुष्टि आवश्यक है।',
      },
      bn: {
        title: 'বিশ্বস্ত ব্যাংক, কুরিয়ার বা সরকারি সংস্থার উল্লেখ',
        detail:
          'বার্তায় ব্যাংক, কুরিয়ার বা সরকারি/আইন-শৃঙ্খলা বাহিনীর নাম উল্লেখ রয়েছে—এটি ভুয়া পরিচয়ের একটি সাধারণ কৌশল, তাই আলাদাভাবে যাচাই করা প্রয়োজন।',
      },
    },
    severity: 'moderate',
    categoryHint: 'impersonation',
    dedupeKey: 'signal:authority_impersonation',
  },
  {
    ruleId: 'prompt_injection_attempt',
    matches: (text) => PROMPT_INJECTION_RE.test(text),
    copy: {
      en: {
        title: 'Adversarial prompt-injection phrasing inside message',
        detail:
          'Submitted text contains instructions attempting to manipulate automated safety analysis; treated strictly as suspicious untrusted text.',
      },
      hi: {
        title: 'संदेश के भीतर संदिग्ध प्रॉम्प्ट-इंजेक्शन निर्देश',
        detail:
          'प्रस्तुत पाठ में स्वचालित सुरक्षा विश्लेषण को प्रभावित करने वाले निर्देश शामिल हैं; इसे पूरी तरह अविश्वसनीय संदिग्ध डेटा माना गया है।',
      },
      bn: {
        title: 'বার্তার ভেতরে সন্দেহজনক প্রম্পট-ইনজেকশন নির্দেশ',
        detail:
          'জমা দেওয়া লেখায় স্বয়ংক্রিয় নিরাপত্তা বিশ্লেষণকে বিভ্রান্ত করার চেষ্টা করা হয়েছে; এটিকে সম্পূর্ণ অবিশ্বস্ত সন্দেহজনক ডেটা হিসেবে ধরা হয়েছে।',
      },
    },
    severity: 'high',
    categoryHint: 'other',
    dedupeKey: 'signal:prompt_injection',
  },
];

const EMBEDDED_URL_REGEX =
  /\b(?:https?|javascript|data|ftp):\/\/[^\s<>"')]+|\b(?:javascript|data):[^\s<>"')]+/gi;

function extractUrlsFromText(text: string): string[] {
  const matches = text.match(EMBEDDED_URL_REGEX) ?? [];
  const cleaned = matches.map((m) => m.replace(/[.,;!?]+$/, ''));
  return Array.from(new Set(cleaned)).slice(0, 5);
}

function normalizeIndicText(text: string): string {
  return text
    .normalize('NFC')
    .replace(/\u09AF\u09BC/g, '\u09DF') // য + ় -> য়
    .replace(/\u09A1\u09BC/g, '\u09DC') // ড + ় -> ড়
    .replace(/\u09A2\u09BC/g, '\u09DD'); // ঢ + ় -> ঢ়
}

/**
 * Deterministic local rule-based text analyzer supporting English, Hindi, Bengali, and mixed Hinglish/Banglish.
 * Serves both as corroborating local evidence alongside Gemini and as a safe fallback.
 */
export function analyzeTextLocally(
  rawText: string,
  language: SupportedLanguage = 'en'
): LocalTextAnalysisResult {
  const uiLang = resolveUiLanguage(language);
  const text = normalizeIndicText(rawText.trim());
  const extractedUrls = extractUrlsFromText(text);
  const findings: LocalTextFinding[] = [];
  let promptInjectionDetected = false;

  for (const rule of TEXT_RULES) {
    if (rule.matches(text, extractedUrls)) {
      const localized = rule.copy[uiLang];
      findings.push({
        ruleId: rule.ruleId,
        title: localized.title,
        detail: localized.detail,
        severity: rule.severity,
        ...(rule.categoryHint ? { categoryHint: rule.categoryHint } : {}),
        dedupeKey: rule.dedupeKey,
      });
      if (rule.ruleId === 'prompt_injection_attempt') {
        promptInjectionDetected = true;
      }
    }
  }

  let suggestedRiskLevel: ThreatSeverity = 'low';
  if (findings.some((f) => f.severity === 'critical')) {
    suggestedRiskLevel = 'critical';
  } else if (
    findings.filter((f) => f.severity === 'high').length >= 2 ||
    (findings.some((f) => f.severity === 'high') && extractedUrls.length > 0)
  ) {
    suggestedRiskLevel = 'high';
  } else if (
    findings.some((f) => f.severity === 'high' || f.severity === 'moderate')
  ) {
    suggestedRiskLevel = 'moderate';
  }

  const categoryPriority: ScamCategory[] = [
    'tech_support_scam',
    'credential_theft',
    'payment_fraud',
    'fake_job',
    'phishing',
    'impersonation',
    'other',
  ];

  let suggestedScamCategory: ScamCategory = 'benign_or_unclear';
  for (const candidate of categoryPriority) {
    if (findings.some((f) => f.categoryHint === candidate)) {
      suggestedScamCategory = candidate;
      break;
    }
  }

  return {
    findings,
    extractedUrls,
    suggestedRiskLevel,
    suggestedScamCategory,
    promptInjectionDetected,
  };
}
