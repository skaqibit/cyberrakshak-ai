import { z } from 'zod';

/**
 * Supported threat inspection channels in CyberRakshak AI.
 */
export const ThreatInputChannelSchema = z.enum(['text', 'screenshot', 'url']);
export type ThreatInputChannel = z.infer<typeof ThreatInputChannelSchema>;

export const AnalysisModeSchema = z.enum([
  'text',
  'screenshot',
  'url',
  'combined',
]);
export type AnalysisMode = z.infer<typeof AnalysisModeSchema>;

export const ThreatSeveritySchema = z.enum([
  'low',
  'moderate',
  'high',
  'critical',
]);
export type ThreatSeverity = z.infer<typeof ThreatSeveritySchema>;

export const ThreatVerdictSchema = z.enum([
  'likely_safe',
  'suspicious',
  'high_risk',
  'malicious',
]);
export type ThreatVerdict = z.infer<typeof ThreatVerdictSchema>;

export const ThreatConfidenceSchema = z.enum(['low', 'medium', 'high']);
export type ThreatConfidence = z.infer<typeof ThreatConfidenceSchema>;

export const AllowedScreenshotMimeTypeSchema = z.enum([
  'image/png',
  'image/jpeg',
  'image/webp',
]);
export type AllowedScreenshotMimeType = z.infer<
  typeof AllowedScreenshotMimeTypeSchema
>;

/**
 * User's real-world exposure context driving recovery guidance priority.
 */
export const UserExposureSituationSchema = z.enum([
  'received_only',
  'clicked_link',
  'shared_credentials',
  'transferred_money',
]);
export type UserExposureSituation = z.infer<typeof UserExposureSituationSchema>;

export interface UserSituationDescriptor {
  readonly id: UserExposureSituation;
  readonly label: string;
  readonly description: string;
}

export const USER_EXPOSURE_SITUATIONS: readonly UserSituationDescriptor[] = [
  {
    id: 'received_only',
    label: 'Only received suspicious content',
    description:
      'I have not clicked links, replied, shared codes, or transferred money.',
  },
  {
    id: 'clicked_link',
    label: 'Clicked a suspicious link',
    description:
      'I opened a link or attachment, though I did not submit credentials or pay.',
  },
  {
    id: 'shared_credentials',
    label: 'Shared OTP, password or sensitive credentials',
    description:
      'I entered a password, PIN, OTP, card/KYC details, or installed remote-access software.',
  },
  {
    id: 'transferred_money',
    label: 'Already transferred money',
    description:
      'I sent a payment, approved a UPI/bank collect request, or paid a fee.',
  },
] as const;

export const SupportedLanguageSchema = z.enum([
  'en',
  'hi',
  'ta',
  'te',
  'bn',
  'mr',
  'es',
]);
export type SupportedLanguage = z.infer<typeof SupportedLanguageSchema>;

export const UiLanguageSchema = z.enum(['en', 'hi', 'bn']);
export type UiLanguage = z.infer<typeof UiLanguageSchema>;

export interface LanguageDescriptor {
  readonly code: SupportedLanguage;
  readonly label: string;
}

export interface UiLanguageDescriptor {
  readonly code: UiLanguage;
  readonly label: string;
  readonly nativeLabel: string;
}

export const UI_LANGUAGES: readonly UiLanguageDescriptor[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi (हिन्दी)', nativeLabel: 'हिन्दी' },
  { code: 'bn', label: 'Bengali (বাংলা)', nativeLabel: 'বাংলা' },
] as const;

export const SUPPORTED_LANGUAGES: readonly LanguageDescriptor[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'ta', label: 'Tamil (தமிழ்)' },
  { code: 'te', label: 'Telugu (తెలుగు)' },
  { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'mr', label: 'Marathi (मराठी)' },
  { code: 'es', label: 'Spanish (Español)' },
] as const;

