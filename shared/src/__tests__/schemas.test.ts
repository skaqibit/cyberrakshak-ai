import { describe, expect, it } from 'vitest';
import {
  ApiErrorResponseSchema,
  GeminiVerificationResponseSchema,
  HealthCheckResponseSchema,
  MultimodalAnalysisRequestSchema,
  RecoveryGuidanceRequestSchema,
  THREAT_CHANNELS,
  ThreatInputChannelSchema,
  UI_LANGUAGES,
  UnifiedThreatReportSchema,
  getLocalizedThreatChannels,
  getLocalizedUserSituations,
  resolveUiLanguage,
} from '../index.js';

describe('@cyberrakshak/shared schemas', () => {
  it('validates a compliant health check payload', () => {
    const parsed = HealthCheckResponseSchema.safeParse({
      status: 'ok',
      service: 'cyberrakshak-api',
      version: '0.1.0',
      environment: 'test',
      timestamp: new Date().toISOString(),
      uptimeSeconds: 1.25,
      checks: {
        api: 'up',
        geminiConfigured: false,
      },
    });

    expect(parsed.success).toBe(true);
  });

  it('rejects malformed health check payloads', () => {
    const parsed = HealthCheckResponseSchema.safeParse({
      status: 'unknown',
      service: 'other',
    });

    expect(parsed.success).toBe(false);
  });

  it('validates standardized API error payloads', () => {
    const parsed = ApiErrorResponseSchema.safeParse({
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
        statusCode: 404,
      },
    });

    expect(parsed.success).toBe(true);
  });

  it('exposes multimodal and single-channel modes', () => {
    expect(THREAT_CHANNELS).toHaveLength(4);
    expect(ThreatInputChannelSchema.safeParse('text').success).toBe(true);
    expect(ThreatInputChannelSchema.safeParse('screenshot').success).toBe(true);
    expect(ThreatInputChannelSchema.safeParse('url').success).toBe(true);
  });

  it('validates MultimodalAnalysisRequestSchema and rejects completely empty submissions', () => {
    expect(
      MultimodalAnalysisRequestSchema.safeParse({
        mode: 'combined',
        userContext: { situation: 'received_only', language: 'en' },
      }).success
    ).toBe(false);

    expect(
      MultimodalAnalysisRequestSchema.safeParse({
        mode: 'combined',
        text: 'Urgent KYC update required',
        url: 'https://example.invalid/login',
        screenshot: {
          mimeType: 'image/png',
          imageBase64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJ',
        },
        userContext: { situation: 'clicked_link', language: 'hi' },
      }).success
    ).toBe(true);
  });

  it('validates UnifiedThreatReportSchema and GeminiVerificationResponseSchema', () => {
    expect(
      UnifiedThreatReportSchema.safeParse({
        analysisId: 'test-id-1',
        analyzedAt: new Date().toISOString(),
        model: 'gemini-3.5-flash-lite',
        analysisStatus: 'complete',
        analysisSource: 'gemini_and_local_rules',
        riskLevel: 'high',
        scamCategory: 'phishing',
        headline: 'Suspicious banking KYC alert detected.',
        summary: 'Message uses urgency and a non-official domain.',
        inputTypes: ['text', 'url'],
        suspiciousIndicators: ['Urgency pressure'],
        evidence: [
          {
            id: 'ev-1',
            origin: 'local_rule',
            sourceType: 'deterministic_rule',
            aiExtracted: false,
            title: 'Urgency pressure',
            detail: 'Pressures action within 2 hours.',
            severity: 'high',
          },
        ],
        recommendedActions: [
          {
            priority: 'immediate',
            category: 'containment',
            action: 'Do not click the link.',
            rationale: 'Protects credentials from theft.',
          },
        ],
        urgency: 'high',
        uncertaintyNotes: [],
        limitations: ['Offline URL structure analysis only.'],
        userContext: { situation: 'received_only', language: 'en' },
      }).success
    ).toBe(true);

    expect(
      GeminiVerificationResponseSchema.safeParse({
        configured: true,
        connected: true,
        model: 'gemini-3.5-flash-lite',
        checkedAt: new Date().toISOString(),
        latencyMs: 120,
        message: 'Connected to Gemini (gemini-3.5-flash-lite).',
      }).success
    ).toBe(true);
  });

  it('exposes English, Hindi, and Bengali UI languages and localized channel/situation descriptors', () => {
    expect(UI_LANGUAGES.map((l) => l.code)).toEqual(['en', 'hi', 'bn']);
    expect(resolveUiLanguage('hi')).toBe('hi');
    expect(resolveUiLanguage('bn')).toBe('bn');
    expect(resolveUiLanguage('ta')).toBe('en');

    const hiSituations = getLocalizedUserSituations('hi');
    const bnSituations = getLocalizedUserSituations('bn');
    expect(hiSituations).toHaveLength(4);
    expect(bnSituations).toHaveLength(4);
    expect(hiSituations[3]?.label).toMatch(/पैसे/);
    expect(bnSituations[3]?.label).toMatch(/টাকা/);

    const hiChannels = getLocalizedThreatChannels('hi');
    const bnChannels = getLocalizedThreatChannels('bn');
    expect(hiChannels).toHaveLength(4);
    expect(bnChannels).toHaveLength(4);
    expect(hiChannels[0]?.shortLabel).toMatch(/संयुक्त/);
    expect(bnChannels[0]?.shortLabel).toMatch(/সম্মিলিত/);

    const defaultRecoveryReq = RecoveryGuidanceRequestSchema.parse({
      situation: 'clicked_link',
    });
    expect(defaultRecoveryReq.language).toBe('en');

    const bnRecoveryReq = RecoveryGuidanceRequestSchema.parse({
      situation: 'transferred_money',
      language: 'bn',
    });
    expect(bnRecoveryReq.language).toBe('bn');
  });
});
