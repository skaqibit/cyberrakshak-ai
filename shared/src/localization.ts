import {
  THREAT_CHANNELS,
  USER_EXPOSURE_SITUATIONS,
  type AnalysisMode,
  type SupportedLanguage,
  type ThreatChannelDescriptor,
  type UiLanguage,
  type UserExposureSituation,
  type UserSituationDescriptor,
} from './schemas/threat.js';

/**
 * Resolves any supported API language code to a fully localized UI/deterministic language.
 * English, Hindi, and Bengali have complete native localization; other API language codes
 * fall back to English for deterministic system strings while Gemini responds in the requested language.
 */
export function resolveUiLanguage(language?: SupportedLanguage): UiLanguage {
  if (language === 'hi' || language === 'bn') {
    return language;
  }
  return 'en';
}

const LOCALIZED_SITUATIONS: Record<
  UiLanguage,
  Record<UserExposureSituation, { label: string; description: string }>
> = {
  en: {
    received_only: {
      label: USER_EXPOSURE_SITUATIONS[0]!.label,
      description: USER_EXPOSURE_SITUATIONS[0]!.description,
    },
    clicked_link: {
      label: USER_EXPOSURE_SITUATIONS[1]!.label,
      description: USER_EXPOSURE_SITUATIONS[1]!.description,
    },
    shared_credentials: {
      label: USER_EXPOSURE_SITUATIONS[2]!.label,
      description: USER_EXPOSURE_SITUATIONS[2]!.description,
    },
    transferred_money: {
      label: USER_EXPOSURE_SITUATIONS[3]!.label,
      description: USER_EXPOSURE_SITUATIONS[3]!.description,
    },
  },
  hi: {
    received_only: {
      label: 'केवल संदिग्ध संदेश या लिंक मिला है',
      description:
        'मैंने किसी लिंक पर क्लिक नहीं किया, जवाब नहीं दिया, कोड साझा नहीं किया और पैसे नहीं भेजे हैं।',
    },
    clicked_link: {
      label: 'संदिग्ध लिंक पर क्लिक किया है',
      description:
        'मैंने लिंक या अटैचमेंट खोला है, लेकिन पासवर्ड/OTP नहीं डाला और कोई भुगतान नहीं किया है।',
    },
    shared_credentials: {
      label: 'OTP, पासवर्ड या संवेदनशील जानकारी साझा की है',
      description:
        'मैंने पासवर्ड, PIN, OTP, कार्ड/KYC विवरण दर्ज किया है या रिमोट-एक्सेस ऐप इंस्टॉल किया है।',
    },
    transferred_money: {
      label: 'पैसे पहले ही भेज दिए हैं',
      description:
        'मैंने भुगतान किया है, UPI/बैंक कलेक्ट अनुरोध स्वीकार किया है या कोई शुल्क भरा है।',
    },
  },
  bn: {
    received_only: {
      label: 'শুধুমাত্র সন্দেহজনক বার্তা বা লিংক পেয়েছি',
      description:
        'আমি কোনো লিংকে ক্লিক করিনি, উত্তর দিইনি, কোড শেয়ার করিনি এবং টাকা পাঠাইনি।',
    },
    clicked_link: {
      label: 'সন্দেহজনক লিংকে ক্লিক করেছি',
      description:
        'আমি একটি লিংক বা অ্যাটাচমেন্ট খুলেছি, তবে কোনো পাসওয়ার্ড/OTP দিইনি বা টাকা পাঠাইনি।',
    },
    shared_credentials: {
      label: 'OTP, পাসওয়ার্ড বা সংবেদনশীল তথ্য শেয়ার করেছি',
      description:
        'আমি পাসওয়ার্ড, PIN, OTP, কার্ড/KYC তথ্য দিয়েছি অথবা রিমোট-অ্যাক্সেস অ্যাপ ইনস্টল করেছি।',
    },
    transferred_money: {
      label: 'ইতিমধ্যেই টাকা পাঠিয়ে দিয়েছি',
      description:
        'আমি পেমেন্ট করেছি, UPI/ব্যাংক কালেক্ট অনুরোধ অনুমোদন করেছি বা কোনো ফি দিয়েছি।',
    },
  },
};

const LOCALIZED_CHANNELS: Record<
  UiLanguage,
  Record<
    AnalysisMode,
    { label: string; shortLabel: string; summary: string }
  >
