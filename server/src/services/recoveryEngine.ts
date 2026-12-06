import {
  resolveUiLanguage,
  type OfficialReportingResource,
  type RecommendedAction,
  type SupportedLanguage,
  type ThreatSeverity,
  type UiLanguage,
  type UrgencyLevel,
  type UserExposureSituation,
} from '@cyberrakshak/shared';

function getIndianFinancialResources(
  lang: UiLanguage
): readonly OfficialReportingResource[] {
  switch (lang) {
    case 'hi':
      return [
        {
          label: 'राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल (भारत)',
          url: 'https://cybercrime.gov.in/',
          region: 'भारत (गृह मंत्रालय / I4C)',
          helpline: '1930',
          note: 'वित्तीय साइबर धोखाधड़ी के लिए गोल्डन ऑवर के भीतर तुरंत 1930 पर कॉल करें और लेनदेन/UTR संदर्भ के साथ cybercrime.gov.in पर शिकायत दर्ज करें।',
        },
        {
          label: 'RBI सचेत पोर्टल (भारत)',
          url: 'https://sachet.rbi.org.in/',
          region: 'भारत (भारतीय रिज़र्व बैंक)',
          note: 'पंजीकृत वित्तीय संस्थाओं की पुष्टि करें और अनधिकृत जमा योजनाओं या धोखाधड़ी वाले लोन ऐप की रिपोर्ट करें।',
        },
      ];
    case 'bn':
      return [
        {
          label: 'জাতীয় সাইবার অপরাধ রিপোর্টিং পোর্টাল (ভারত)',
          url: 'https://cybercrime.gov.in/',
          region: 'ভারত (স্বরাষ্ট্র মন্ত্রক / I4C)',
          helpline: '1930',
          note: 'আর্থিক সাইবার প্রতারণার ক্ষেত্রে গোল্ডেন আওয়ারের মধ্যে অবিলম্বে 1930-এ কল করুন এবং লেনদেন/UTR নম্বরসহ cybercrime.gov.in-এ অভিযোগ দায়ের করুন।',
        },
        {
          label: 'RBI সচেত পোর্টাল (ভারত)',
          url: 'https://sachet.rbi.org.in/',
          region: 'ভারত (ভারতীয় রিজার্ভ ব্যাংক)',
          note: 'নিবন্ধিত আর্থিক প্রতিষ্ঠান যাচাই করুন এবং অননুমোদিত স্কিম বা প্রতারণামূলক লোন অ্যাপের বিরুদ্ধে অভিযোগ জানান।',
        },
      ];
    default:
      return [
        {
          label: 'National Cyber Crime Reporting Portal (India)',
          url: 'https://cybercrime.gov.in/',
          region: 'India (MHA / I4C)',
          helpline: '1930',
          note: 'Call 1930 immediately during the Golden Hour for financial cyber fraud and file a complaint online with transaction/UTR references.',
        },
        {
          label: 'RBI Sachet Portal (India)',
          url: 'https://sachet.rbi.org.in/',
          region: 'India (Reserve Bank of India)',
          note: 'Verify registered financial entities and report unauthorized deposit schemes or fraudulent lending apps.',
        },
      ];
  }
}

function getIndianCommunicationResources(
  lang: UiLanguage
): readonly OfficialReportingResource[] {
  switch (lang) {
    case 'hi':
      return [
        {
          label: 'संचार साथी — चक्षु धोखाधड़ी रिपोर्टिंग (भारत)',
          url: 'https://www.sancharsaathi.gov.in/',
          region: 'भारत (दूरसंचार विभाग)',
          note: 'वित्तीय नुकसान से पहले ही संदिग्ध धोखाधड़ी कॉल, SMS और WhatsApp संदेशों की रिपोर्ट चक्षु सुविधा के माध्यम से करें।',
        },
        {
          label: 'राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल (भारत)',
          url: 'https://cybercrime.gov.in/',
          region: 'भारत (गृह मंत्रालय / I4C)',
          helpline: '1930',
          note: 'साइबर अपराध, फ़िशिंग, पहचान की चोरी और ऑनलाइन धोखाधड़ी की रिपोर्ट करने के लिए भारत सरकार का आधिकारिक पोर्टल।',
        },
      ];
    case 'bn':
      return [
        {
          label: 'সঞ্চার সাথী — চক্ষু প্রতারণা রিপোর্টিং (ভারত)',
          url: 'https://www.sancharsaathi.gov.in/',
          region: 'ভারত (টেলিকম বিভাগ)',
          note: 'আর্থিক ক্ষতির আগেই চক্ষু পোর্টালের মাধ্যমে সন্দেহজনক প্রতারণামূলক কল, SMS ও WhatsApp বার্তা রিপোর্ট করুন।',
        },
        {
          label: 'জাতীয় সাইবার অপরাধ রিপোর্টিং পোর্টাল (ভারত)',
          url: 'https://cybercrime.gov.in/',
          region: 'ভারত (স্বরাষ্ট্র মন্ত্রক / I4C)',
          helpline: '1930',
          note: 'সাইবার অপরাধ, ফিশিং, পরিচয় চুরি এবং অনলাইন প্রতারণা রিপোর্ট করার জন্য ভারত সরকারের সরকারি পোর্টাল।',
        },
      ];
    default:
      return [
        {
          label: 'Sanchar Saathi — Chakshu Fraud Reporting (India)',
          url: 'https://www.sancharsaathi.gov.in/',
          region: 'India (DoT)',
          note: 'Report suspected fraud calls, SMS, and WhatsApp communications before financial loss via the Chakshu facility.',
        },
        {
          label: 'National Cyber Crime Reporting Portal (India)',
          url: 'https://cybercrime.gov.in/',
          region: 'India (MHA / I4C)',
          helpline: '1930',
          note: 'Official Government of India portal for reporting cybercrime, phishing, identity theft, and online fraud.',
        },
      ];
  }
}