export const UserContextSchema = z.object({
  situation: UserExposureSituationSchema.default('received_only'),
  language: SupportedLanguageSchema.default('en'),
  notes: z
    .string()
    .trim()
    .max(1000, 'Optional context notes must be 1,000 characters or fewer.')
    .optional(),
});
export type UserContext = z.infer<typeof UserContextSchema>;

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname.length > 0
    );
  } catch {
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/*  Phase 2 Backward-Compatible Single-Channel Request & Response Schemas     */
/* -------------------------------------------------------------------------- */

export const AnalyzeTextRequestSchema = z.object({
  channel: z.literal('text'),
  content: z
    .string()
    .trim()
    .min(1, 'Please paste the suspicious message text to analyze.')
    .max(8000, 'Message text must be 8,000 characters or fewer.'),
  context: z
    .string()
    .trim()
    .max(1000, 'Optional context must be 1,000 characters or fewer.')
    .optional(),
});

export const AnalyzeUrlRequestSchema = z.object({
  channel: z.literal('url'),
  url: z
    .string()
    .trim()
    .min(1, 'Please enter a URL to inspect.')
    .max(2048, 'URL must be 2,048 characters or fewer.')
    .refine(isSafeHttpUrl, {
      message: 'Please provide a valid http:// or https:// URL.',
    }),
  context: z
    .string()
    .trim()
    .max(1000, 'Optional context must be 1,000 characters or fewer.')
    .optional(),
});

export const AnalyzeScreenshotRequestSchema = z.object({
  channel: z.literal('screenshot'),
  mimeType: AllowedScreenshotMimeTypeSchema,
  imageBase64: z
    .string()
    .trim()
    .min(16, 'Screenshot image data is required.')
    .max(15_000_000, 'Screenshot exceeds the maximum supported upload size.'),
  context: z
    .string()
    .trim()
    .max(1000, 'Optional context must be 1,000 characters or fewer.')
    .optional(),
});

export const ThreatAnalysisRequestSchema = z.discriminatedUnion('channel', [
  AnalyzeTextRequestSchema,
  AnalyzeUrlRequestSchema,
  AnalyzeScreenshotRequestSchema,
]);

export type AnalyzeTextRequest = z.infer<typeof AnalyzeTextRequestSchema>;
export type AnalyzeUrlRequest = z.infer<typeof AnalyzeUrlRequestSchema>;
export type AnalyzeScreenshotRequest = z.infer<
  typeof AnalyzeScreenshotRequestSchema
>;
export type ThreatAnalysisRequest = z.infer<typeof ThreatAnalysisRequestSchema>;

export const ThreatIndicatorCategorySchema = z.enum([
  'social_engineering',
  'url_deception',
  'impersonation',
  'financial_trap',
  'technical_anomaly',
  'benign_signal',
]);

export const ThreatIndicatorSchema = z.object({
  title: z.string().min(1),
  detail: z.string().min(1),
  category: ThreatIndicatorCategorySchema,
});
export type ThreatIndicator = z.infer<typeof ThreatIndicatorSchema>;

export const ProtectiveActionPrioritySchema = z.enum([
  'immediate',
  'recommended',
  'preventive',
]);

export const ProtectiveActionSchema = z.object({
  priority: ProtectiveActionPrioritySchema,
  action: z.string().min(1),
  rationale: z.string().min(1),
});
export type ProtectiveAction = z.infer<typeof ProtectiveActionSchema>;

export const ThreatAssessmentSchema = z.object({
  verdict: ThreatVerdictSchema,
  severity: ThreatSeveritySchema,
  riskScore: z.number().int().min(0).max(100),
  confidence: ThreatConfidenceSchema,
  headline: z.string().min(1),
  summary: z.string().min(1),
  indicators: z.array(ThreatIndicatorSchema).min(1).max(8),
  manipulationTactics: z.array(z.string().min(1)).max(6),
  protectiveActions: z.array(ProtectiveActionSchema).min(1).max(6),
  safetyNote: z.string().min(1),
});

export type ThreatAssessment = z.infer<typeof ThreatAssessmentSchema>;

export const ThreatAnalysisResponseSchema = z.object({
  channel: ThreatInputChannelSchema,
  model: z.string().min(1),
  analyzedAt: z.iso.datetime(),
  assessment: ThreatAssessmentSchema,
  requestId: z.string().optional(),
});

export type ThreatAnalysisResponse = z.infer<
  typeof ThreatAnalysisResponseSchema
>;

/* -------------------------------------------------------------------------- */
/*  Phase 3 Unified Multimodal Request & Evidence Report Schemas              */
/* -------------------------------------------------------------------------- */

export const MultimodalScreenshotInputSchema = z.object({
  mimeType: AllowedScreenshotMimeTypeSchema,
  imageBase64: z
    .string()
    .trim()
    .min(16, 'Screenshot image data is required.')
    .max(15_000_000, 'Screenshot exceeds the maximum supported upload size.'),
  fileName: z.string().trim().max(255).optional(),
});
export type MultimodalScreenshotInput = z.infer<
  typeof MultimodalScreenshotInputSchema
>;

/**
 * Unified Phase 3 multimodal request contract.
 * `url` intentionally permits non-HTTP or malformed strings (unlike AnalyzeUrlRequestSchema)
 * so the backend can statically flag dangerous schemes (e.g., javascript:) or return localized syntax errors.
 */
export const MultimodalAnalysisRequestSchema = z
  .object({
    mode: AnalysisModeSchema.optional(),
    text: z
      .string()
      .trim()
      .max(8000, 'Message text must be 8,000 characters or fewer.')
      .optional(),
    url: z
      .string()
      .trim()
      .max(2048, 'URL must be 2,048 characters or fewer.')
      .optional(),
    screenshot: MultimodalScreenshotInputSchema.optional(),
    userContext: UserContextSchema.default({
      situation: 'received_only',
      language: 'en',
    }),
  })
  .superRefine((data, ctx) => {
    const hasText = Boolean(data.text && data.text.length > 0);
    const hasUrl = Boolean(data.url && data.url.length > 0);
    if (!hasText && !hasUrl && !data.screenshot) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'Provide at least one input (suspicious text, screenshot, or URL) to analyze.',
        path: ['text'],
      });
    }
  });

