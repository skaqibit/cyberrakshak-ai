import type {
  AnalysisSource,
  AnalysisStatus,
  EvidenceOrigin,
  EvidenceSeverity,
  RecommendedActionCategory,
  RecommendedActionPriority,
  ScamCategory,
  ThreatSeverity,
  UrgencyLevel,
  UserExposureSituation,
} from '@cyberrakshak/shared';

/**
 * Strongly typed dictionary contract implemented by every localized UI bundle
 * (English, Hindi, and Bengali) so missing keys fail at compile time.
 */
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