> = {
  en: {
    combined: {
      label: THREAT_CHANNELS[0]!.label,
      shortLabel: THREAT_CHANNELS[0]!.shortLabel,
      summary: THREAT_CHANNELS[0]!.summary,
    },
    text: {
      label: THREAT_CHANNELS[1]!.label,
      shortLabel: THREAT_CHANNELS[1]!.shortLabel,
      summary: THREAT_CHANNELS[1]!.summary,
    },
    screenshot: {
      label: THREAT_CHANNELS[2]!.label,
      shortLabel: THREAT_CHANNELS[2]!.shortLabel,
      summary: THREAT_CHANNELS[2]!.summary,
    },
    url: {
      label: THREAT_CHANNELS[3]!.label,
      shortLabel: THREAT_CHANNELS[3]!.shortLabel,
      summary: THREAT_CHANNELS[3]!.summary,
    },
  },
  hi: {
    combined: {
      label: 'संयुक्त मल्टीमोडल विश्लेषण',
      shortLabel: 'संयुक्त (सभी)',
      summary:
        'संदिग्ध संदेश, स्क्रीनशॉट और URL को एक साथ एकीकृत प्रमाण रिपोर्ट में जांचें।',
    },
    text: {
      label: 'संदिग्ध संदेश विश्लेषण',
      shortLabel: 'संदेश / SMS',
      summary:
        'SMS, WhatsApp या ईमेल में फ़िशिंग, जल्दबाज़ी के दबाव और नकली पहचान के संकेतों की जांच करें।',
    },
    screenshot: {
      label: 'स्क्रीनशॉट निरीक्षण',
      shortLabel: 'स्क्रीनशॉट',
      summary:
        'Gemini मल्टीमोडल विज़न से संदिग्ध WhatsApp, SMS, ईमेल, नौकरी या पेमेंट स्क्रीनशॉट की जांच करें।',
    },
    url: {
      label: 'URL और लिंक जांच',
      shortLabel: 'URL / लिंक',
      summary:
        'लिंक को खोले बिना ऑफ़लाइन जांचें कि क्या इसमें नकली डोमेन, प्यूनीकोड या धोखाधड़ी के संकेत हैं।',
    },
  },
  bn: {
    combined: {
      label: 'সম্মিলিত মাল্টিমোডাল বিশ্লেষণ',
      shortLabel: 'সম্মিলিত (সব)',
      summary:
        'সন্দেহজনক বার্তা, স্ক্রিনশট এবং URL একসাথে একটি সমন্বিত প্রমাণ প্রতিবেদনে যাচাই করুন।',
    },
    text: {
      label: 'সন্দেহজনক বার্তা বিশ্লেষণ',
      shortLabel: 'বার্তা / SMS',
      summary:
        'SMS, WhatsApp বা ইমেইলে ফিশিং, তাড়াহুড়োর চাপ এবং ভুয়া পরিচয়ের লক্ষণ পরীক্ষা করুন।',
    },
    screenshot: {
      label: 'স্ক্রিনশট পরীক্ষা',
      shortLabel: 'স্ক্রিনশট',
      summary:
        'Gemini মাল্টিমোডাল ভিশনের মাধ্যমে সন্দেহজনক WhatsApp, SMS, ইমেইল, চাকরি বা পেমেন্ট স্ক্রিনশট পরীক্ষা করুন।',
    },
    url: {
      label: 'URL ও লিংক যাচাই',
      shortLabel: 'URL / লিংক',
      summary:
        'লিংক না খুলেই অফলাইনে নকল ডোমেইন, পিউনিকোড বা প্রতারণার গঠনগত লক্ষণ যাচাই করুন।',
    },
  },
};

export function getLocalizedUserSituations(
  language?: SupportedLanguage
): readonly UserSituationDescriptor[] {
  const uiLang = resolveUiLanguage(language);
  const copy = LOCALIZED_SITUATIONS[uiLang];
  return USER_EXPOSURE_SITUATIONS.map((item) => ({
    id: item.id,
    label: copy[item.id].label,
    description: copy[item.id].description,
  }));
}

export function getLocalizedThreatChannels(
  language?: SupportedLanguage
): readonly ThreatChannelDescriptor[] {
  const uiLang = resolveUiLanguage(language);
  const copy = LOCALIZED_CHANNELS[uiLang];
  return THREAT_CHANNELS.map((item) => ({
    id: item.id,
    label: copy[item.id].label,
    shortLabel: copy[item.id].shortLabel,
    summary: copy[item.id].summary,
  }));
}
