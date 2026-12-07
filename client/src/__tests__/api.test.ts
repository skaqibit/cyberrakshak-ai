import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildApiUrl,
  fetchRecoveryGuidance,
  submitMultimodalAnalysis,
  verifyGeminiConnection,
} from '../services/api';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('api client service', () => {
  it('normalizes relative API paths and strips trailing slashes from VITE_API_BASE_URL', () => {
    vi.stubEnv('VITE_API_BASE_URL', '');
    expect(buildApiUrl('/api/health')).toBe('/api/health');
    expect(buildApiUrl('api/health')).toBe('/api/health');

    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test///');
    expect(buildApiUrl('/api/analyze/multimodal')).toBe(
      'https://api.example.test/api/analyze/multimodal'
    );
  });

  it('extracts structured ApiErrorResponse messages and falls back on non-JSON errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error: {
            code: 'INVALID_URL_SYNTAX',
            message: 'The submitted URL has invalid syntax.',
            statusCode: 400,
          },
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    );

    await expect(
      submitMultimodalAnalysis({
        mode: 'url',
        url: 'bad-url',
        userContext: { situation: 'received_only', language: 'en' },
      })
    ).rejects.toThrow('The submitted URL has invalid syntax.');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('Bad Gateway', { status: 502 })
    );

    await expect(verifyGeminiConnection()).rejects.toThrow(
      'Gemini verification failed (HTTP 502)'
    );
  });

  it('rejects responses that fail shared Zod schema validation', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ invalid: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ unexpected: 'payload' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ situation: 'unknown' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

    await expect(verifyGeminiConnection()).rejects.toThrow(
      'Unexpected Gemini verification response format.'
    );
    await expect(
      submitMultimodalAnalysis({
        mode: 'text',
        text: 'Test message',
        userContext: { situation: 'received_only', language: 'en' },
      })
    ).rejects.toThrow('Unexpected unified threat report response format.');
    await expect(fetchRecoveryGuidance('received_only', 'en')).rejects.toThrow(
      'Unexpected recovery guidance response format.'
    );
  });
});