export type MultimodalAnalysisRequest = z.infer<
  typeof MultimodalAnalysisRequestSchema
>;

export const ScamCategorySchema = z.enum([
  'phishing',
  'payment_fraud',
  'impersonation',
  'fake_job',
  'credential_theft',
  'tech_support_scam',
  'malware_lure',
  'benign_or_unclear',
  'other',
]);
export type ScamCategory = z.infer<typeof ScamCategorySchema>;

export const EvidenceOriginSchema = z.enum([
  'text',
  'screenshot',
  'url',
  'local_rule',
]);
export type EvidenceOrigin = z.infer<typeof EvidenceOriginSchema>;

export const EvidenceSourceTypeSchema = z.enum([
  'deterministic_rule',
  'ai_model_observation',
]);
export type EvidenceSourceType = z.infer<typeof EvidenceSourceTypeSchema>;

export const EvidenceSeveritySchema = z.enum([
  'info',
  'low',
  'moderate',
  'high',
  'critical',
]);
export type EvidenceSeverity = z.infer<typeof EvidenceSeveritySchema>;

export const UnifiedEvidenceItemSchema = z.object({
  id: z.string().min(1),
  origin: EvidenceOriginSchema,
  sourceType: EvidenceSourceTypeSchema,
  aiExtracted: z.boolean(),
  title: z.string().min(1),
  detail: z.string().min(1),
  severity: EvidenceSeveritySchema,
  dedupeKey: z.string().min(1).optional(),
  aiExtractedDisclaimer: z.string().optional(),
});
export type UnifiedEvidenceItem = z.infer<typeof UnifiedEvidenceItemSchema>;

export const UrlIndicatorCodeSchema = z.enum([
  'unsupported_scheme',
  'dangerous_scheme',
  'non_https',
  'ip_address_host',
  'punycode_or_unicode',
  'embedded_credentials',
  'url_shortener',
  'misleading_subdomain',
  'lookalike_domain',
  'unusual_encoding',
  'excessive_complexity',
  'suspicious_redirect_param',
  'invalid_syntax',
  'reserved_example_domain',
]);
export type UrlIndicatorCode = z.infer<typeof UrlIndicatorCodeSchema>;

