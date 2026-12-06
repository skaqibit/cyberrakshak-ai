import type {
  AnalysisSource,
  AnalysisStatus,
  EvidenceOrigin,
  EvidenceSeverity,
  RecommendedActionCategory,
  RecommendedActionPriority,
  ScamCategory,
  ThreatSeverity,
  UiLanguage,
  UrgencyLevel,
  UserExposureSituation,
} from '@cyberrakshak/shared';

export interface UiTranslations {
  skipToMain: string;
  header: {
    tagline: string;
    navAria: string;
    emergencyRecovery: string;
    hackathonBadge: string;
    languageLabel: string;
    status: {
      loading: string;
      connected: string;
      error: string;
    };
  };
  hero: {
    eyebrow: string;
    titlePrefix: string;
    titleHighlight: string;
    subtitle: string;
    scanCta: string;
    emergencyCta: string;
    pillars: {
      detectTitle: string;
      detectSummary: string;
      understandTitle: string;
      understandSummary: string;
      protectTitle: string;
      protectSummary: string;
    };
  };
  footer: {
    brand: string;
    event: string;
  };
  workbench: {
    heading: string;
    inputReadySingular: string;
    inputReadyPlural: string;
    clearReset: string;
    privacyLead: string;
    privacyBeforeBold: string;
    privacyBold: string;
    privacyAfterBold: string;
    modesAria: string;
    evidenceAttached: string;
    optionalInCombined: string;
    textLabel: string;
    loadSampleSms: string;
    textPlaceholder: string;
    textHint: string;
    charactersLabel: string;
    urlLabel: string;
    loadSafeUrl: string;
    loadLookalikeUrl: string;
    urlPlaceholder: string;
    urlHint: string;
    screenshotLabel: string;
    maxFileBadge: string;
    uploadAriaLabel: string;
    dropToAttach: string;
    dragOrClick: string;
    screenshotFormatsHint: string;
    screenshotPreviewAlt: string;
    readyForInspection: string;
    replaceImage: string;
    removeImage: string;
    situationLabel: string;
    languageLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    serverOnlyNote: string;
    analyzingBtn: string;
    analyzeBtn: string;
    loadingTitle: string;
    loadingDetail: string;
    reportReadyAnnouncement: (riskLabel: string, headline: string) => string;
    previewHeading: string;
    previewTag: string;
    previewDetectTitle: string;
    previewDetectDesc: string;
    previewUnderstandTitle: string;
    previewUnderstandDesc: string;
    previewProtectTitle: string;
    previewProtectDesc: string;
    errors: {
      unsupportedFileType: string;
      invalidFileSize: string;
      unreadableFile: string;
      missingText: string;
      missingUrl: string;
      missingScreenshot: string;
      missingAnyInput: string;
      analysisFailed: string;
    };
  };
  report: {
    emergencyFinancialTitle: string;
    emergencyFinancialBody: string;
    emergencyCredentialTitle: string;
    emergencyCredentialBody: string;
    inputsAnalyzed: string;
    sourcePrefix: string;
    evidenceTriage: string;
    findingSingular: string;
    findingPlural: string;
    lowRiskDisclaimer: string;
    probabilityDisclaimer: string;
    uncertaintyHeading: string;
    understandHeading: string;
    verifiedFactsHeading: string;
    verifiedFactsSubtitle: string;
    detectHeading: string;
    detectSubtitle: string;
    deterministicTag: string;
    aiObservationTag: string;
    urlFindingsHeading: string;
    httpsNote: string;
    nonHttpsNote: (scheme?: string) => string;
    inspectedUrlLabel: string;
    registrableDomain: string;
    publicSuffix: string;
    subdomain: string;
    noneLabel: string;
    notAvailable: string;
    imageFindingsHeading: string;
    metadataStripped: string;
    metadataIntact: string;
    imageUnavailableFallback: string;
    visibleSummaryLabel: string;
    suspiciousRequestsLabel: string;
    paymentDemandsLabel: string;
    visibleUrlsLabel: string;
    unreadableDetailsLabel: string;
    protectHeading: string;
    tailoredFor: string;
    limitationsHeading: string;
    modelLabel: string;
    riskLabels: Record<ThreatSeverity, string>;
    statusLabels: Record<AnalysisStatus, string>;
    sourceLabels: Record<AnalysisSource, string>;
    originLabels: Record<EvidenceOrigin, string>;
    evidenceSeverityLabels: Record<EvidenceSeverity, string>;
    urgencyLabels: Record<UrgencyLevel, string>;
    scamCategoryLabels: Record<ScamCategory, string>;
    inputChannelLabels: Record<'text' | 'screenshot' | 'url', string>;
  };
  recovery: {
    heading: string;
    subtitle: string;
    collapse: string;
    expand: string;
    radiogroupAria: string;
    selectedBadge: string;
    loadingText: string;
    actionPlanHeading: string;
    urgencyPrefix: string;
    offlineTip: string;
    defaultFetchError: string;
    situationTags: Record<UserExposureSituation, string>;
    actionPriorities: Record<RecommendedActionPriority, string>;
    actionCategories: Record<RecommendedActionCategory, string>;
    deterministicSource: string;
    aiSupplementSource: string;
    officialChannelsHeading: string;
    helplinePrefix: string;
  };
  diagnostics: {
    heading: string;
    subtitle: string;
    backendConnected: string;
    backendUnreachable: string;
    checkingBackend: string;
    showDiagnostics: string;
    hideDiagnostics: string;
    endpointsLabel: string;
    testGemini: string;
    testingGemini: string;
    recheck: string;
    contactingHealth: string;
    unreachableTitle: string;
    unreachableHint: string;
    serviceStatusLabel: string;
    envVersionLabel: string;
    uptimeLabel: string;
    serverGeminiKeyLabel: string;
    configuredServerSide: string;
    notConfigured: string;
    latencyPrefix: string;
    verifyErrorFallback: string;
  };
}