function getInternationalReportingPortals(
  lang: UiLanguage
): readonly OfficialReportingResource[] {
  switch (lang) {
    case 'hi':
      return [
        {
          label: 'FTC ReportFraud (संयुक्त राज्य अमेरिका)',
          url: 'https://reportfraud.ftc.gov/',
          region: 'संयुक्त राज्य अमेरिका',
          note: 'आधिकारिक यू.एस. फेडरल ट्रेड कमीशन स्कैम और धोखाधड़ी रिपोर्टिंग पोर्टल।',
        },
        {
          label: 'CISA साइबर सुरक्षा घटना रिपोर्टिंग',
          url: 'https://www.cisa.gov/report',
          region: 'संयुक्त राज्य अमेरिका',
          note: 'फ़िशिंग और साइबर घटनाओं के लिए आधिकारिक CISA मार्गदर्शन और रिपोर्टिंग विकल्प।',
        },
        {
          label: 'UK NCSC — फ़िशिंग और स्कैम रिपोर्ट करें',
          url: 'https://www.ncsc.gov.uk/collection/phishing-scams',
          region: 'यूनाइटेड किंगडम',
          note: 'आधिकारिक यूके नेशनल साइबर सिक्योरिटी सेंटर फ़िशिंग रिपोर्टिंग मार्गदर्शन।',
        },
      ];
    case 'bn':
      return [
        {
          label: 'FTC ReportFraud (যুক্তরাষ্ট্র)',
          url: 'https://reportfraud.ftc.gov/',
          region: 'যুক্তরাষ্ট্র',
          note: 'মার্কিন ফেডারেল ট্রেড কমিশনের সরকারি স্ক্যাম ও প্রতারণা রিপোর্টিং পোর্টাল।',
        },
        {
          label: 'CISA সাইবার নিরাপত্তা ঘটনা রিপোর্টিং',
          url: 'https://www.cisa.gov/report',
          region: 'যুক্তরাষ্ট্র',
          note: 'ফিশিং ও সাইবার ঘটনার জন্য সরকারি CISA নির্দেশিকা এবং রিপোর্টিং মাধ্যম।',
        },
        {
          label: 'UK NCSC — ফিশিং ও স্ক্যাম রিপোর্ট',
          url: 'https://www.ncsc.gov.uk/collection/phishing-scams',
          region: 'যুক্তরাজ্য',
          note: 'যুক্তরাজ্যের ন্যাশনাল সাইবার সিকিউরিটি সেন্টারের সরকারি ফিশিং রিপোর্টিং নির্দেশিকা।',
        },
      ];
    default:
      return [
        {
          label: 'FTC ReportFraud (United States)',
          url: 'https://reportfraud.ftc.gov/',
          region: 'United States',
          note: 'Official U.S. Federal Trade Commission scam and fraud reporting portal.',
        },
        {
          label: 'CISA Cybersecurity Incident Reporting',
          url: 'https://www.cisa.gov/report',
          region: 'United States',
          note: 'Official CISA guidance and reporting options for phishing and cyber incidents.',
        },
        {
          label: 'UK NCSC — Report Phishing & Scams',
          url: 'https://www.ncsc.gov.uk/collection/phishing-scams',
          region: 'United Kingdom',
          note: 'Official UK National Cyber Security Centre phishing reporting guidance.',
        },
      ];
  }
}

export function getRecoveryDisclaimer(language?: SupportedLanguage): string {
  const lang = resolveUiLanguage(language);
  switch (lang) {
    case 'hi':
      return 'आपके द्वारा बताई गई स्थिति के आधार पर यह निर्धारित आपातकालीन रिकवरी मार्गदर्शन है। शीघ्र रिपोर्ट करने से अनधिकृत गतिविधि को रोकने या ट्रेस करने की संभावना बढ़ती है, हालांकि धन की वसूली या पूर्ण सुरक्षा की गारंटी नहीं दी जा सकती।';
    case 'bn':
      return 'আপনার জানানো পরিস্থিতির ওপর ভিত্তি করে এটি নির্ধারিত জরুরি পুনরুদ্ধার নির্দেশিকা। দ্রুত অভিযোগ জানালে অননুমোদিত লেনদেন আটকাতে বা শনাক্ত করতে সাহায্য হয়, তবে টাকা ফেরত পাওয়া বা সম্পূর্ণ নিরাপত্তার নিশ্চয়তা দেওয়া সম্ভব নয়।';
    default:
      return 'Deterministic emergency recovery guidance based on your reported exposure. Reporting quickly improves the chance of blocking or tracing unauthorized activity, though financial recovery or absolute safety cannot be guaranteed.';
  }
}