export const UrlIndicatorFindingSchema = z.object({
  code: UrlIndicatorCodeSchema,
  severity: EvidenceSeveritySchema,
  title: z.string().min(1),
  detail: z.string().min(1),
  matchedBrand: z.string().optional(),
});
export type UrlIndicatorFinding = z.infer<typeof UrlIndicatorFindingSchema>;

export const UrlFindingsSchema = z.object({
  rawUrl: z.string().min(1),
  normalizedUrl: z.string().optional(),
  validSyntax: z.boolean(),
  scheme: z.string().optional(),
  hostname: z.string().optional(),
  registrableDomain: z.string().nullable().optional(),
  publicSuffix: z.string().nullable().optional(),
  subdomain: z.string().nullable().optional(),
  isHttps: z.boolean(),
  isReservedExampleDomain: z.boolean().default(false),
  hasOrdinaryLoginPath: z.boolean().default(false),
  indicators: z.array(UrlIndicatorFindingSchema),
  limitations: z.array(z.string().min(1)),
});
export type UrlFindings = z.infer<typeof UrlFindingsSchema>;

export const ImageFindingsSchema = z.object({
  available: z.boolean(),
  aiExtracted: z.literal(true),
  mimeType: AllowedScreenshotMimeTypeSchema,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  sizeBytes: z.number().int().positive(),
  metadataStripped: z.boolean(),
  visibleContentSummary: z.string().optional(),
  suspiciousRequests: z.array(z.string().min(1)),
  visibleUrls: z.array(z.string().min(1)),
  paymentDemands: z.array(z.string().min(1)),
  unreadableOrMissing: z.array(z.string().min(1)),
  notes: z.string().optional(),
});
export type ImageFindings = z.infer<typeof ImageFindingsSchema>;

export const UrgencyLevelSchema = z.enum([
  'low',
  'moderate',
  'high',
  'immediate',
]);
export type UrgencyLevel = z.infer<typeof UrgencyLevelSchema>;

export const AnalysisStatusSchema = z.enum(['complete', 'partial', 'failed']);
export type AnalysisStatus = z.infer<typeof AnalysisStatusSchema>;

export const AnalysisSourceSchema = z.enum([
  'gemini_multimodal',
  'gemini_and_local_rules',
  'local_rules_fallback',
]);
export type AnalysisSource = z.infer<typeof AnalysisSourceSchema>;

export const RecommendedActionPrioritySchema = z.enum([
  'immediate',
  'urgent',
  'recommended',
  'preventive',
]);
export type RecommendedActionPriority = z.infer<
  typeof RecommendedActionPrioritySchema
>;

export const RecommendedActionCategorySchema = z.enum([
  'containment',
  'verification',
  'financial_recovery',
  'reporting',
  'hardening',
]);
export type RecommendedActionCategory = z.infer<
  typeof RecommendedActionCategorySchema
>;

export const OfficialReportingResourceSchema = z.object({
  label: z.string().min(1),
  url: z.string().url(),
  region: z.string().min(1),
  helpline: z.string().min(1).optional(),
  note: z.string().min(1),
});
export type OfficialReportingResource = z.infer<
  typeof OfficialReportingResourceSchema
>;

export const ActionSourceSchema = z.enum([
  'deterministic_recovery_engine',
  'ai_supplement',
]);
export type ActionSource = z.infer<typeof ActionSourceSchema>;

export const RecommendedActionSchema = z.object({
  priority: RecommendedActionPrioritySchema,
  category: RecommendedActionCategorySchema,
  source: ActionSourceSchema.default('deterministic_recovery_engine'),
  action: z.string().min(1),
  rationale: z.string().min(1),
  officialResources: z.array(OfficialReportingResourceSchema).optional(),
});
export type RecommendedAction = z.infer<typeof RecommendedActionSchema>;

export const VerifiedFactSourceSchema = z.enum([
  'url_parser',
  'image_inspector',
  'local_rule_engine',
  'user_context',
]);
export type VerifiedFactSource = z.infer<typeof VerifiedFactSourceSchema>;