export const UI_TRANSLATIONS: Record<UiLanguage, UiTranslations> = {
  en: {
    skipToMain: 'Skip to main content',
    header: {
      tagline: 'Detect. Understand. Protect.',
      navAria: 'Primary utilities, language selector, and system status',
      emergencyRecovery: 'Emergency Recovery',
      hackathonBadge: 'PromptWars × Hoollow 1.0 • Societal Benefit',
      languageLabel: 'Interface and explanation language',
      status: {
        loading: 'Checking API…',
        connected: 'API Online',
        error: 'API Unreachable',
      },
    },
    hero: {
      eyebrow: 'Gemini Multimodal Digital Safety • Societal Benefit',
      titlePrefix: 'Clarity before you click.',
      titleHighlight: 'Protection you can trust.',
      subtitle:
        'Analyze suspicious messages, screenshots, and URLs in one place—with transparent evidence and immediate exposure-aware recovery steps.',
      scanCta: 'Scan Suspicious Content',
      emergencyCta: 'No Scan? Get Emergency Help',
      pillars: {
        detectTitle: 'Detect',
        detectSummary: 'Urgency traps, spoofed links, and visual scam cues',
        understandTitle: 'Understand',
        understandSummary: 'Plain-language evidence separated from verified facts',
        protectTitle: 'Protect',
        protectSummary: 'Exposure-prioritized actions and verified reporting portals',
      },
    },
    footer: {
      brand: 'CyberRakshak AI — Detect. Understand. Protect.',
      event: 'PromptWars × Hoollow 1.0 • Challenge: Societal Benefit',
    },
    workbench: {
      heading: 'Multimodal Threat Scanner',
      inputReadySingular: 'input ready',
      inputReadyPlural: 'inputs ready',
      clearReset: 'Clear / Reset',
      privacyLead: 'Privacy & Redaction:',
      privacyBeforeBold:
        'Submitted text, URLs, and screenshots are analyzed server-side via Google Gemini (plus offline local rules). Images are processed in memory with metadata stripped and never stored. Please',
      privacyBold:
        'redact passwords, OTPs, card/bank numbers, and personal IDs',
      privacyAfterBold: 'before uploading.',
      modesAria: 'Threat analysis modes',
      evidenceAttached: 'Evidence attached',
      optionalInCombined: ' (Optional in Combined)',
      textLabel: 'Suspicious SMS, WhatsApp, or Email Message',
      loadSampleSms: 'Load sample phishing SMS',
      textPlaceholder:
        'Paste the suspicious message here (English, Hindi, Bengali, or Hinglish). Do not click any links inside it.',
      textHint: 'Paste raw text as received — avoid clicking embedded links.',
      charactersLabel: 'characters',
      urlLabel: 'Suspicious URL (Evaluated offline without opening or fetching)',
      loadSafeUrl: 'Load safe example URL',
      loadLookalikeUrl: 'Load sample lookalike URL',
      urlPlaceholder: 'https://example.com/suspicious-path',
      urlHint:
        'CyberRakshak inspects domain patterns statically without making outbound HTTP connections to the submitted URL.',
      screenshotLabel: 'Screenshot Upload',
      maxFileBadge: 'Max 3 MB',
      uploadAriaLabel: 'Upload screenshot image',
      dropToAttach: 'Drop screenshot to attach',
      dragOrClick: 'Drag & drop a screenshot here, or click to select',
      screenshotFormatsHint:
        'Supports WhatsApp, SMS, email, fake job, and payment-request screenshots',
      screenshotPreviewAlt: 'Uploaded screenshot preview',
      readyForInspection: 'Ready for multimodal inspection',
      replaceImage: 'Replace',
      removeImage: 'Remove image',
      situationLabel: 'Your Current Situation (Recovery Context)',
      languageLabel: 'Explanation & UI Language',
      notesLabel: 'Optional Notes (e.g., who contacted you or what they asked)',
      notesPlaceholder: 'Optional: Received on WhatsApp claiming to be HR...',
      serverOnlyNote:
        'All Gemini API calls run exclusively on the Express backend.',
      analyzingBtn: 'Analyzing Evidence…',
      analyzeBtn: 'Analyze with CyberRakshak AI',
      loadingTitle: 'Analyzing submitted evidence…',
      loadingDetail:
        'Running deterministic URL/pattern checks, Gemini threat reasoning, and situation-specific recovery guidance on our server. Timing varies with payload complexity.',
      reportReadyAnnouncement: (riskLabel, headline) =>
        `Threat report ready. ${riskLabel}. ${headline}`,
      previewHeading: 'What your report includes',
      previewTag: 'Evidence-based categories — never false probabilities',
      previewDetectTitle: '1. Detect',
      previewDetectDesc:
        'Deterministic domain & pattern inspection alongside Gemini AI classification.',
      previewUnderstandTitle: '2. Understand',
      previewUnderstandDesc:
        'Separates suspicious indicators from verified facts and missing context.',
      previewProtectTitle: '3. Protect',
      previewProtectDesc:
        'Prioritized actions and official Indian & international reporting resources.',
      errors: {
        unsupportedFileType:
          'Unsupported file type. Please upload a PNG, JPEG, or WebP screenshot.',
        invalidFileSize: 'Screenshot must be non-empty and 3 MB or smaller.',
        unreadableFile: 'Unable to read screenshot file.',
        missingText: 'Please paste the suspicious message text to analyze.',
        missingUrl: 'Please enter a suspicious URL to inspect.',
        missingScreenshot: 'Please upload a PNG, JPEG, or WebP screenshot.',
        missingAnyInput:
          'Provide at least one input (suspicious text, screenshot, or URL) to analyze.',
        analysisFailed: 'Unable to complete multimodal threat analysis.',
      },
    },
    report: {
      emergencyFinancialTitle: 'Immediate Financial Recovery Priority (Golden Hour)',
      emergencyFinancialBody:
        'Deterministic recovery steps are prioritized below: call India National Cyber Crime Helpline 1930, contact your bank/payment app via its official app or card-back helpline, and file at cybercrime.gov.in immediately.',
      emergencyCredentialTitle: 'Immediate Credential Containment Priority',
      emergencyCredentialBody:
        'Deterministic recovery steps are prioritized below: change compromised passwords/PINs from an official app, revoke active sessions, enable MFA, and alert your bank if financial credentials or OTPs were shared.',
      inputsAnalyzed: 'Inputs analyzed:',
      sourcePrefix: '• Source:',
      evidenceTriage: 'Evidence Triage',
      findingSingular: 'finding',
      findingPlural: 'findings',
      lowRiskDisclaimer:
        'Low observed risk does not guarantee safety — verify unexpected requests independently.',
      probabilityDisclaimer:
        'Evidence-based classification — not a calibrated probability of fraud.',
      uncertaintyHeading: 'Uncertainty & Conflicting Signal Notes',
      understandHeading: 'Understand — Plain-Language Assessment',
      verifiedFactsHeading: 'Verified Facts — Objective Observations',
      verifiedFactsSubtitle: 'Deterministic metadata & syntax only (not guesses)',
      detectHeading: 'Detect — Suspicious Indicators & AI Observations',
      detectSubtitle: 'Contextual risk cues — not conclusive proof of fraud',
      deterministicTag: 'Deterministic',
      aiObservationTag: 'AI Observation',
      urlFindingsHeading:
        'URL Structure Findings (Non-Clickable, Offline Inspection)',
      httpsNote: 'HTTPS (encryption only, not proof of trust)',
      nonHttpsNote: (scheme) =>
        `${scheme ?? 'Non-HTTPS'} (unencrypted/unsafe)`,
      inspectedUrlLabel: 'Inspected URL (static text):',
      registrableDomain: 'Registrable Domain',
      publicSuffix: 'Public Suffix',
      subdomain: 'Subdomain',
      noneLabel: 'None',
      notAvailable: 'N/A',
      imageFindingsHeading:
        'Screenshot Findings (AI-Extracted — Verify Manually)',
      metadataStripped: 'EXIF/Metadata stripped',
      metadataIntact: 'Metadata intact',
      imageUnavailableFallback:
        'Screenshot visual intelligence is currently unavailable.',
      visibleSummaryLabel: 'Visible Content Summary (AI-Extracted)',
      suspiciousRequestsLabel: 'Suspicious Requests Seen in Image',
      paymentDemandsLabel: 'Payment / Financial Demands Observed',
      visibleUrlsLabel: 'Visible URLs Extracted (Non-Clickable Text)',
      unreadableDetailsLabel: 'Unreadable or Missing Screenshot Details',
      protectHeading: 'Protect — Context-Aware Recovery Actions',
      tailoredFor: 'Tailored for:',
      limitationsHeading: 'Analysis Limitations & Transparency',
      modelLabel: 'Model:',
      riskLabels: {
        low: 'Low Observed Risk',
        moderate: 'Moderate Risk Category',
        high: 'High Risk Category',
        critical: 'Critical Risk Category',
      },
      statusLabels: {
        complete: 'Complete Analysis',
        partial: 'Partial Analysis (Fallback)',
        failed: 'Analysis Incomplete',
      },
      sourceLabels: {
        gemini_multimodal: 'Gemini Multimodal AI',
        gemini_and_local_rules: 'Gemini AI + Deterministic Rules',
        local_rules_fallback: 'Local Deterministic Rules (Fallback)',
      },
      originLabels: {
        text: 'Text',
        screenshot: 'Screenshot (AI-extracted)',
        url: 'URL Structure',
        local_rule: 'Local Rule',
      },
      evidenceSeverityLabels: {
        info: 'Info',
        low: 'Low cue',
        moderate: 'Moderate cue',
        high: 'High cue',
        critical: 'Critical cue',
      },
      urgencyLabels: {
        low: 'Low urgency',
        moderate: 'Moderate urgency',
        high: 'High urgency',
        immediate: 'Immediate action needed',
      },
      scamCategoryLabels: {
        phishing: 'Phishing',
        payment_fraud: 'Payment Fraud',
        impersonation: 'Impersonation',
        fake_job: 'Fake Job',
        credential_theft: 'Credential Theft',
        tech_support_scam: 'Tech Support Scam',
        malware_lure: 'Malware Lure',
        benign_or_unclear: 'Benign or Unclear',
        other: 'Other',
      },
      inputChannelLabels: {
        text: 'TEXT',
        screenshot: 'SCREENSHOT',
        url: 'URL',
      },
    },
    recovery: {
      heading: 'Emergency Recovery Assistant (No Scan Required)',
      subtitle:
        'Already interacted with something suspicious or have no screenshot to upload? Choose what happened below for immediate, deterministic containment and official reporting steps.',
      collapse: 'Collapse',
      expand: 'Expand',
      radiogroupAria:
        'Select your current exposure situation for immediate recovery steps',
      selectedBadge: 'Selected',
      loadingText: 'Loading deterministic emergency recovery steps…',
      actionPlanHeading: 'Prioritized Action Plan',
      urgencyPrefix: 'Urgency:',
      offlineTip:
        'If this is an active financial fraud emergency in India, call 1930 immediately or report at cybercrime.gov.in.',
      defaultFetchError:
        'Unable to reach the recovery guidance service. Ensure the backend is running.',
      situationTags: {
        received_only: 'Preventive Check',
        clicked_link: 'High Priority',
        shared_credentials: 'Immediate Containment',
        transferred_money: 'Golden Hour Emergency',
      },
      actionPriorities: {
        immediate: 'Immediate',
        urgent: 'Urgent',
        recommended: 'Recommended',
        preventive: 'Preventive',
      },
      actionCategories: {
        containment: 'Containment',
        verification: 'Verification',
        financial_recovery: 'Financial Recovery',
        reporting: 'Reporting',
        hardening: 'Hardening',
      },
      deterministicSource: 'Deterministic Guidance',
      aiSupplementSource: 'AI Suggestion',
      officialChannelsHeading: 'Verified Official Reporting Channels:',
      helplinePrefix: 'Helpline:',
    },
    diagnostics: {
      heading: 'System & Gemini Diagnostics',
      subtitle: 'Developer telemetry & server health status (optional)',
      backendConnected: 'Backend Connected',
      backendUnreachable: 'Backend Unreachable',
      checkingBackend: 'Checking Backend…',
      showDiagnostics: 'Show Diagnostics',
      hideDiagnostics: 'Hide Diagnostics',
      endpointsLabel: 'Server-side endpoints:',
      testGemini: 'Test Gemini Connection',
      testingGemini: 'Testing Gemini…',
      recheck: 'Re-check',
      contactingHealth: 'Contacting backend health endpoint…',
      unreachableTitle: 'Backend API is currently unreachable.',
      unreachableHint: 'Start the Express server on port 4000 and retry.',
      serviceStatusLabel: 'Service Status',
      envVersionLabel: 'Environment & Version',
      uptimeLabel: 'API Uptime',
      serverGeminiKeyLabel: 'Server Gemini Key',
      configuredServerSide: 'Configured (server-side)',
      notConfigured: 'Not configured',
      latencyPrefix: 'Latency:',
      verifyErrorFallback: 'Unable to verify Gemini API connection.',
    },
  },
  hi: {
    skipToMain: 'मुख्य सामग्री पर जाएं',
    header: {
      tagline: 'पहचानें। समझें। सुरक्षित रहें।',
      navAria: 'मुख्य उपयोगिताएं, भाषा चयन और सिस्टम स्थिति',
      emergencyRecovery: 'आपातकालीन सहायता',
      hackathonBadge: 'PromptWars × Hoollow 1.0 • जनहित चुनौती',
      languageLabel: 'इंटरफ़ेस और विश्लेषण भाषा',
      status: {
        loading: 'API जांच जारी…',
        connected: 'API सक्रिय',
        error: 'API अनुपलब्ध',
      },
    },
    hero: {
      eyebrow: 'Gemini मल्टीमोडल डिजिटल सुरक्षा • जनहित पहल',
      titlePrefix: 'क्लिक करने से पहले स्पष्टता।',
      titleHighlight: 'सुरक्षा जिस पर आप भरोसा कर सकें।',
      subtitle:
        'संदिग्ध संदेश, स्क्रीनशॉट और लिंक (URL) की एक ही जगह जांच करें — पारदर्शी प्रमाण और अपनी स्थिति के अनुसार तुरंत सुरक्षा कदमों के साथ।',
      scanCta: 'संदिग्ध सामग्री जांचें',
      emergencyCta: 'बिना स्कैन के आपातकालीन मदद लें',
      pillars: {
        detectTitle: 'पहचानें (Detect)',
        detectSummary: 'जल्दबाज़ी के जाल, नकली लिंक और स्क्रीनशॉट धोखाधड़ी के संकेत',
        understandTitle: 'समझें (Understand)',
        understandSummary: 'सरल भाषा में प्रमाण और सत्यापित तथ्यों की अलग पहचान',
        protectTitle: 'सुरक्षित रहें (Protect)',
        protectSummary: 'स्थिति-आधारित तुरंत कदम और आधिकारिक रिपोर्टिंग पोर्टल',
      },
    },
    footer: {
      brand: 'CyberRakshak AI — पहचानें। समझें। सुरक्षित रहें।',
      event: 'PromptWars × Hoollow 1.0 • चुनौती: जनहित (Societal Benefit)',
    },
    workbench: {
      heading: 'मल्टीमोडल थ्रेट स्कैनर',
      inputReadySingular: 'इनपुट तैयार',
      inputReadyPlural: 'इनपुट तैयार',
      clearReset: 'साफ़ / रीसेट करें',
      privacyLead: 'गोपनीयता एवं सुरक्षा सूचना:',
      privacyBeforeBold:
        'प्रस्तुत संदेश, URL और स्क्रीनशॉट की जांच सर्वर पर Google Gemini और ऑफ़लाइन सुरक्षा नियमों से की जाती है। छवियाँ केवल मेमोरी में संसाधित होती हैं, मेटाडेटा हटा दिया जाता है और कुछ भी सहेजा नहीं जाता। कृपया अपलोड करने से पहले',
      privacyBold:
        'पासवर्ड, OTP, कार्ड/बैंक नंबर और व्यक्तिगत पहचान पत्र छिपा (redact) दें',
      privacyAfterBold: '।',
      modesAria: 'खतरा विश्लेषण मोड',
      evidenceAttached: 'सामग्री संलग्न',
      optionalInCombined: ' (संयुक्त मोड में वैकल्पिक)',
      textLabel: 'संदिग्ध SMS, WhatsApp या ईमेल संदेश',
      loadSampleSms: 'उदाहरण फ़िशिंग SMS भरें',
      textPlaceholder:
        'संदिग्ध संदेश यहाँ पेस्ट करें (हिन्दी, अंग्रेज़ी, बंगाली या हिंग्लिश)। अंदर दिए किसी भी लिंक पर क्लिक न करें।',
      textHint: 'जैसा मिला वैसा पाठ पेस्ट करें — लिंक खोलने से बचें।',
      charactersLabel: 'वर्ण',
      urlLabel: 'संदिग्ध URL (बिना खोले या फ़ेच किए ऑफ़लाइन जांचा जाता है)',
      loadSafeUrl: 'सुरक्षित उदाहरण URL भरें',
      loadLookalikeUrl: 'नकली जैसा उदाहरण URL भरें',
      urlPlaceholder: 'https://example.com/suspicious-path',
      urlHint:
        'CyberRakshak दिए गए URL पर कोई बाहरी नेटवर्क अनुरोध भेजे बिना केवल उसकी संरचना की जांच करता है।',
      screenshotLabel: 'स्क्रीनशॉट अपलोड करें',
      maxFileBadge: 'अधिकतम 3 MB',
      uploadAriaLabel: 'स्क्रीनशॉट छवि अपलोड करें',
      dropToAttach: 'संलग्न करने के लिए स्क्रीनशॉट यहाँ छोड़ें',
      dragOrClick: 'स्क्रीनशॉट यहाँ खींचकर छोड़ें, या चुनने के लिए क्लिक करें',
      screenshotFormatsHint:
        'WhatsApp, SMS, ईमेल, नकली नौकरी और पेमेंट-अनुरोध स्क्रीनशॉट समर्थित हैं',
      screenshotPreviewAlt: 'अपलोड किए गए स्क्रीनशॉट का पूर्वावलोकन',
      readyForInspection: 'मल्टीमोडल जांच के लिए तैयार',
      replaceImage: 'बदलें',
      removeImage: 'छवि हटाएं',
      situationLabel: 'आपकी वर्तमान स्थिति (रिकवरी संदर्भ)',
      languageLabel: 'विश्लेषण और इंटरफ़ेस भाषा',
      notesLabel: 'वैकल्पिक टिप्पणी (जैसे किसने संपर्क किया या क्या मांगा)',
      notesPlaceholder: 'वैकल्पिक: WhatsApp पर खुद को HR बताकर संदेश आया...',
      serverOnlyNote:
        'सभी Gemini API कॉल केवल सुरक्षित बैकएंड सर्वर पर चलते हैं।',
      analyzingBtn: 'प्रमाणों का विश्लेषण हो रहा है…',
      analyzeBtn: 'CyberRakshak AI से जांचें',
      loadingTitle: 'प्रस्तुत सामग्री का विश्लेषण जारी है…',
      loadingDetail:
        'सर्वर पर स्थानीय नियम/URL जांच, Gemini विश्लेषण और आपकी स्थिति के अनुसार रिकवरी कदम तैयार किए जा रहे हैं।',
      reportReadyAnnouncement: (riskLabel, headline) =>
        `सुरक्षा रिपोर्ट तैयार है। ${riskLabel}। ${headline}`,
      previewHeading: 'आपकी रिपोर्ट में क्या शामिल होगा',
      previewTag: 'प्रमाण-आधारित श्रेणियां — कभी झूठी प्रतिशत संभावना नहीं',
      previewDetectTitle: '1. पहचानें (Detect)',
      previewDetectDesc:
        'Gemini AI वर्गीकरण के साथ स्थानीय डोमेन और पैटर्न निरीक्षण।',
      previewUnderstandTitle: '2. समझें (Understand)',
      previewUnderstandDesc:
        'संदिग्ध संकेतों को सत्यापित तथ्यों और अधूरी जानकारी से अलग दिखाता है।',
      previewProtectTitle: '3. सुरक्षित रहें (Protect)',
      previewProtectDesc:
        'प्राथमिकता वाले सुरक्षा कदम तथा भारत सरकार और अंतर्राष्ट्रीय रिपोर्टिंग संसाधन।',
      errors: {
        unsupportedFileType:
          'असमर्थित फ़ाइल प्रकार। कृपया केवल PNG, JPEG या WebP स्क्रीनशॉट अपलोड करें।',
        invalidFileSize:
          'स्क्रीनशॉट खाली नहीं होना चाहिए और 3 MB या उससे कम होना चाहिए।',
        unreadableFile: 'स्क्रीनशॉट फ़ाइल पढ़ी नहीं जा सकी।',
        missingText: 'कृपया जांच के लिए संदिग्ध संदेश का पाठ पेस्ट करें।',
        missingUrl: 'कृपया जांच के लिए एक संदिग्ध URL दर्ज करें।',
        missingScreenshot: 'कृपया एक PNG, JPEG या WebP स्क्रीनशॉट अपलोड करें।',
        missingAnyInput:
          'विश्लेषण के लिए कम से कम एक इनपुट (संदेश, स्क्रीनशॉट या URL) प्रदान करें।',
        analysisFailed: 'मल्टीमोडल खतरा विश्लेषण पूरा नहीं हो सका।',
      },
    },
    report: {
      emergencyFinancialTitle: 'तत्काल वित्तीय रिकवरी प्राथमिकता (गोल्डन ऑवर)',
      emergencyFinancialBody:
        'नीचे तुरंत करने योग्य रिकवरी कदम दिए गए हैं: भारत की राष्ट्रीय साइबर अपराध हेल्पलाइन 1930 पर तुरंत कॉल करें, अपने बैंक/पेमेंट ऐप से संपर्क करें और cybercrime.gov.in पर शिकायत दर्ज करें।',
      emergencyCredentialTitle: 'तत्काल पासवर्ड एवं खाता सुरक्षा प्राथमिकता',
      emergencyCredentialBody:
        'नीचे सुरक्षा कदम प्राथमिकता से दिए गए हैं: आधिकारिक ऐप से पासवर्ड/PIN तुरंत बदलें, सभी सक्रिय सत्र लॉग-आउट करें, MFA चालू करें और बैंक को सूचित करें।',
      inputsAnalyzed: 'जांचे गए इनपुट:',
      sourcePrefix: '• स्रोत:',
      evidenceTriage: 'प्रमाण सारांश',
      findingSingular: 'संकेत',
      findingPlural: 'संकेत',
      lowRiskDisclaimer:
        'कम जोखिम दिखने का अर्थ पूर्ण सुरक्षा की गारंटी नहीं है — अनपेक्षित अनुरोधों की अलग से पुष्टि अवश्य करें।',
      probabilityDisclaimer:
        'प्रमाण-आधारित वर्गीकरण — यह धोखाधड़ी की वैज्ञानिक प्रायिकता नहीं है।',
      uncertaintyHeading: 'अनिश्चितता और परस्पर विरोधी संकेत',
      understandHeading: 'समझें — सरल भाषा में आकलन',
      verifiedFactsHeading: 'सत्यापित तथ्य — वस्तुनिष्ठ अवलोकन',
      verifiedFactsSubtitle: 'केवल तकनीकी मेटाडेटा और सिंटैक्स (अनुमान नहीं)',
      detectHeading: 'पहचानें — संदिग्ध संकेत और AI अवलोकन',
      detectSubtitle: 'संदर्भगत जोखिम संकेत — धोखाधड़ी का अंतिम प्रमाण नहीं',
      deterministicTag: 'नियम-आधारित',
      aiObservationTag: 'AI अवलोकन',
      urlFindingsHeading: 'URL संरचना निष्कर्ष (गैर-क्लिक करने योग्य, ऑफ़लाइन जांच)',
      httpsNote: 'HTTPS (केवल एन्क्रिप्शन — भरोसे का प्रमाण नहीं)',
      nonHttpsNote: (scheme) =>
        `${scheme ?? 'गैर-HTTPS'} (बिना एन्क्रिप्शन / असुरक्षित)`,
      inspectedUrlLabel: 'जांचा गया URL (केवल स्थिर पाठ):',
      registrableDomain: 'पंजीकृत डोमेन',
      publicSuffix: 'पब्लिक सफ़िक्स',
      subdomain: 'सबडोमेन',
      noneLabel: 'कोई नहीं',
      notAvailable: 'उपलब्ध नहीं',
      imageFindingsHeading:
        'स्क्रीनशॉट निष्कर्ष (AI द्वारा निकाले गए — स्वयं सत्यापित करें)',
      metadataStripped: 'EXIF/मेटाडेटा हटाया गया',
      metadataIntact: 'मेटाडेटा मौजूद',
      imageUnavailableFallback: 'स्क्रीनशॉट दृश्य विश्लेषण अभी उपलब्ध नहीं है।',
      visibleSummaryLabel: 'दिखने वाली सामग्री का सारांश (AI द्वारा)',
      suspiciousRequestsLabel: 'छवि में दिखे संदिग्ध अनुरोध',
      paymentDemandsLabel: 'देखी गई भुगतान / वित्तीय मांगें',
      visibleUrlsLabel: 'छवि में दिखे URL (गैर-क्लिक करने योग्य पाठ)',
      unreadableDetailsLabel: 'अपठनीय या छूटे हुए स्क्रीनशॉट विवरण',
      protectHeading: 'सुरक्षित रहें — स्थिति-आधारित रिकवरी कदम',
      tailoredFor: 'स्थिति:',
      limitationsHeading: 'विश्लेषण की सीमाएं और पारदर्शिता',
      modelLabel: 'मॉडल:',
      riskLabels: {
        low: 'कम देखा गया जोखिम',
        moderate: 'मध्यम जोखिम श्रेणी',
        high: 'उच्च जोखिम श्रेणी',
        critical: 'गंभीर जोखिम श्रेणी',
      },
      statusLabels: {
        complete: 'पूर्ण विश्लेषण',
        partial: 'आंशिक विश्लेषण (फ़ॉलबैक)',
        failed: 'विश्लेषण अधूरा',
      },
      sourceLabels: {
        gemini_multimodal: 'Gemini मल्टीमोडल AI',
        gemini_and_local_rules: 'Gemini AI + स्थानीय नियम',
        local_rules_fallback: 'स्थानीय नियम (फ़ॉलबैक)',
      },
      originLabels: {
        text: 'संदेश पाठ',
        screenshot: 'स्क्रीनशॉट (AI-निष्कर्ष)',
        url: 'URL संरचना',
        local_rule: 'स्थानीय नियम',
      },
      evidenceSeverityLabels: {
        info: 'जानकारी',
        low: 'कम संकेत',
        moderate: 'मध्यम संकेत',
        high: 'उच्च संकेत',
        critical: 'गंभीर संकेत',
      },
      urgencyLabels: {
        low: 'कम तात्कालिकता',
        moderate: 'मध्यम तात्कालिकता',
        high: 'उच्च तात्कालिकता',
        immediate: 'तुरंत कार्रवाई आवश्यक',
      },
      scamCategoryLabels: {
        phishing: 'फ़िशिंग',
        payment_fraud: 'भुगतान धोखाधड़ी',
        impersonation: 'नकली पहचान',
        fake_job: 'नकली नौकरी',
        credential_theft: 'क्रेडेंशियल चोरी',
        tech_support_scam: 'टेक सपोर्ट स्कैम',
        malware_lure: 'मैलवेयर जाल',
        benign_or_unclear: 'सामान्य या अस्पष्ट',
        other: 'अन्य',
      },
      inputChannelLabels: {
        text: 'संदेश',
        screenshot: 'स्क्रीनशॉट',
        url: 'URL',
      },
    },
    recovery: {
      heading: 'आपातकालीन रिकवरी सहायक (बिना स्कैन के)',
      subtitle:
        'क्या आपने पहले ही किसी संदिग्ध लिंक पर क्लिक किया, OTP साझा किया या पैसे भेज दिए हैं? तुरंत सुरक्षा और आधिकारिक रिपोर्टिंग कदम देखने के लिए नीचे अपनी स्थिति चुनें।',
      collapse: 'समेटें',
      expand: 'खोलें',
      radiogroupAria:
        'तुरंत रिकवरी कदम देखने के लिए अपनी वर्तमान स्थिति चुनें',
      selectedBadge: 'चयनित',
      loadingText: 'आपातकालीन रिकवरी कदम लोड हो रहे हैं…',
      actionPlanHeading: 'प्राथमिकता कार्य योजना',
      urgencyPrefix: 'तात्कालिकता:',
      offlineTip:
        'भारत में किसी भी सक्रिय वित्तीय साइबर धोखाधड़ी की स्थिति में तुरंत 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट करें।',
      defaultFetchError:
        'रिकवरी सेवा से संपर्क नहीं हो सका। सुनिश्चित करें कि बैकएंड सर्वर चल रहा है।',
      situationTags: {
        received_only: 'बचाव जांच',
        clicked_link: 'उच्च प्राथमिकता',
        shared_credentials: 'तत्काल रोकथाम',
        transferred_money: 'गोल्डन ऑवर आपातकाल',
      },
      actionPriorities: {
        immediate: 'तुरंत',
        urgent: 'अत्यावश्यक',
        recommended: 'अनुशंसित',
        preventive: 'निवारक',
      },
      actionCategories: {
        containment: 'रोकथाम',
        verification: 'सत्यापन',
        financial_recovery: 'वित्तीय रिकवरी',
        reporting: 'रिपोर्टिंग',
        hardening: 'खाता सुरक्षा',
      },
      deterministicSource: 'निर्धारित सुरक्षा मार्गदर्शन',
      aiSupplementSource: 'AI सुझाव',
      officialChannelsHeading: 'सत्यापित आधिकारिक रिपोर्टिंग चैनल:',
      helplinePrefix: 'हेल्पलाइन:',
    },
    diagnostics: {
      heading: 'सिस्टम और Gemini डायग्नोस्टिक्स',
      subtitle: 'डेवलपर टेलीमेट्री और सर्वर स्वास्थ्य स्थिति (वैकल्पिक)',
      backendConnected: 'बैकएंड जुड़ा हुआ है',
      backendUnreachable: 'बैकएंड अनुपलब्ध',
      checkingBackend: 'बैकएंड की जांच…',
      showDiagnostics: 'डायग्नोस्टिक्स दिखाएं',
      hideDiagnostics: 'डायग्नोस्टिक्स छिपाएं',
      endpointsLabel: 'सर्वर एंडपॉइंट:',
      testGemini: 'Gemini कनेक्शन जांचें',
      testingGemini: 'Gemini जांच जारी…',
      recheck: 'पुनः जांचें',
      contactingHealth: 'बैकएंड स्वास्थ्य एंडपॉइंट से संपर्क जारी…',
      unreachableTitle: 'बैकएंड API अभी उपलब्ध नहीं है।',
      unreachableHint: 'पोर्ट 4000 पर Express सर्वर शुरू करें और पुनः प्रयास करें।',
      serviceStatusLabel: 'सेवा स्थिति',
      envVersionLabel: 'पर्यावरण एवं संस्करण',
      uptimeLabel: 'API अपटाइम',
      serverGeminiKeyLabel: 'सर्वर Gemini कुंजी',
      configuredServerSide: 'कॉन्फ़िगर (सर्वर-साइड)',
      notConfigured: 'कॉन्फ़िगर नहीं है',
      latencyPrefix: 'विलंबता:',
      verifyErrorFallback: 'Gemini API कनेक्शन सत्यापित नहीं हो सका।',
    },
  },
  bn: {
    skipToMain: 'মূল বিষয়বস্তুতে যান',
    header: {
      tagline: 'শনাক্ত করুন। বুঝুন। সুরক্ষিত থাকুন।',
      navAria: 'প্রধান সুবিধা, ভাষা নির্বাচন এবং সিস্টেম অবস্থা',
      emergencyRecovery: 'জরুরি সহায়তা',
      hackathonBadge: 'PromptWars × Hoollow 1.0 • জনকল্যাণমূলক উদ্যোগ',
      languageLabel: 'ইন্টারফেস ও ব্যাখ্যার ভাষা',
      status: {
        loading: 'API যাচাই চলছে…',
        connected: 'API সক্রিয়',
        error: 'API সংযোগহীন',
      },
    },
    hero: {
      eyebrow: 'Gemini মাল্টিমোডাল ডিজিটাল নিরাপত্তা • জনকল্যাণ',
      titlePrefix: 'ক্লিক করার আগে স্পষ্টতা।',
      titleHighlight: 'সুরক্ষা যাতে আপনি ভরসা রাখতে পারেন।',
      subtitle:
        'সন্দেহজনক বার্তা, স্ক্রিনশট ও লিংক (URL) এক জায়গায় পরীক্ষা করুন — স্বচ্ছ প্রমাণ এবং আপনার পরিস্থিতি অনুযায়ী তাৎক্ষণিক সুরক্ষা পদক্ষেপসহ।',
      scanCta: 'সন্দেহজনক বিষয়বস্তু পরীক্ষা করুন',
      emergencyCta: 'স্ক্যান ছাড়াই জরুরি সাহায্য নিন',
      pillars: {
        detectTitle: 'শনাক্ত করুন (Detect)',
        detectSummary: 'তাড়াহুড়োর ফাঁদ, নকল লিংক ও স্ক্রিনশট প্রতারণার লক্ষণ',
        understandTitle: 'বুঝুন (Understand)',
        understandSummary: 'সহজ ভাষায় প্রমাণ এবং যাচাইকৃত তথ্যের স্পষ্ট পার্থক্য',
        protectTitle: 'সুরক্ষিত থাকুন (Protect)',
        protectSummary: 'পরিস্থিতি-ভিত্তিক পদক্ষেপ ও সরকারি অভিযোগ পোর্টাল',
      },
    },
    footer: {
      brand: 'CyberRakshak AI — শনাক্ত করুন। বুঝুন। সুরক্ষিত থাকুন।',
      event: 'PromptWars × Hoollow 1.0 • চ্যালেঞ্জ: জনকল্যাণ (Societal Benefit)',
    },
    workbench: {
      heading: 'মাল্টিমোডাল থ্রেট স্ক্যানার',
      inputReadySingular: 'টি ইনপুট প্রস্তুত',
      inputReadyPlural: 'টি ইনপুট প্রস্তুত',
      clearReset: 'মুছুন / রিসেট',
      privacyLead: 'গোপনীয়তা ও নিরাপত্তা নির্দেশিকা:',
      privacyBeforeBold:
        'জমা দেওয়া বার্তা, URL এবং স্ক্রিনশট সার্ভারে Google Gemini ও অফলাইন নিয়ম দ্বারা বিশ্লেষিত হয়। ছবি শুধুমাত্র মেমোরিতে প্রক্রিয়া করা হয়, মেটাডেটা মুছে ফেলা হয় এবং সংরক্ষণ করা হয় না। আপলোডের আগে অনুগ্রহ করে',
      privacyBold:
        'পাসওয়ার্ড, OTP, কার্ড/ব্যাংক নম্বর ও ব্যক্তিগত পরিচয়পত্র ঢেকে (redact) দিন',
      privacyAfterBold: '।',
      modesAria: 'নিরাপত্তা বিশ্লেষণের ধরন',
      evidenceAttached: 'তথ্য সংযুক্ত',
      optionalInCombined: ' (সম্মিলিত মোডে ঐচ্ছিক)',
      textLabel: 'সন্দেহজনক SMS, WhatsApp বা ইমেইল বার্তা',
      loadSampleSms: 'নমুনা ফিশিং SMS লোড করুন',
      textPlaceholder:
        'সন্দেহজনক বার্তাটি এখানে পেস্ট করুন (বাংলা, ইংরেজি, হিন্দি বা মিশ্র ভাষা)। ভেতরের কোনো লিংকে ক্লিক করবেন না।',
      textHint: 'বার্তাটি হুবহু পেস্ট করুন — ভেতরের লিংকে ক্লিক করা থেকে বিরত থাকুন।',
      charactersLabel: 'অক্ষর',
      urlLabel: 'সন্দেহজনক URL (লিংক না খুলেই অফলাইনে যাচাই করা হয়)',
      loadSafeUrl: 'নিরাপদ নমুনা URL লোড করুন',
      loadLookalikeUrl: 'নকল সদৃশ URL লোড করুন',
      urlPlaceholder: 'https://example.com/suspicious-path',
      urlHint:
        'CyberRakshak জমা দেওয়া URL-এ কোনো বাহ্যিক নেটওয়ার্ক অনুরোধ না পাঠিয়েই শুধু গঠনগত প্যাটার্ন পরীক্ষা করে।',
      screenshotLabel: 'স্ক্রিনশট আপলোড',
      maxFileBadge: 'সর্বোচ্চ 3 MB',
      uploadAriaLabel: 'স্ক্রিনশট ছবি আপলোড করুন',
      dropToAttach: 'সংযুক্ত করতে স্ক্রিনশট এখানে ছাড়ুন',
      dragOrClick: 'স্ক্রিনশট এখানে টেনে আনুন, অথবা নির্বাচন করতে ক্লিক করুন',
      screenshotFormatsHint:
        'WhatsApp, SMS, ইমেইল, ভুয়া চাকরি ও পেমেন্ট-অনুরোধ স্ক্রিনশট সমর্থিত',
      screenshotPreviewAlt: 'আপলোড করা স্ক্রিনশটের প্রিভিউ',
      readyForInspection: 'মাল্টিমোডাল পরীক্ষার জন্য প্রস্তুত',
      replaceImage: 'পরিবর্তন করুন',
      removeImage: 'ছবি সরান',
      situationLabel: 'আপনার বর্তমান পরিস্থিতি (পুনরুদ্ধার প্রেক্ষাপট)',
      languageLabel: 'ব্যাখ্যা ও ইন্টারফেসের ভাষা',
      notesLabel: 'ঐচ্ছিক নোট (যেমন কে যোগাযোগ করেছে বা কী চেয়েছে)',
      notesPlaceholder: 'ঐচ্ছিক: WhatsApp-এ HR পরিচয়ে বার্তা এসেছে...',
      serverOnlyNote:
        'সমস্ত Gemini API কল শুধুমাত্র সুরক্ষিত ব্যাকএন্ড সার্ভারে পরিচালিত হয়।',
      analyzingBtn: 'প্রমাণ বিশ্লেষণ করা হচ্ছে…',
      analyzeBtn: 'CyberRakshak AI দিয়ে পরীক্ষা করুন',
      loadingTitle: 'জমা দেওয়া তথ্য বিশ্লেষণ করা হচ্ছে…',
      loadingDetail:
        'সার্ভারে স্থানীয় নিয়ম ও URL পরীক্ষা, Gemini বিশ্লেষণ এবং আপনার পরিস্থিতি অনুযায়ী করণীয় তৈরি হচ্ছে।',
      reportReadyAnnouncement: (riskLabel, headline) =>
        `নিরাপত্তা প্রতিবেদন প্রস্তুত। ${riskLabel}। ${headline}`,
      previewHeading: 'আপনার প্রতিবেদনে যা থাকবে',
      previewTag: 'প্রমাণ-ভিত্তিক শ্রেণি — কখনোই ভুয়া শতাংশ নয়',
      previewDetectTitle: '১. শনাক্ত করুন (Detect)',
      previewDetectDesc:
        'Gemini AI বিশ্লেষণের সাথে স্থানীয় ডোমেইন ও প্যাটার্ন পরীক্ষা।',
      previewUnderstandTitle: '২. বুঝুন (Understand)',
      previewUnderstandDesc:
        'সন্দেহজনক লক্ষণগুলোকে যাচাইকৃত তথ্য ও অজানা অংশ থেকে আলাদা করে দেখায়।',
      previewProtectTitle: '৩. সুরক্ষিত থাকুন (Protect)',
      previewProtectDesc:
        'অগ্রাধিকারভিত্তিক করণীয় এবং সরকারি ভারতীয় ও আন্তর্জাতিক রিপোর্টিং মাধ্যম।',
      errors: {
        unsupportedFileType:
          'অসমর্থিত ফাইল ধরন। অনুগ্রহ করে PNG, JPEG বা WebP স্ক্রিনশট আপলোড করুন।',
        invalidFileSize:
          'স্ক্রিনশট শূন্য হতে পারবে না এবং 3 MB বা তার কম হতে হবে।',
        unreadableFile: 'স্ক্রিনশট ফাইলটি পড়া যায়নি।',
        missingText: 'পরীক্ষার জন্য অনুগ্রহ করে সন্দেহজনক বার্তাটি পেস্ট করুন।',
        missingUrl: 'পরীক্ষার জন্য অনুগ্রহ করে একটি সন্দেহজনক URL লিখুন।',
        missingScreenshot: 'অনুগ্রহ করে একটি PNG, JPEG বা WebP স্ক্রিনশট আপলোড করুন।',
        missingAnyInput:
          'বিশ্লেষণের জন্য অন্তত একটি ইনপুট (বার্তা, স্ক্রিনশট বা URL) দিন।',
        analysisFailed: 'মাল্টিমোডাল ঝুঁকি বিশ্লেষণ সম্পন্ন করা যায়নি।',
      },
    },
    report: {
      emergencyFinancialTitle:
        'তাৎক্ষণিক আর্থিক পুনরুদ্ধার অগ্রাধিকার (গোল্ডেন আওয়ার)',
      emergencyFinancialBody:
        'নিচে জরুরি পদক্ষেপগুলো অগ্রাধিকার অনুযায়ী দেওয়া হলো: অবিলম্বে ভারতের জাতীয় সাইবার অপরাধ হেল্পলাইন 1930-এ কল করুন, ব্যাংক/পেমেন্ট অ্যাপে জানান এবং cybercrime.gov.in-এ অভিযোগ দায়ের করুন।',
      emergencyCredentialTitle:
        'তাৎক্ষণিক পাসওয়ার্ড ও অ্যাকাউন্ট সুরক্ষা অগ্রাধিকার',
      emergencyCredentialBody:
        'নিচে সুরক্ষা পদক্ষেপগুলো অগ্রাধিকার অনুযায়ী দেওয়া হলো: অফিসিয়াল অ্যাপ থেকে পাসওয়ার্ড ও PIN বদলান, সক্রিয় সেশন লগ-আউট করুন, MFA চালু করুন এবং ব্যাংককে সতর্ক করুন।',
      inputsAnalyzed: 'পরীক্ষিত ইনপুট:',
      sourcePrefix: '• উৎস:',
      evidenceTriage: 'প্রমাণ সারসংক্ষেপ',
      findingSingular: 'টি তথ্য',
      findingPlural: 'টি তথ্য',
      lowRiskDisclaimer:
        'কম ঝুঁকি দেখা মানেই সম্পূর্ণ নিরাপত্তা নয় — অপ্রত্যাশিত অনুরোধ আলাদাভাবে যাচাই করুন।',
      probabilityDisclaimer:
        'প্রমাণ-ভিত্তিক শ্রেণিবিভাগ — এটি প্রতারণার গাণিতিক সম্ভাবনা নয়।',
      uncertaintyHeading: 'অনিশ্চয়তা ও পরস্পরবিরোধী সংকেত',
      understandHeading: 'বুঝুন — সহজ ভাষায় মূল্যায়ন',
      verifiedFactsHeading: 'যাচাইকৃত তথ্য — বস্তুনিষ্ঠ পর্যবেক্ষণ',
      verifiedFactsSubtitle: 'শুধুমাত্র নির্ধারিত মেটাডেটা ও গঠন (অনুমান নয়)',
      detectHeading: 'শনাক্ত করুন — সন্দেহজনক লক্ষণ ও AI পর্যবেক্ষণ',
      detectSubtitle: 'প্রাসঙ্গিক ঝুঁকির ইঙ্গিত — প্রতারণার চূড়ান্ত প্রমাণ নয়',
      deterministicTag: 'নিয়ম-ভিত্তিক',
      aiObservationTag: 'AI পর্যবেক্ষণ',
      urlFindingsHeading:
        'URL গঠন ফলাফল (ক্লিকযোগ্য নয়, অফলাইন বিশ্লেষণ)',
      httpsNote: 'HTTPS (শুধু এনক্রিপশন — বিশ্বস্ততার প্রমাণ নয়)',
      nonHttpsNote: (scheme) =>
        `${scheme ?? 'নন-HTTPS'} (এনক্রিপশনহীন / অনিরাপদ)`,
      inspectedUrlLabel: 'পরীক্ষিত URL (সাধারণ লেখা):',
      registrableDomain: 'নিবন্ধিত ডোমেইন',
      publicSuffix: 'পাবলিক সাফিক্স',
      subdomain: 'সাবডোমেইন',
      noneLabel: 'নেই',
      notAvailable: 'প্রযোজ্য নয়',
      imageFindingsHeading:
        'স্ক্রিনশট ফলাফল (AI দ্বারা সংগৃহীত — নিজে যাচাই করুন)',
      metadataStripped: 'EXIF/মেটাডেটা অপসারিত',
      metadataIntact: 'মেটাডেটা বিদ্যমান',
      imageUnavailableFallback: 'স্ক্রিনশট ভিশন বিশ্লেষণ বর্তমানে উপলব্ধ নয়।',
      visibleSummaryLabel: 'দৃশ্যমান বিষয়বস্তুর সারাংশ (AI দ্বারা)',
      suspiciousRequestsLabel: 'ছবিতে দেখা সন্দেহজনক অনুরোধ',
      paymentDemandsLabel: 'পর্যবেক্ষিত পেমেন্ট / আর্থিক দাবি',
      visibleUrlsLabel: 'ছবিতে দেখা URL (ক্লিকযোগ্য নয়)',
      unreadableDetailsLabel: 'অস্পষ্ট বা অনুপস্থিত স্ক্রিনশট তথ্য',
      protectHeading: 'সুরক্ষিত থাকুন — পরিস্থিতি-ভিত্তিক করণীয়',
      tailoredFor: 'পরিস্থিতি:',
      limitationsHeading: 'বিশ্লেষণের সীমাবদ্ধতা ও স্বচ্ছতা',
      modelLabel: 'মডেল:',
      riskLabels: {
        low: 'কম ঝুঁকি লক্ষিত',
        moderate: 'মাঝারি ঝুঁকির শ্রেণি',
        high: 'উচ্চ ঝুঁকির শ্রেণি',
        critical: 'গুরুতর ঝুঁকির শ্রেণি',
      },
      statusLabels: {
        complete: 'সম্পূর্ণ বিশ্লেষণ',
        partial: 'আংশিক বিশ্লেষণ (ফলব্যাক)',
        failed: 'বিশ্লেষণ অসম্পূর্ণ',
      },
      sourceLabels: {
        gemini_multimodal: 'Gemini মাল্টিমোডাল AI',
        gemini_and_local_rules: 'Gemini AI + স্থানীয় নিয়ম',
        local_rules_fallback: 'স্থানীয় নিয়ম (ফলব্যাক)',
      },
      originLabels: {
        text: 'বার্তা',
        screenshot: 'স্ক্রিনশট (AI-সংগৃহীত)',
        url: 'URL গঠন',
        local_rule: 'স্থানীয় নিয়ম',
      },
      evidenceSeverityLabels: {
        info: 'তথ্য',
        low: 'কম ইঙ্গিত',
        moderate: 'মাঝারি ইঙ্গিত',
        high: 'উচ্চ ইঙ্গিত',
        critical: 'গুরুতর ইঙ্গিত',
      },
      urgencyLabels: {
        low: 'কম জরুরি',
        moderate: 'মাঝারি জরুরি',
        high: 'উচ্চ জরুরি',
        immediate: 'অবিলম্বে ব্যবস্থা নিন',
      },
      scamCategoryLabels: {
        phishing: 'ফিশিং',
        payment_fraud: 'পেমেন্ট প্রতারণা',
        impersonation: 'ভুয়া পরিচয়',
        fake_job: 'ভুয়া চাকরি',
        credential_theft: 'তথ্য চুরি',
        tech_support_scam: 'টেক সাপোর্ট স্ক্যাম',
        malware_lure: 'ম্যালওয়্যার ফাঁদ',
        benign_or_unclear: 'সাধারণ বা অস্পষ্ট',
        other: 'অন্যান্য',
      },
      inputChannelLabels: {
        text: 'বার্তা',
        screenshot: 'স্ক্রিনশট',
        url: 'URL',
      },
    },
    recovery: {
      heading: 'জরুরি পুনরুদ্ধার সহায়ক (স্ক্যান ছাড়াই)',
      subtitle:
        'ইতিমধ্যেই কোনো সন্দেহজনক লিংকে ক্লিক করেছেন, OTP দিয়েছেন বা টাকা পাঠিয়েছেন? তাৎক্ষণিক সুরক্ষা ও সরকারি রিপোর্টিং পদক্ষেপ দেখতে নিচের পরিস্থিতি নির্বাচন করুন।',
      collapse: 'সংকুচিত করুন',
      expand: 'বিস্তারিত দেখুন',
      radiogroupAria:
        'তাৎক্ষণিক পুনরুদ্ধারের ধাপ দেখতে আপনার বর্তমান পরিস্থিতি নির্বাচন করুন',
      selectedBadge: 'নির্বাচিত',
      loadingText: 'জরুরি পুনরুদ্ধার নির্দেশিকা লোড হচ্ছে…',
      actionPlanHeading: 'অগ্রাধিকার কর্মপরিকল্পনা',
      urgencyPrefix: 'জরুরি মাত্রা:',
      offlineTip:
        'ভারতে সক্রিয় আর্থিক সাইবার প্রতারণার ক্ষেত্রে অবিলম্বে 1930-এ কল করুন অথবা cybercrime.gov.in-এ অভিযোগ জানান।',
      defaultFetchError:
        'পুনরুদ্ধার নির্দেশিকা পরিষেবায় সংযোগ করা যায়নি। ব্যাকএন্ড সার্ভার চালু আছে কিনা দেখুন।',
      situationTags: {
        received_only: 'সতর্কতামূলক যাচাই',
        clicked_link: 'উচ্চ অগ্রাধিকার',
        shared_credentials: 'তাৎক্ষণিক নিয়ন্ত্রণ',
        transferred_money: 'গোল্ডেন আওয়ার জরুরি',
      },
      actionPriorities: {
        immediate: 'অবিলম্বে',
        urgent: 'জরুরি',
        recommended: 'প্রস্তাবিত',
        preventive: 'প্রতিরোধমূলক',
      },
      actionCategories: {
        containment: 'নিয়ন্ত্রণ',
        verification: 'যাচাইকরণ',
        financial_recovery: 'আর্থিক পুনরুদ্ধার',
        reporting: 'রিপোর্টিং',
        hardening: 'সুরক্ষা বৃদ্ধি',
      },
      deterministicSource: 'নির্ধারিত নির্দেশিকা',
      aiSupplementSource: 'AI পরামর্শ',
      officialChannelsHeading: 'যাচাইকৃত সরকারি রিপোর্টিং মাধ্যম:',
      helplinePrefix: 'হেল্পলাইন:',
    },
    diagnostics: {
      heading: 'সিস্টেম ও Gemini ডায়াগনস্টিক্স',
      subtitle: 'ডেভেলপার টেলিমেট্রি ও সার্ভার অবস্থা (ঐচ্ছিক)',
      backendConnected: 'ব্যাকএন্ড সংযুক্ত',
      backendUnreachable: 'ব্যাকএন্ড সংযোগহীন',
      checkingBackend: 'ব্যাকএন্ড যাচাই হচ্ছে…',
      showDiagnostics: 'ডায়াগনস্টিক্স দেখুন',
      hideDiagnostics: 'ডায়াগনস্টিক্স লুকান',
      endpointsLabel: 'সার্ভার এন্ডপয়েন্ট:',
      testGemini: 'Gemini সংযোগ পরীক্ষা',
      testingGemini: 'Gemini পরীক্ষা চলছে…',
      recheck: 'পুনরায় পরীক্ষা',
      contactingHealth: 'ব্যাকএন্ড হেলথ এন্ডপয়েন্টে সংযোগ করা হচ্ছে…',
      unreachableTitle: 'ব্যাকএন্ড API বর্তমানে উপলব্ধ নয়।',
      unreachableHint: 'পোর্ট 4000-এ Express সার্ভার চালু করে আবার চেষ্টা করুন।',
      serviceStatusLabel: 'পরিষেবা অবস্থা',
      envVersionLabel: 'পরিবেশ ও সংস্করণ',
      uptimeLabel: 'API আপটাইম',
      serverGeminiKeyLabel: 'সার্ভার Gemini কী',
      configuredServerSide: 'কনফিগার করা (সার্ভার-সাইড)',
      notConfigured: 'কনফিগার করা নেই',
      latencyPrefix: 'লেটেন্সি:',
      verifyErrorFallback: 'Gemini API সংযোগ যাচাই করা যায়নি।',
    },
  },
};
