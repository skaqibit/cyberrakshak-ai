import {
  ApiErrorResponseSchema,
  GeminiVerificationResponseSchema,
  RecoveryGuidanceResponseSchema,
  ThreatAnalysisResponseSchema,
  UnifiedThreatReportSchema,
  type GeminiVerificationResponse,
  type MultimodalAnalysisRequest,
  type RecoveryGuidanceResponse,
  type SupportedLanguage,
  type ThreatAnalysisRequest,
  type ThreatAnalysisResponse,
  type UnifiedThreatReport,
  type UserExposureSituation,
} from '@cyberrakshak/shared';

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

export async function verifyGeminiConnection(): Promise<GeminiVerificationResponse> {
  const response = await fetch(buildApiUrl('/api/analyze/verify'), {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, 'Gemini verification failed')
    );
  }

  const rawJson: unknown = await response.json();
  const parsed = GeminiVerificationResponseSchema.safeParse(rawJson);
  if (!parsed.success) {
    throw new Error('Unexpected Gemini verification response format.');
  }
  return parsed.data;
}

export async function submitThreatAnalysis(
  payload: ThreatAnalysisRequest
): Promise<ThreatAnalysisResponse> {
  const response = await fetch(buildApiUrl('/api/analyze'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, 'Threat analysis request failed')
    );
  }

  const rawJson: unknown = await response.json();
  const parsed = ThreatAnalysisResponseSchema.safeParse(rawJson);
  if (!parsed.success) {
    throw new Error('Unexpected threat assessment response format.');
  }
  return parsed.data;
}

export async function submitMultimodalAnalysis(
  payload: MultimodalAnalysisRequest
): Promise<UnifiedThreatReport> {
  const response = await fetch(buildApiUrl('/api/analyze/multimodal'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, 'Multimodal threat analysis failed')
    );
  }

  const rawJson: unknown = await response.json();
  const parsed = UnifiedThreatReportSchema.safeParse(rawJson);
  if (!parsed.success) {
    throw new Error('Unexpected unified threat report response format.');
  }
  return parsed.data;
}

export async function fetchRecoveryGuidance(
  situation: UserExposureSituation,
  language: SupportedLanguage = 'en'
): Promise<RecoveryGuidanceResponse> {
  const response = await fetch(buildApiUrl('/api/analyze/recovery'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ situation, language }),
  });

  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, 'Unable to load recovery guidance')
    );
  }

  const rawJson: unknown = await response.json();
  const parsed = RecoveryGuidanceResponseSchema.safeParse(rawJson);
  if (!parsed.success) {
    throw new Error('Unexpected recovery guidance response format.');
  }
  return parsed.data;
}