export const VerifiedFactSchema = z.object({
  id: z.string().min(1),
  source: VerifiedFactSourceSchema,
  statement: z.string().min(1),
});
export type VerifiedFact = z.infer<typeof VerifiedFactSchema>;

/**
 * Unified Phase 3 threat assessment payload returned by POST /api/analyze/multimodal.
 * Compatibility-sensitive fields:
 * - `suspiciousIndicators` is preserved alongside structured `evidence` items for API consumers.
 * - `verifiedFacts` defaults to `[]` for backward-compatible parsing of older test fixtures.
 * - `requestId` is an optional correlation identifier propagated from X-Request-Id.
 */
export const UnifiedThreatReportSchema = z.object({
  analysisId: z.string().min(1),
  analyzedAt: z.iso.datetime(),
  model: z.string().min(1),
  analysisStatus: AnalysisStatusSchema,
  analysisSource: AnalysisSourceSchema,
  riskLevel: ThreatSeveritySchema,
  scamCategory: ScamCategorySchema,
  headline: z.string().min(1),
  summary: z.string().min(1),
  inputTypes: z.array(ThreatInputChannelSchema).min(1),
  verifiedFacts: z.array(VerifiedFactSchema).default([]),
  suspiciousIndicators: z.array(z.string().min(1)),
  evidence: z.array(UnifiedEvidenceItemSchema).min(1),
  urlFindings: UrlFindingsSchema.optional(),
  imageFindings: ImageFindingsSchema.optional(),
  recommendedActions: z.array(RecommendedActionSchema).min(1),
  urgency: UrgencyLevelSchema,
  uncertaintyNotes: z.array(z.string().min(1)),
  limitations: z.array(z.string().min(1)).min(1),
  userContext: UserContextSchema,
  requestId: z.string().optional(),
});
export type UnifiedThreatReport = z.infer<typeof UnifiedThreatReportSchema>;

export const RecoveryGuidanceRequestSchema = z.object({
  situation: UserExposureSituationSchema,
  language: SupportedLanguageSchema.default('en'),
});
export type RecoveryGuidanceRequest = z.infer<
  typeof RecoveryGuidanceRequestSchema
>;

export const RecoveryGuidanceResponseSchema = z.object({
  situation: UserExposureSituationSchema,
  urgency: UrgencyLevelSchema,
  recommendedActions: z.array(RecommendedActionSchema).min(1),
  disclaimer: z.string().min(1),
});
export type RecoveryGuidanceResponse = z.infer<
  typeof RecoveryGuidanceResponseSchema
>;

export const GeminiVerificationResponseSchema = z.object({
  configured: z.boolean(),
  connected: z.boolean(),
  model: z.string().min(1),
  checkedAt: z.iso.datetime(),
  latencyMs: z.number().nonnegative().optional(),
  message: z.string().min(1),
});

export type GeminiVerificationResponse = z.infer<
  typeof GeminiVerificationResponseSchema
>;

export interface ThreatChannelDescriptor {
  readonly id: AnalysisMode;
  readonly label: string;
  readonly shortLabel: string;
  readonly summary: string;
}

export const THREAT_CHANNELS: readonly ThreatChannelDescriptor[] = [
  {
    id: 'combined',
    label: 'Combined Multimodal Analysis',
    shortLabel: 'Combined (All)',
    summary:
      'Analyze suspicious text, screenshot, and URL together in a single unified evidence assessment.',
  },
  {
    id: 'text',
    label: 'Suspicious Message Analysis',
    shortLabel: 'Message / SMS',
    summary:
      'Inspect SMS, WhatsApp, or email text for phishing lures, urgency traps, and impersonation cues.',
  },
  {
    id: 'screenshot',
    label: 'Screenshot Inspection',
    shortLabel: 'Screenshot',
    summary:
      'Analyze suspicious WhatsApp, SMS, email, job, or payment screenshots via Gemini multimodal vision.',
  },
  {
    id: 'url',
    label: 'URL & Link Triage',
    shortLabel: 'URL / Link',
    summary:
      'Inspect links statically without visiting them for lookalike domains, punycode, and URL deception cues.',
  },
] as const;
