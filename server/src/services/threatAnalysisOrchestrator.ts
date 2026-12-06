import crypto from 'node:crypto';
import {
  UnifiedThreatReportSchema,
  type AnalysisSource,
  type AnalysisStatus,
  type EvidenceSeverity,
  type ImageFindings,
  type MultimodalAnalysisRequest,
  type ScamCategory,
  type ThreatInputChannel,
  type ThreatSeverity,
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

const AI_SCREENSHOT_DISCLAIMER =
  'AI-extracted from the uploaded screenshot; verify visible text, amounts, and URLs carefully as OCR/interpretation can be imperfect.';

const SEVERITY_RANK: Record<ThreatSeverity, number> = {
  low: 1,
  moderate: 2,
  high: 3,
  critical: 4,
};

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
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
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

/**
 * Unified Evidence Engine orchestrating:
 * 1. Secure image validation & metadata stripping
 * 2. Offline SSRF-safe URL structure analysis
 * 3. Deterministic local text rule analysis
 * 4. Server-side Gemini multimodal intelligence (with graceful partial fallback)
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
  const localText = cleanText ? analyzeTextLocally(cleanText) : undefined;

  // 3. Offline URL structure intelligence (never visits or fetches the URL)
  const targetUrl = cleanUrl ?? localText?.extractedUrls[0];
  const urlFindings = targetUrl ? analyzeUrlStructure(targetUrl) : undefined;

  if (
    cleanUrl &&
    urlFindings &&
    !urlFindings.validSyntax &&
    !cleanText &&
    !request.screenshot
  ) {
    throw new AppError({
      statusCode: 400,
      code: 'INVALID_URL_SYNTAX',
      message:
        'The submitted URL has invalid syntax. Provide a full URL such as https://example.com.',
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
      geminiFailureReason = mapped.message;

      // Screenshot-only with failed Gemini has zero offline visual evidence -> fail honestly rather than fabricating findings.
      if (sanitizedImage && !cleanText && !cleanUrl) {
        throw mapped;
      }
    }
  } else {
    geminiFailureReason =
      'Gemini API is not configured on the server; running local deterministic analysis.';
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
    if (seenNormalizedTitles.has(titleKey)) {
      return;
    }

    if (item.dedupeKey) {
      seenDedupeKeys.add(item.dedupeKey);
    }
    seenNormalizedTitles.add(titleKey);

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
          ? { aiExtractedDisclaimer: AI_SCREENSHOT_DISCLAIMER }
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
        title: 'No obvious structural URL deception flags detected',
        detail: urlFindings.registrableDomain
          ? `Offline syntax analysis parsed registrable domain "${urlFindings.registrableDomain}" over ${urlFindings.scheme ?? 'web'} without detecting lookalike patterns, IP hosts, punycode, or embedded credentials.`
          : 'Offline syntax analysis found no structural deception flags.',
        severity: 'info',
        dedupeKey: 'url:clean_structure',
      });
    } else if (localText) {
      pushEvidence({
        origin: 'local_rule',
        sourceType: 'deterministic_rule',
        aiExtracted: false,
        title: 'No deterministic high-risk keyword patterns matched',
        detail:
          'Local rule checks did not detect explicit OTP harvesting, payment-bait keywords, or urgency threats in the submitted text.',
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

  const uncertaintyNotes: string[] = [...(aiResult?.uncertaintyNotes ?? [])];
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
      `Conflict detected: Gemini rated risk as "${aiResult.riskLevel}", while deterministic rules/URL checks flagged "${deterministicFloor}" indicators. CyberRakshak elevated the overall risk category to "${deterministicFloor}" for safety.`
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
        ? 'URL uses a reserved documentation/example domain with no structural deception indicators; CyberRakshak kept risk in the low category rather than flagging a reserved example path as active phishing.'
        : 'Ordinary login paths (such as /login or /signin) over HTTPS are common on legitimate sites and are not treated alone as proof of phishing without corroborating evidence.'
    );
    riskLevel = 'low';
    scamCategory = 'benign_or_unclear';
  }

  if (localText?.promptInjectionDetected) {
    uncertaintyNotes.push(
      'Prompt-injection phrasing was detected inside the submitted text and ignored as instructions.'
    );
  }

  if (
    aiResult?.imageExtraction?.unreadableOrMissing &&
    aiResult.imageExtraction.unreadableOrMissing.length > 0
  ) {
    uncertaintyNotes.push(
      `Some screenshot details could not be read reliably: ${aiResult.imageExtraction.unreadableOrMissing.join('; ')}`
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
        unreadableOrMissing: [
          'Screenshot intelligence is unavailable because the AI vision service could not be reached.',
        ],
        notes:
          'Uploaded screenshot passed security validation and metadata stripping, but AI visual extraction did not run; no screenshot observations were fabricated.',
      };
      uncertaintyNotes.push(
        'Screenshot analysis could not be completed because Gemini was unavailable. Findings reflect only text/URL inputs.'
      );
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
  const limitations: string[] = [
    'Risk categories reflect qualitative AI and deterministic evidence triage — not a scientifically calibrated probability of fraud.',
  ];
  if (urlFindings) {
    limitations.push(...urlFindings.limitations);
  }
  if (sanitizedImage) {
    limitations.push(
      'Screenshot findings are AI-extracted and may miss small, cropped, or low-contrast details; always double-check phone numbers, amounts, and domains directly.'
    );
  }
  if (isPartial && geminiFailureReason) {
    limitations.push(
      `Partial analysis fallback active (${geminiFailureReason}) — results rely on deterministic local rules and offline URL structure inspection.`
    );
  }

  // 10. Context-aware recovery guidance prioritizing user exposure
  const recovery = buildContextAwareRecoveryGuidance({
    situation: request.userContext.situation,
    riskLevel,
    hasUrl: Boolean(urlFindings || (imageFindings?.visibleUrls.length ?? 0) > 0),
    ...(aiResult?.suggestedActions
      ? { aiSuggestedActions: aiResult.suggestedActions }
      : {}),
  });

  // 11. Build verified objective facts cleanly distinct from suspicious indicators
  const verifiedFacts: VerifiedFact[] = [
    {
      id: 'fact-inputs',
      source: 'user_context',
      statement: `Submitted inputs: ${inputTypes.join(', ')}.`,
    },
    {
      id: 'fact-situation',
      source: 'user_context',
      statement: `Reported exposure situation: ${request.userContext.situation.replace(/_/g, ' ')}.`,
    },
  ];

  if (urlFindings) {
    if (urlFindings.validSyntax && urlFindings.hostname) {
      verifiedFacts.push({
        id: 'fact-url-domain',
        source: 'url_parser',
        statement: `Parsed URL host "${urlFindings.hostname}" (${urlFindings.scheme ?? 'unknown'}) with Public Suffix registrable domain "${urlFindings.registrableDomain ?? 'none'}".`,
      });
      if (urlFindings.isReservedExampleDomain) {
        verifiedFacts.push({
          id: 'fact-url-reserved',
          source: 'url_parser',
          statement:
            'Hostname belongs to a reserved RFC 2606 / RFC 6761 example, test, or documentation namespace (not a live public website).',
        });
      }
      if (urlFindings.hasOrdinaryLoginPath) {
        verifiedFacts.push({
          id: 'fact-url-login-path',
          source: 'url_parser',
          statement:
            'URL contains an ordinary login/authentication path, which is common on legitimate websites and does not prove phishing on its own.',
        });
      }
    } else {
      verifiedFacts.push({
        id: 'fact-url-syntax',
        source: 'url_parser',
        statement: `Submitted URL "${urlFindings.rawUrl}" did not parse as a standard web URL.`,
      });
    }
  }

  if (sanitizedImage) {
    verifiedFacts.push({
      id: 'fact-image-decoded',
      source: 'image_inspector',
      statement: `Validated ${sanitizedImage.mimeType} screenshot (${sanitizedImage.width}×${sanitizedImage.height} px, ${Math.max(1, Math.round(sanitizedImage.sizeBytes / 1024))} KB) in memory with EXIF/metadata stripped.`,
    });
  }

  if (localText) {
    verifiedFacts.push({
      id: 'fact-local-rules',
      source: 'local_rule_engine',
      statement:
        localText.findings.length > 0
          ? `Deterministic text rules matched ${localText.findings.length} contextual pattern(s).`
          : 'Deterministic text rules matched 0 high-risk keyword patterns.',
    });
  }

  // 12. Headline & summary
  const headline =
    aiResult?.headline ??
    (riskLevel === 'low'
      ? 'Offline checks found no obvious scam indicators, though caution is still advised.'
      : `Offline rules detected ${riskLevel}-risk indicators in the submitted content.`);

  const summary =
    aiResult?.summary ??
    `Gemini AI analysis was unavailable (${geminiFailureReason ?? 'offline fallback'}), so CyberRakshak AI ran deterministic local rule and URL structure checks. Review the observed evidence indicators and context-aware recovery steps below.`;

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
