import { describe, expect, it } from 'vitest';
import { loadEnv, parseCorsOrigins } from '../config/env.js';

describe('env configuration validation', () => {
  it('loads default values and normalizes blank GEMINI_API_KEY to undefined', () => {
    const env = loadEnv({
      GEMINI_API_KEY: '   ',
    });

    expect(env.NODE_ENV).toBe('development');
    expect(env.PORT).toBe(4000);
    expect(env.CORS_ORIGIN).toBe('http://localhost:5173');
    expect(env.GEMINI_API_KEY).toBeUndefined();
    expect(env.GEMINI_MODEL).toBe('gemini-3.5-flash-lite');
    expect(env.MAX_IMAGE_UPLOAD_BYTES).toBe(3 * 1024 * 1024);
    expect(env.IMAGE_MAX_DIMENSION).toBe(4096);
    expect(env.IMAGE_MAX_PIXELS).toBe(16_777_216);
    expect(env.ANALYSIS_MAX_CONCURRENCY).toBe(4);
  });

  it('coerces numeric limits and preserves valid configuration', () => {
    const env = loadEnv({
      NODE_ENV: 'production',
      PORT: '8080',
      CORS_ORIGIN: 'https://app.example.org',
      GEMINI_API_KEY: 'unit-test-placeholder-token',
      GEMINI_MODEL: 'gemini-3.5-flash-lite',
      MAX_IMAGE_UPLOAD_BYTES: '1048576',
      IMAGE_MAX_DIMENSION: '2048',
      IMAGE_MAX_PIXELS: '4194304',
      ANALYSIS_MAX_CONCURRENCY: '8',
    });

    expect(env.NODE_ENV).toBe('production');
    expect(env.PORT).toBe(8080);
    expect(env.GEMINI_API_KEY).toBe('unit-test-placeholder-token');
    expect(env.MAX_IMAGE_UPLOAD_BYTES).toBe(1_048_576);
    expect(env.IMAGE_MAX_DIMENSION).toBe(2048);
    expect(env.IMAGE_MAX_PIXELS).toBe(4_194_304);
    expect(env.ANALYSIS_MAX_CONCURRENCY).toBe(8);
  });

  it('throws descriptive errors for invalid bounds without leaking secrets', () => {
    const fakeToken = 'unit-test-secret-must-not-appear';
    let caughtMessage = '';

    try {
      loadEnv({
        PORT: '99999',
        ANALYSIS_MAX_CONCURRENCY: '0',
        GEMINI_API_KEY: fakeToken,
      });
    } catch (err: unknown) {
      caughtMessage = err instanceof Error ? err.message : String(err);
    }

    expect(caughtMessage).toContain('Invalid environment configuration');
    expect(caughtMessage).toContain('PORT');
    expect(caughtMessage).toContain('ANALYSIS_MAX_CONCURRENCY');
    expect(caughtMessage).not.toContain(fakeToken);
  });

  it('parses and normalizes comma-separated CORS origins', () => {
    expect(
      parseCorsOrigins(
        ' https://app.example.com/path/ , http://localhost:5173/ , , custom-origin/// '
      )
    ).toEqual([
      'https://app.example.com',
      'http://localhost:5173',
      'custom-origin',
    ]);
  });
});
