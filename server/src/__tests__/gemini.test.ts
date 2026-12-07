import { ApiError } from '@google/genai';
import { describe, expect, it, vi } from 'vitest';
import { loadEnv } from '../config/env.js';
import {
  analyzeMultimodalWithGemini,
  analyzeThreatWithGemini,
  localizeGeminiFailureMessage,
  mapGeminiError,
  verifyGeminiConnection,
  type GeminiClientLike,
} from '../services/gemini.js';

function createMockGeminiClient(
  generateContentImpl: GeminiClientLike['models']['generateContent']
): GeminiClientLike {
  return {
    models: {
      generateContent: generateContentImpl,
    } as GeminiClientLike['models'],
  };
}

describe('gemini service unit tests (mocked client, no live API calls)', () => {
  it('maps Gemini upstream, timeout, auth, rate-limit, and model errors cleanly', () => {
    const timeoutErr = Object.assign(new Error('Request timed out'), {
      name: 'TimeoutError',
    });
    expect(mapGeminiError(timeoutErr)).toMatchObject({
      statusCode: 504,
      code: 'GEMINI_TIMEOUT',
    });

    expect(
      mapGeminiError(new ApiError({ message: 'Forbidden', status: 403 }))
    ).toMatchObject({
      statusCode: 502,
      code: 'GEMINI_AUTH_ERROR',
    });

    expect(
      mapGeminiError(new ApiError({ message: 'Too many requests', status: 429 }))
    ).toMatchObject({
      statusCode: 429,
      code: 'GEMINI_RATE_LIMITED',
    });

    expect(
      mapGeminiError(new ApiError({ message: 'Not found', status: 404 }))
    ).toMatchObject({
      statusCode: 502,
      code: 'GEMINI_MODEL_NOT_FOUND',
    });

    expect(
      mapGeminiError(new ApiError({ message: 'Bad request', status: 400 }))
    ).toMatchObject({
      statusCode: 400,
      code: 'GEMINI_BAD_REQUEST',
    });

    expect(
      mapGeminiError(new ApiError({ message: 'Unavailable', status: 503 }))
    ).toMatchObject({
      statusCode: 503,
      code: 'GEMINI_HIGH_DEMAND',
    });

    expect(mapGeminiError(new Error('Network down'))).toMatchObject({
      statusCode: 502,
      code: 'GEMINI_UNAVAILABLE',
    });
  });

  it('localizes Gemini failure messages for Hindi and Bengali and falls back to English', () => {
    expect(
      localizeGeminiFailureMessage('GEMINI_TIMEOUT', 'Fallback EN', 'hi')
    ).toMatch(/[\u0900-\u097F]/);
    expect(
      localizeGeminiFailureMessage('GEMINI_RATE_LIMITED', 'Fallback EN', 'bn')
    ).toMatch(/[\u0980-\u09FF]/);
    expect(
      localizeGeminiFailureMessage('GEMINI_TIMEOUT', 'Fallback EN', 'ta')
    ).toBe('Fallback EN');
  });

  it('handles empty or timed-out responses in verifyGeminiConnection', async () => {
    const env = loadEnv({
      NODE_ENV: 'test',
      GEMINI_API_KEY: 'unit-test-placeholder-token',
    });

    const emptyRes = await verifyGeminiConnection(
      env,
      createMockGeminiClient(vi.fn().mockResolvedValue({ text: '   ' }))
    );
    expect(emptyRes.configured).toBe(true);
    expect(emptyRes.connected).toBe(false);
    expect(emptyRes.message).toMatch(/empty/i);

    const timeoutErr = Object.assign(new Error('Aborted'), {
      name: 'AbortError',
    });
    const failedRes = await verifyGeminiConnection(
      env,
      createMockGeminiClient(vi.fn().mockRejectedValue(timeoutErr))
    );
    expect(failedRes.configured).toBe(true);
    expect(failedRes.connected).toBe(false);
    expect(failedRes.message).toMatch(/timed out/i);
  });

  it('parses markdown-fenced JSON and rejects empty or schema-mismatched Gemini responses', async () => {
    const env = loadEnv({
      NODE_ENV: 'test',
      GEMINI_API_KEY: 'unit-test-placeholder-token',
    });

    const validLegacy = {
      verdict: 'suspicious',
      severity: 'moderate',
      riskScore: 55,
      confidence: 'medium',
      headline: 'Suspicious verification link.',
      summary: 'Contains unverified urgency wording.',
      indicators: [
        {
          title: 'Urgency',
          detail: 'Demands immediate click.',
          category: 'social_engineering',
        },
      ],
      manipulationTactics: ['Urgency'],
      protectiveActions: [
        {
          priority: 'recommended',
          action: 'Verify independently.',
          rationale: 'Avoids phishing risk.',
        },
      ],
      safetyNote: 'Stay cautious.',
    };

    const fencedResult = await analyzeThreatWithGemini(
      { channel: 'text', content: 'Test urgent message' },
      env,
      createMockGeminiClient(
        vi
          .fn()
          .mockResolvedValue({
            text: `\`\`\`json\n${JSON.stringify(validLegacy)}\n\`\`\``,
          })
      )
    );
    expect(fencedResult.verdict).toBe('suspicious');

    await expect(
      analyzeThreatWithGemini(
        { channel: 'text', content: 'Test urgent message' },
        env,
        createMockGeminiClient(vi.fn().mockResolvedValue({ text: '' }))
      )
    ).rejects.toMatchObject({ code: 'AI_EMPTY_RESPONSE', statusCode: 502 });

    await expect(
      analyzeThreatWithGemini(
        { channel: 'text', content: 'Test urgent message' },
        env,
        createMockGeminiClient(
          vi.fn().mockResolvedValue({ text: JSON.stringify({ invalid: true }) })
        )
      )
    ).rejects.toMatchObject({ code: 'AI_SCHEMA_MISMATCH', statusCode: 502 });
  });

  it('enforces bounded concurrency and rejects schema mismatches in analyzeMultimodalWithGemini', async () => {
    const env = loadEnv({
      NODE_ENV: 'test',
      GEMINI_API_KEY: 'unit-test-placeholder-token',
      ANALYSIS_MAX_CONCURRENCY: '1',
    });

    let activeCalls = 0;
    let maxObservedConcurrency = 0;

    const validMultimodal = JSON.stringify({
      riskLevel: 'low',
      scamCategory: 'benign_or_unclear',
      headline: 'Routine note.',
      summary: 'No indicators seen.',
      observations: [
        {
          origin: 'text',
          title: 'Routine message',
          detail: 'Plain reminder.',
          severity: 'info',
          signalKey: 'benign_signal',
        },
      ],
      uncertaintyNotes: [],
      suggestedActions: [],
    });

    const slowClient = createMockGeminiClient(
      vi.fn().mockImplementation(async () => {
        activeCalls += 1;
        maxObservedConcurrency = Math.max(maxObservedConcurrency, activeCalls);
        await new Promise((resolve) => setTimeout(resolve, 25));
        activeCalls -= 1;
        return { text: validMultimodal };
      })
    );

    const [first, second] = await Promise.all([
      analyzeMultimodalWithGemini({
        text: 'Hello 1',
        userContext: { situation: 'received_only', language: 'en' },
        env,
        clientOverride: slowClient,
      }),
      analyzeMultimodalWithGemini({
        text: 'Hello 2',
        userContext: { situation: 'received_only', language: 'en' },
        env,
        clientOverride: slowClient,
      }),
    ]);

    expect(first.riskLevel).toBe('low');
    expect(second.riskLevel).toBe('low');
    expect(maxObservedConcurrency).toBe(1);

    await expect(
      analyzeMultimodalWithGemini({
        text: 'Bad schema test',
        userContext: { situation: 'received_only', language: 'en' },
        env,
        clientOverride: createMockGeminiClient(
          vi.fn().mockResolvedValue({
            text: JSON.stringify({ riskLevel: 'invalid_tier' }),
          })
        ),
      })
    ).rejects.toMatchObject({ code: 'AI_SCHEMA_MISMATCH', statusCode: 502 });
  });
});
