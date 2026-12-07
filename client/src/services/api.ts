import type { z } from 'zod';
import {
  ApiErrorResponseSchema,
  GeminiVerificationResponseSchema,
  HealthCheckResponseSchema,
  RecoveryGuidanceResponseSchema,
  ThreatAnalysisResponseSchema,
  UnifiedThreatReportSchema,
  type GeminiVerificationResponse,
  type HealthCheckResponse,
  type MultimodalAnalysisRequest,
  type RecoveryGuidanceResponse,
  type SupportedLanguage,
  type ThreatAnalysisRequest,
  type ThreatAnalysisResponse,
  type UnifiedThreatReport,
  type UserExposureSituation,
} from '@cyberrakshak/shared';

/**
 * Resolves a relative API path against the optional `VITE_API_BASE_URL`
 * environment variable for split frontend/backend deployments.
 */
export function buildApiUrl(path: string): string {
  const configuredBase = import.meta.env.VITE_API_BASE_URL?.trim();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (configuredBase) {
    return `${configuredBase.replace(/\/+$/, '')}${normalizedPath}`;
  }
  return normalizedPath;
}

async function extractErrorMessage(
  response: Response,
  fallback: string
): Promise<string> {
  try {
    const raw: unknown = await response.json();
    const parsed = ApiErrorResponseSchema.safeParse(raw);
    if (parsed.success) {
      return parsed.data.error.message;
    }
  } catch {
    // Ignore non-JSON error bodies and fall back to status text.
  }
  return `${fallback} (HTTP ${response.status})`;
}

async function requestJson<T>(options: {
  path: string;
  method: 'GET' | 'POST';
  body?: unknown;
  signal?: AbortSignal;
  schema: z.ZodType<T>;
  errorFallback: string;
  schemaErrorMessage: string;
}): Promise<T> {
  const { path, method, body, signal, schema, errorFallback, schemaErrorMessage } =
    options;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(buildApiUrl(path), {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    ...(signal ? { signal } : {}),
  });

  if (!response.ok) {
    throw new Error(await extractErrorMessage(response, errorFallback));
  }

  const rawJson: unknown = await response.json();
  const parsed = schema.safeParse(rawJson);
  if (!parsed.success) {
    throw new Error(schemaErrorMessage);
  }
  return parsed.data;
}

/**
 * Fetches backend liveness and Gemini configuration readiness from `GET /api/health`.
 */
export function fetchHealthStatus(
  signal?: AbortSignal
): Promise<HealthCheckResponse> {
  return requestJson({
    path: '/api/health',
    method: 'GET',
    ...(signal ? { signal } : {}),
    schema: HealthCheckResponseSchema,
    errorFallback: 'API health check failed',
    schemaErrorMessage: 'Unexpected health-check response schema.',
  });
}

/**
 * Verifies live server-side Gemini connectivity via `GET /api/analyze/verify`.
 */
export function verifyGeminiConnection(
  signal?: AbortSignal
): Promise<GeminiVerificationResponse> {
  return requestJson({
    path: '/api/analyze/verify',
    method: 'GET',
    ...(signal ? { signal } : {}),
    schema: GeminiVerificationResponseSchema,
    errorFallback: 'Gemini verification failed',
    schemaErrorMessage: 'Unexpected Gemini verification response format.',
  });
}

/**
 * Submits a backward-compatible single-channel threat analysis request to `POST /api/analyze`.
 */
export function submitThreatAnalysis(
  payload: ThreatAnalysisRequest,
  signal?: AbortSignal
): Promise<ThreatAnalysisResponse> {
  return requestJson({
    path: '/api/analyze',
    method: 'POST',
    body: payload,
    ...(signal ? { signal } : {}),
    schema: ThreatAnalysisResponseSchema,
    errorFallback: 'Threat analysis request failed',
    schemaErrorMessage: 'Unexpected threat assessment response format.',
  });
}

/**
 * Submits text, URL, and/or screenshot inputs to `POST /api/analyze/multimodal`.
 */
export function submitMultimodalAnalysis(
  payload: MultimodalAnalysisRequest,
  signal?: AbortSignal
): Promise<UnifiedThreatReport> {
  return requestJson({
    path: '/api/analyze/multimodal',
    method: 'POST',
    body: payload,
    ...(signal ? { signal } : {}),
    schema: UnifiedThreatReportSchema,
    errorFallback: 'Multimodal threat analysis failed',
    schemaErrorMessage: 'Unexpected unified threat report response format.',
  });
}

/**
 * Requests deterministic exposure-aware recovery actions from `POST /api/analyze/recovery`.
 */
export function fetchRecoveryGuidance(
  situation: UserExposureSituation,
  language: SupportedLanguage = 'en',
  signal?: AbortSignal
): Promise<RecoveryGuidanceResponse> {
  return requestJson({
    path: '/api/analyze/recovery',
    method: 'POST',
    body: { situation, language },
    ...(signal ? { signal } : {}),
    schema: RecoveryGuidanceResponseSchema,
    errorFallback: 'Unable to load recovery guidance',
    schemaErrorMessage: 'Unexpected recovery guidance response format.',
  });
}