export interface RecoveryGuidanceOutput {
  urgency: UrgencyLevel;
  recommendedActions: RecommendedAction[];
}

function mapRiskToDefaultUrgency(riskLevel: ThreatSeverity): UrgencyLevel {
  switch (riskLevel) {
    case 'critical':
      return 'immediate';
    case 'high':
      return 'high';
    case 'moderate':
      return 'moderate';
    case 'low':
      return 'low';
  }
}

/**
 * Deterministic context-aware recovery engine prioritizing the user's actual exposure
 * rather than relying solely on Gemini classification.
 * Supports English, Hindi, and Bengali while preserving official helpline 1930 and official URLs.
 */
export function buildContextAwareRecoveryGuidance(options: {
  situation: UserExposureSituation;
  riskLevel: ThreatSeverity;
  language?: SupportedLanguage;
  hasUrl?: boolean;
  aiSuggestedActions?: readonly {
    action: string;
    rationale: string;
  }[];
}): RecoveryGuidanceOutput {
  const {
    situation,
    riskLevel,
    language = 'en',
    hasUrl = false,
    aiSuggestedActions = [],
  } = options;
  const lang = resolveUiLanguage(language);
  const financialResources = getIndianFinancialResources(lang);
  const communicationResources = getIndianCommunicationResources(lang);
  const internationalPortals = getInternationalReportingPortals(lang);
  const actions: RecommendedAction[] = [];

  if (situation === 'transferred_money') {
    if (lang === 'hi') {
      actions.push(
        {
          priority: 'immediate',
          category: 'financial_recovery',
          source: 'deterministic_recovery_engine',
          action:
            'तुरंत भारत की राष्ट्रीय साइबर अपराध हेल्पलाइन 1930 पर कॉल करें (या अपने देश की आधिकारिक फ्रॉड हेल्पलाइन) और अपने बैंक या भुगतान ऐप के आधिकारिक ऐप या कार्ड के पीछे छपे नंबर के ज़रिए सूचित करें।',
          rationale:
            'गोल्डन ऑवर के भीतर रिपोर्ट करने से बैंकों और I4C को विवादित राशि को आगे बढ़ने से पहले होल्ड करने का सबसे अच्छा अवसर मिलता है, हालांकि वसूली की गारंटी नहीं दी जा सकती।',
          officialResources: [...financialResources, ...internationalPortals],
        },
        {
          priority: 'immediate',
          category: 'containment',
          source: 'deterministic_recovery_engine',
          action:
            'कोई भी अतिरिक्त "वेरिफिकेशन", "टैक्स", "प्रोसेसिंग" या "रिफ़ंड रिलीज़" भुगतान न भेजें और भेजने वाले से सभी संपर्क तुरंत बंद कर दें।',
          rationale:
            'ठग अक्सर पहले से पैसे भेज चुके लोगों को निशाना बनाकर दोबारा एडवांस-फ़ी रिकवरी स्कैम करते हैं।',
        },
        {
          priority: 'urgent',
          category: 'reporting',
          source: 'deterministic_recovery_engine',
          action:
            'लेनदेन आईडी/UTR संदर्भ, समय, बैंक स्टेटमेंट, चैट के स्क्रीनशॉट और भेजने वाले का विवरण सुरक्षित रखें, फिर cybercrime.gov.in पर औपचारिक शिकायत दर्ज करें।',
          rationale:
            'कानून प्रवर्तन और बैंक की धोखाधड़ी टीमों को लेनदेन ट्रेस करने के लिए सटीक UTR/लेनदेन विवरण और बिना संपादित स्क्रीनशॉट की आवश्यकता होती है।',
        },
        {
          priority: 'recommended',
          category: 'hardening',
          source: 'deterministic_recovery_engine',
          action:
            'आधिकारिक ऐप से अपने बैंकिंग/UPI/वॉलेट PIN और पासवर्ड बदलें, किसी भी अज्ञात ऑटोपे (Autopay) मैंडेट को बंद करें और खाता विवरण पर कड़ी नज़र रखें।',
          rationale:
            'यदि मंजूरी से जुड़े क्रेडेंशियल भी लीक हुए हों, तो इससे आगे की अनधिकृत कटौती रुकती है।',
        }
      );
    } else if (lang === 'bn') {
      actions.push(
        {
          priority: 'immediate',
          category: 'financial_recovery',
          source: 'deterministic_recovery_engine',
          action:
            'অবিলম্বে ভারতের জাতীয় সাইবার অপরাধ হেল্পলাইন 1930-এ কল করুন (অথবা আপনার স্থানীয় সরকারি ফ্রড হেল্পলাইনে) এবং আপনার ব্যাংক বা পেমেন্ট অ্যাপের অফিসিয়াল অ্যাপ বা কার্ডের পেছনে থাকা হেল্পলাইন নম্বরে জানান।',
          rationale:
            'গোল্ডেন আওয়ারের মধ্যে রিপোর্ট করলে ব্যাংক ও I4C-এর পক্ষে টাকা সরানোর আগে তা আটকে দেওয়ার চেষ্টা করা সহজ হয়, যদিও টাকা ফেরত পাওয়ার নিশ্চয়তা দেওয়া সম্ভব নয়।',
          officialResources: [...financialResources, ...internationalPortals],
        },
        {
          priority: 'immediate',
          category: 'containment',
          source: 'deterministic_recovery_engine',
          action:
            'কোনো অতিরিক্ত "ভেরিফিকেশন", "ট্যাক্স", "প্রসেসিং" বা "রিফান্ড রিলিজ" পেমেন্ট পাঠাবেন না এবং প্রেরকের সাথে সমস্ত যোগাযোগ বন্ধ করুন।',
          rationale:
            'প্রতারকরা প্রায়ই টাকা পাঠানো ব্যক্তিদের লক্ষ্য করে পুনরায় অগ্রিম-ফি রিকভারি স্ক্যাম চালায়।',
        },
        {
          priority: 'urgent',
          category: 'reporting',
          source: 'deterministic_recovery_engine',
          action:
            'লেনদেন আইডি/UTR নম্বর, সময়, ব্যাংক স্টেটমেন্ট, চ্যাটের স্ক্রিনশট এবং প্রেরকের তথ্য সংরক্ষণ করুন, তারপর cybercrime.gov.in-এ আনুষ্ঠানিক অভিযোগ দায়ের করুন।',
          rationale:
            'আইন প্রয়োগকারী সংস্থা ও ব্যাংকের ফ্রড টিমের টাকা ট্রেস করার জন্য সঠিক UTR নম্বর ও অবিকৃত স্ক্রিনশট প্রয়োজন।',
        },
        {
          priority: 'recommended',
          category: 'hardening',
          source: 'deterministic_recovery_engine',
          action:
            'অফিসিয়াল অ্যাপ থেকে আপনার ব্যাংকিং/UPI/ওয়ালেট PIN ও পাসওয়ার্ড পরিবর্তন করুন, অজানা অটোপে ম্যান্ডেট বন্ধ করুন এবং স্টেটমেন্ট নিয়মিত পর্যবেক্ষণ করুন।',
          rationale:
            'অনুমোদনের তথ্য প্রকাশ পেয়ে থাকলে এটি পরবর্তী অননুমোদিত টাকা কাটা প্রতিরোধ করে।',
        }
      );
    } else {
      actions.push(
        {
          priority: 'immediate',
          category: 'financial_recovery',
          source: 'deterministic_recovery_engine',
          action:
            'Call India National Cyber Crime Helpline 1930 immediately (or your local national fraud helpline) and alert your bank or payment app via its official app or the helpline printed on the back of your card.',
          rationale:
            'Reporting within the Golden Hour gives banks and I4C authorities the best chance to attempt a hold on disputed funds before they are moved further, though recovery cannot be guaranteed.',
          officialResources: [...financialResources, ...internationalPortals],
        },
        {
          priority: 'immediate',
          category: 'containment',
          source: 'deterministic_recovery_engine',
          action:
            'Do not send any additional "verification", "tax", "processing", or "refund release" payments, and cease all communication with the sender.',
          rationale:
            'Fraudsters routinely follow up with secondary advance-fee recovery scams targeting people who already transferred funds.',
        },
        {
          priority: 'urgent',
          category: 'reporting',
          source: 'deterministic_recovery_engine',
          action:
            'Preserve transaction IDs/UTR references, timestamps, bank statements, chat screenshots, and sender details, then file a formal complaint on cybercrime.gov.in.',
          rationale:
            'Law enforcement and bank fraud teams require exact UTR/transaction references and unedited screenshots to trace transfers.',
        },
        {
          priority: 'recommended',
          category: 'hardening',
          source: 'deterministic_recovery_engine',
          action:
            'Change your banking/UPI/wallet PINs and passwords from an official app, disable unknown autopay mandates, and monitor statements closely.',
          rationale:
            'Prevents secondary unauthorized debits if approval credentials were also captured.',
        }
      );
    }

    return {
      urgency: 'immediate',
      recommendedActions: actions,
    };
  }

  if (situation === 'shared_credentials') {
    if (lang === 'hi') {
      actions.push(
        {
          priority: 'immediate',
          category: 'containment',
          source: 'deterministic_recovery_engine',
          action:
            'तुरंत आधिकारिक ऐप या स्वयं टाइप की गई आधिकारिक वेबसाइट से प्रभावित पासवर्ड और बैंकिंग/UPI PIN बदलें (संदिग्ध लिंक के माध्यम से कभी नहीं), और जहाँ वही पासवर्ड उपयोग हुआ हो उन सभी खातों को अपडेट करें।',
          rationale:
            'हमलावर चोरी किए गए पासवर्ड, PIN और OTP का उपयोग कुछ ही मिनटों में खाते पर कब्ज़ा करने या पैसे निकालने के लिए करते हैं।',
        },
        {
          priority: 'immediate',
          category: 'hardening',
          source: 'deterministic_recovery_engine',
          action:
            'सभी सक्रिय डिवाइस सत्रों से साइन आउट करें, खाता रिकवरी ईमेल/फ़ोन और ईमेल फ़ॉरवर्डिंग नियमों में अनधिकृत बदलाव जांचें, और ऐप-आधारित या हार्डवेयर MFA सक्षम करें।',
          rationale:
            'यह अनधिकृत सत्रों को समाप्त करता है और हमलावरों द्वारा छोड़े गए पिछले दरवाज़े बंद करता है।',
        },
        {
          priority: 'urgent',
          category: 'financial_recovery',
          source: 'deterministic_recovery_engine',
          action:
            'यदि बैंकिंग विवरण, कार्ड नंबर, OTP या रिमोट-एक्सेस टूल (जैसे AnyDesk या TeamViewer) साझा किए गए थे, तो रिमोट ऐप तुरंत अनइंस्टॉल करें, आधिकारिक ऐप/कार्ड-बैक हेल्पलाइन से बैंक को सूचित करें और अनधिकृत लेनदेन दिखने पर 1930 पर कॉल करें।',
          rationale:
            'इससे अनधिकृत निकासी तय होने से पहले कार्ड/खाता ब्लॉक करने और त्वरित धोखाधड़ी निगरानी की सुविधा मिलती है।',
          officialResources: [...financialResources, ...internationalPortals],
        },
        {
          priority: 'recommended',
          category: 'reporting',
          source: 'deterministic_recovery_engine',
          action:
            'फ़िशिंग संदेश के स्क्रीनशॉट सुरक्षित रखें और आधिकारिक cybercrime.gov.in तथा संचार साथी (चक्षु) धोखाधड़ी-रिपोर्टिंग पोर्टल पर घटना की रिपोर्ट करें।',
          rationale:
            'यह आधिकारिक रिकॉर्ड बनाता है और धोखाधड़ी करने वाले नंबर/लिंक को ब्लॉक करने में मदद करता है।',
          officialResources: [...communicationResources],
        }
      );
    } else if (lang === 'bn') {
      actions.push(
        {
          priority: 'immediate',
          category: 'containment',
          source: 'deterministic_recovery_engine',
          action:
            'অবিলম্বে অফিসিয়াল অ্যাপ বা নিজে টাইপ করা অফিসিয়াল ওয়েবসাইটের মাধ্যমে প্রভাবিত পাসওয়ার্ড ও ব্যাংকিং/UPI PIN পরিবর্তন করুন (কখনোই সন্দেহজনক লিংকের মাধ্যমে নয়), এবং একই পাসওয়ার্ড ব্যবহৃত অন্য সব অ্যাকাউন্টও আপডেট করুন।',
          rationale:
            'আক্রমণকারীরা চুরি করা পাসওয়ার্ড, PIN ও OTP ব্যবহার করে কয়েক মিনিটের মধ্যেই অ্যাকাউন্ট দখল বা লেনদেন করতে পারে।',
        },
        {
          priority: 'immediate',
          category: 'hardening',
          source: 'deterministic_recovery_engine',
          action:
            'সব সক্রিয় ডিভাইস সেশন থেকে সাইন আউট করুন, অ্যাকাউন্ট রিকভারি ইমেইল/ফোন নম্বর ও ইমেইল ফরওয়ার্ডিং নিয়ম পরীক্ষা করুন এবং অ্যাপ-ভিত্তিক বা হার্ডওয়্যার MFA চালু করুন।',
          rationale:
            'এটি অননুমোদিত সেশন বাতিল করে এবং আক্রমণকারীদের তৈরি ব্যাকডোর বন্ধ করে।',
        },
        {
          priority: 'urgent',
          category: 'financial_recovery',
          source: 'deterministic_recovery_engine',
          action:
            'যদি ব্যাংকিং তথ্য, কার্ড নম্বর, OTP বা রিমোট-অ্যাক্সেস টুল (যেমন AnyDesk বা TeamViewer) শেয়ার করা হয়ে থাকে, তবে অবিলম্বে রিমোট টুল আনইনস্টল করুন, অফিসিয়াল অ্যাপ বা কার্ডের পেছনের হেল্পলাইনে ব্যাংককে জানান এবং অননুমোদিত ডেবিট দেখলে 1930-এ কল করুন।',
          rationale:
            'এর ফলে অননুমোদিত লেনদেন সম্পন্ন হওয়ার আগেই কার্ড/অ্যাকাউন্ট লক এবং দ্রুত নজরদারি শুরু করা যায়।',
          officialResources: [...financialResources, ...internationalPortals],
        },
        {
          priority: 'recommended',
          category: 'reporting',
          source: 'deterministic_recovery_engine',
          action:
            'ফিশিং বার্তার স্ক্রিনশট সংরক্ষণ করুন এবং সরকারি cybercrime.gov.in ও সঞ্চার সাথী (চক্ষু) পোর্টালে ঘটনাটি রিপোর্ট করুন।',
          rationale:
            'এটি সরকারি নথি তৈরি করে এবং প্রতারণামূলক নম্বর বা লিংক ব্লক করতে সাহায্য করে।',
          officialResources: [...communicationResources],
        }
      );
    } else {
      actions.push(
        {
          priority: 'immediate',
          category: 'containment',
          source: 'deterministic_recovery_engine',
          action:
            'Change compromised passwords and banking/UPI PINs immediately through the official app or manually typed official website (never through the suspicious link), and update any accounts reusing that password.',
          rationale:
            'Attackers exploit stolen passwords, PINs, and OTPs within minutes to hijack accounts or initiate transfers.',
        },
        {
          priority: 'immediate',
          category: 'hardening',
          source: 'deterministic_recovery_engine',
          action:
            'Sign out of all active device sessions, inspect account recovery emails/phones and email forwarding rules for tampering, and enable app-based or hardware MFA.',
          rationale:
            'Revokes unauthorized sessions and closes persistence backdoors left by attackers.',
        },
        {
          priority: 'urgent',
          category: 'financial_recovery',
          source: 'deterministic_recovery_engine',
          action:
            'If banking details, card numbers, OTPs, or remote-access tools (such as AnyDesk or TeamViewer) were shared, uninstall remote tools immediately and alert your bank via its official app or card-back helpline (and dial 1930 if unauthorized debits appear).',
          rationale:
            'Allows proactive card/account locks and rapid fraud monitoring before unauthorized debits settle.',
          officialResources: [...financialResources, ...internationalPortals],
        },
        {
          priority: 'recommended',
          category: 'reporting',
          source: 'deterministic_recovery_engine',
          action:
            'Preserve screenshots of the phishing lure and report the incident through official cybercrime and Chakshu fraud-reporting portals.',
          rationale:
            'Creates an official record and helps block the fraudulent sender/telecom resource.',
          officialResources: [...communicationResources],
        }
      );
    }

    return {
      urgency: 'immediate',
      recommendedActions: actions,
    };
  }

  if (situation === 'clicked_link') {
    if (lang === 'hi') {
      actions.push(
        {
          priority: 'urgent',
          category: 'containment',
          source: 'deterministic_recovery_engine',
          action:
            'पासवर्ड, OTP या व्यक्तिगत विवरण दर्ज किए बिना खुला हुआ ब्राउज़र टैब तुरंत बंद करें और किसी भी ब्राउज़र नोटिफिकेशन या अनुमति अनुरोध को अस्वीकार करें।',
          rationale:
            'केवल लिंक पर क्लिक करने से खाते शायद ही हैक होते हैं, जब तक कि फ़ॉर्म न भरा जाए, अनुमति न दी जाए या डाउनलोड की गई फ़ाइल न चलाई जाए।',
        },
        {
          priority: 'urgent',
          category: 'hardening',
          source: 'deterministic_recovery_engine',
          action:
            'अपने Downloads फ़ोल्डर और इंस्टॉल किए गए ब्राउज़र एक्सटेंशन जांचें; किसी भी अनपेक्षित APK, EXE, DMG या स्क्रिप्ट फ़ाइल को खोले बिना हटा दें और अपडेटेड डिवाइस सुरक्षा स्कैन चलाएं।',
          rationale:
            'यह आपके डिवाइस पर अनचाहे डाउनलोड या दुर्भावनापूर्ण एक्सटेंशन को चलने से रोकता है।',
        },
        {
          priority: 'recommended',
          category: 'verification',
          source: 'deterministic_recovery_engine',
          action:
            'किसी भी कथित अलर्ट की जांच अलग से अपना आधिकारिक ऐप खोलकर या संस्था का ज्ञात आधिकारिक डोमेन सीधे टाइप करके करें।',
          rationale:
            'संदिग्ध लिंक के बाहर सुरक्षित रूप से खाते की स्थिति की पुष्टि होती है।',
        },
        {
          priority: 'preventive',
          category: 'reporting',
          source: 'deterministic_recovery_engine',
          action:
            'भेजने वाले को ब्लॉक करें और संदिग्ध कॉल, SMS या WhatsApp संदेशों की रिपोर्ट संचार साथी (चक्षु) या cybercrime.gov.in पर करें।',
          rationale:
            'इससे दूरसंचार और साइबर अपराध प्राधिकरणों को स्कैम नंबर और लिंक बंद करने में मदद मिलती है।',
          officialResources: [...communicationResources, ...internationalPortals],
        }
      );
    } else if (lang === 'bn') {
      actions.push(
        {
          priority: 'urgent',
          category: 'containment',
          source: 'deterministic_recovery_engine',
          action:
            'পাসওয়ার্ড, OTP বা ব্যক্তিগত তথ্য না দিয়েই খোলা ব্রাউজার ট্যাবটি অবিলম্বে বন্ধ করুন এবং যেকোনো ব্রাউজার নোটিফিকেশন বা পারমিশন অনুরোধ প্রত্যাখ্যান করুন।',
          rationale:
            'শুধু লিংকে ক্লিক করলেই সাধারণত অ্যাকাউন্ট হ্যাক হয় না, যতক্ষণ না ফর্ম পূরণ করা হয়, অনুমতি দেওয়া হয় বা ডাউনলোড করা ফাইল চালানো হয়।',
        },
        {
          priority: 'urgent',
          category: 'hardening',
          source: 'deterministic_recovery_engine',
          action:
            'আপনার Downloads ফোল্ডার ও ইনস্টল করা ব্রাউজার এক্সটেনশন পরীক্ষা করুন; কোনো অজানা APK, EXE, DMG বা স্ক্রিপ্ট ফাইল না খুলেই মুছে ফেলুন এবং আপডেটেড ডিভাইস সিকিউরিটি স্ক্যান চালান।',
          rationale:
            'এটি আপনার ডিভাইসে অজানা ডাউনলোড বা ক্ষতিকর এক্সটেনশন চালু হওয়া আটকায়।',
        },
        {
          priority: 'recommended',
          category: 'verification',
          source: 'deterministic_recovery_engine',
          action:
            'যেকোনো দাবি করা সতর্কতা আলাদাভাবে আপনার অফিসিয়াল অ্যাপ খুলে বা প্রতিষ্ঠানের পরিচিত সঠিক ডোমেইন নিজে টাইপ করে যাচাই করুন।',
          rationale:
            'সন্দেহজনক লিংকের বাইরে নিরাপদে অ্যাকাউন্টের আসল অবস্থা নিশ্চিত করা যায়।',
        },
        {
          priority: 'preventive',
          category: 'reporting',
          source: 'deterministic_recovery_engine',
          action:
            'প্রেরককে ব্লক করুন এবং সন্দেহজনক কল, SMS বা WhatsApp বার্তা সঞ্চার সাথী (চক্ষু) বা cybercrime.gov.in-এ রিপোর্ট করুন।',
          rationale:
            'এটি টেলিকম ও সাইবার অপরাধ কর্তৃপক্ষকে প্রতারক নম্বর ও লিংক বন্ধ করতে সাহায্য করে।',
          officialResources: [...communicationResources, ...internationalPortals],
        }
      );
    } else {
      actions.push(
        {
          priority: 'urgent',
          category: 'containment',
          source: 'deterministic_recovery_engine',
          action:
            'Close the opened browser tab immediately without typing passwords, OTPs, or personal details, and deny any browser notification or permission prompts.',
          rationale:
            'Clicking a link alone rarely compromises accounts unless forms are submitted, prompts are approved, or downloaded payloads are executed.',
        },
        {
          priority: 'urgent',
          category: 'hardening',
          source: 'deterministic_recovery_engine',
          action:
            'Inspect your Downloads folder and installed browser extensions; delete any unexpected APK, EXE, DMG, or script files without opening them, and run an updated device security scan.',
          rationale:
            'Stops drive-by downloads or malicious extensions from running on your device.',
        },
        {
          priority: 'recommended',
          category: 'verification',
          source: 'deterministic_recovery_engine',
          action:
            'Verify any claimed alert separately by opening your official app or typing the organization’s known official domain directly.',
          rationale:
            'Confirms account status safely outside the suspicious link.',
        },
        {
          priority: 'preventive',
          category: 'reporting',
          source: 'deterministic_recovery_engine',
          action:
            'Block the sender and report suspicious scam calls, SMS, or WhatsApp messages on Sanchar Saathi (Chakshu) or cybercrime.gov.in.',
          rationale:
            'Helps telecom and cybercrime authorities disable scam numbers and links.',
          officialResources: [...communicationResources, ...internationalPortals],
        }
      );
    }

    return {
      urgency: riskLevel === 'critical' ? 'immediate' : 'high',
      recommendedActions: actions,
    };
  }

  // received_only
  if (lang === 'hi') {
    actions.push(
      {
        priority:
          riskLevel === 'critical' || riskLevel === 'high'
            ? 'urgent'
            : 'recommended',
        category: 'containment',
        source: 'deterministic_recovery_engine',
        action: hasUrl
          ? 'लिंक पर क्लिक न करें, भेजने वाले को जवाब न दें, QR कोड स्कैन न करें और कोई भी व्यक्तिगत या वित्तीय जानकारी साझा न करें।'
          : 'जवाब न दें, संदेश में दिए गए नंबरों पर कॉल बैक न करें और OTP, PIN या व्यक्तिगत विवरण साझा न करें।',
        rationale:
          'स्वतंत्र पुष्टि होने तक किसी भी तरह की बातचीत न करने से आपके क्रेडेंशियल, डिवाइस और पैसे सुरक्षित रहते हैं।',
      },
      {
        priority: 'recommended',
        category: 'verification',
        source: 'deterministic_recovery_engine',
        action:
          'यदि संदेश किसी बैंक, कूरियर, नियोक्ता या सरकारी एजेंसी से होने का दावा करता है, तो उनकी आधिकारिक वेबसाइट, ऐप या विश्वसनीय संपर्क के माध्यम से अलग से पुष्टि करें।',
        rationale:
          'स्वतंत्र पुष्टि से फर्जी सेंडर-आईडी और नकली पहचान की चाल विफल हो जाती है।',
      }
    );
  } else if (lang === 'bn') {
    actions.push(
      {
        priority:
          riskLevel === 'critical' || riskLevel === 'high'
            ? 'urgent'
            : 'recommended',
        category: 'containment',
        source: 'deterministic_recovery_engine',
        action: hasUrl
          ? 'লিংকে ক্লিক করবেন না, প্রেরককে উত্তর দেবেন না, QR কোড স্ক্যান করবেন না এবং কোনো ব্যক্তিগত বা আর্থিক তথ্য শেয়ার করবেন না।'
          : 'উত্তর দেবেন না, বার্তায় দেওয়া নম্বরে কল ব্যাক করবেন না এবং OTP, PIN বা ব্যক্তিগত তথ্য শেয়ার করবেন না।',
        rationale:
          'আলাদাভাবে যাচাই করার আগে কোনো যোগাযোগ না করলে আপনার অ্যাকাউন্ট, ডিভাইস ও অর্থ সুরক্ষিত থাকে।',
      },
      {
        priority: 'recommended',
        category: 'verification',
        source: 'deterministic_recovery_engine',
        action:
          'বার্তাটি যদি ব্যাংক, কুরিয়ার, নিয়োগকর্তা বা সরকারি সংস্থার বলে দাবি করে, তবে তাদের অফিসিয়াল ওয়েবসাইট, অ্যাপ বা বিশ্বস্ত নম্বরের মাধ্যমে আলাদাভাবে যাচাই করুন।',
        rationale:
          'স্বাধীন যাচাইকরণ ভুয়া প্রেরক-আইডি ও ছদ্মবেশী প্রতারণা প্রতিহত করে।',
      }
    );
  } else {
    actions.push(
      {
        priority:
          riskLevel === 'critical' || riskLevel === 'high'
            ? 'urgent'
            : 'recommended',
        category: 'containment',
        source: 'deterministic_recovery_engine',
        action: hasUrl
          ? 'Do not click the link, reply to the sender, scan QR codes, or share any personal or financial details.'
          : 'Do not reply, call back numbers listed inside the message, or share OTPs, PINs, or personal details.',
        rationale:
          'Avoiding interaction keeps credentials, devices, and funds safe while verifying independently.',
      },
      {
        priority: 'recommended',
        category: 'verification',
        source: 'deterministic_recovery_engine',
        action:
          'If the message claims to come from a bank, courier, employer, or government agency, verify independently via their official website, app, or a trusted contact.',
        rationale:
          'Independent verification defeats sender-ID spoofing and impersonation.',
      }
    );
  }

  const aiDefaultRationale =
    lang === 'hi'
      ? 'अतिरिक्त सत्यापन चरण।'
      : lang === 'bn'
        ? 'অতিরিক্ত যাচাইকরণ ধাপ।'
        : 'Additional verification step.';

  for (const extra of aiSuggestedActions.slice(0, 2)) {
    const duplicate = actions.some(
      (existing) =>
        existing.action.toLowerCase().slice(0, 32) ===
        extra.action.toLowerCase().slice(0, 32)
    );
    if (!duplicate && extra.action.trim().length > 0) {
      actions.push({
        priority: 'recommended',
        category: 'verification',
        source: 'ai_supplement',
        action: extra.action.trim(),
        rationale: extra.rationale.trim() || aiDefaultRationale,
      });
    }
  }

  const sachetResources = financialResources.filter((r) =>
    r.url.includes('sachet.rbi.org.in')
  );

  if (lang === 'hi') {
    actions.push({
      priority: 'preventive',
      category: 'reporting',
      source: 'deterministic_recovery_engine',
      action:
        'भेजने वाले को ब्लॉक करें और संदिग्ध स्कैम संदेशों की रिपोर्ट संचार साथी (चक्षु), cybercrime.gov.in या RBI सचेत (अनधिकृत वित्तीय/लोन प्रस्तावों के लिए) पर करें।',
      rationale:
        'अनचाहे स्कैम संदेशों की रिपोर्ट करने से अधिकारियों को धोखाधड़ी वाले नंबर ब्लॉक करने और अन्य नागरिकों की सुरक्षा करने में मदद मिलती है।',
      officialResources: [
        ...communicationResources,
        ...sachetResources,
        ...internationalPortals,
      ],
    });
  } else if (lang === 'bn') {
    actions.push({
      priority: 'preventive',
      category: 'reporting',
      source: 'deterministic_recovery_engine',
      action:
        'প্রেরককে ব্লক করুন এবং সন্দেহজনক স্ক্যাম বার্তা সঞ্চার সাথী (চক্ষু), cybercrime.gov.in বা RBI সচেত পোর্টালে (অননুমোদিত আর্থিক বা লোন প্রলোভনের ক্ষেত্রে) রিপোর্ট করুন।',
      rationale:
        'অযাচিত স্ক্যাম বার্তা রিপোর্ট করলে কর্তৃপক্ষ প্রতারক নম্বর বন্ধ করতে এবং অন্য নাগরিকদের সুরক্ষিত রাখতে পারে।',
      officialResources: [
        ...communicationResources,
        ...sachetResources,
        ...internationalPortals,
      ],
    });
  } else {
    actions.push({
      priority: 'preventive',
      category: 'reporting',
      source: 'deterministic_recovery_engine',
      action:
        'Block the sender and report suspicious scam communications to Sanchar Saathi (Chakshu), cybercrime.gov.in, or RBI Sachet (for unauthorized financial/lending lures).',
      rationale:
        'Reporting unsolicited scam messages helps authorities block fraudulent numbers and protect other citizens.',
      officialResources: [
        ...communicationResources,
        ...sachetResources,
        ...internationalPortals,
      ],
    });
  }

  return {
    urgency: mapRiskToDefaultUrgency(riskLevel),
    recommendedActions: actions,
  };
}
