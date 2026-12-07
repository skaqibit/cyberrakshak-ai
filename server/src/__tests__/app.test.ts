import { ApiError } from '@google/genai';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import {
  GeminiVerificationResponseSchema,
  HealthCheckResponseSchema,
  ThreatAnalysisResponseSchema,
} from '@cyberrakshak/shared';
import defaultApp, { createApp } from '../app.js';
import { loadEnv } from '../config/env.js';
import type { GeminiClientLike } from '../services/gemini.js';

const VALID_ASSESSMENT_JSON = JSON.stringify({
  verdict: 'high_risk',
  severity: 'high',
  riskScore: 88,
  confidence: 'high',
  headline: 'Likely bank impersonation phishing attempt.',
  summary:
    'The message creates false urgency around KYC suspension and directs to a non-official domain.',
  indicators: [
    {
      title: 'Artificial urgency deadline',
      detail: 'Claims the debit card will be blocked within 2 hours.',
      category: 'social_engineering',
    },
    {
      title: 'Suspicious domain',
      detail: 'Uses an unverified third-party domain for banking verification.',
      category: 'url_deception',
    },
  ],
  manipulationTactics: ['Urgency & fear', 'Authority impersonation'],
  protectiveActions: [
    {
      priority: 'immediate',
      action: 'Do not open the link or share OTPs/PINs.',
      rationale: 'Phishing links collect credentials and card details.',
    },
  ],
  safetyNote:
    'Always verify account notices using your bank official app or printed helpline.',
});

function createMockGeminiClient(
  generateContentImpl: GeminiClientLike['models']['generateContent']
): GeminiClientLike {
  return {
    models: {
      generateContent: generateContentImpl,
    } as GeminiClientLike['models'],
  };
}

describe('CyberRakshak API integration', () => {
  it('GET /api/health returns 200 with validated payload and security headers', async () => {
    const env = loadEnv({
      NODE_ENV: 'test',
      PORT: '4000',
      CORS_ORIGIN: 'http://localhost:5173',
    });
    const app = createApp(env);

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.headers['x-powered-by']).toBeUndefined();
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['content-security-policy']).toContain("object-src 'none'");
    expect(response.headers['cross-origin-resource-policy']).toBe('same-site');
    expect(response.headers['x-request-id']).toBeDefined();

    const parsed = HealthCheckResponseSchema.safeParse(response.body);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.status).toBe('ok');
      expect(parsed.data.service).toBe('cyberrakshak-api');
      expect(parsed.data.checks.api).toBe('up');
      expect(parsed.data.checks.geminiConfigured).toBe(false);
    }
  });

  it('GET /api/health reports geminiConfigured=true when GEMINI_API_KEY is set without exposing it', async () => {
    const env = loadEnv({
      NODE_ENV: 'test',
      GEMINI_API_KEY: 'test-placeholder-key',
    });
    const app = createApp(env);

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.checks.geminiConfigured).toBe(true);
    expect(JSON.stringify(response.body)).not.toContain('test-placeholder-key');
  });

  it('GET /api/analyze/verify reports configured=false when GEMINI_API_KEY is missing', async () => {
    const env = loadEnv({ NODE_ENV: 'test' });
    const app = createApp(env);

    const response = await request(app).get('/api/analyze/verify');

    expect(response.status).toBe(200);
    const parsed = GeminiVerificationResponseSchema.safeParse(response.body);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.configured).toBe(false);
      expect(parsed.data.connected).toBe(false);
    }
  });

  it('GET /api/analyze/verify reports connected=true when mocked Gemini responds', async () => {
    const env = loadEnv({
      NODE_ENV: 'test',
      GEMINI_API_KEY: 'test-placeholder-key',
    });
    const mockClient = createMockGeminiClient(
      vi.fn().mockResolvedValue({ text: 'OK' })
    );
    const app = createApp(env, { geminiClient: mockClient });

    const response = await request(app).get('/api/analyze/verify');

    expect(response.status).toBe(200);
    expect(response.body.configured).toBe(true);
    expect(response.body.connected).toBe(true);
    expect(response.body.model).toBe('gemini-3.5-flash-lite');
  });

  it('POST /api/analyze returns 503 when GEMINI_API_KEY is not configured', async () => {
    const env = loadEnv({ NODE_ENV: 'test' });
    const app = createApp(env);

    const response = await request(app).post('/api/analyze').send({
      channel: 'text',
      content: 'Click here to claim your prize now.',
    });

    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe('GEMINI_NOT_CONFIGURED');
  });

  it('POST /api/analyze rejects invalid payloads such as javascript: URLs', async () => {
    const env = loadEnv({
      NODE_ENV: 'test',
      GEMINI_API_KEY: 'test-placeholder-key',
    });
    const app = createApp(env);

    const response = await request(app).post('/api/analyze').send({
      channel: 'url',
      url: 'javascript:alert(1)',
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /api/analyze rejects SVG and MIME-spoofed screenshots before calling Gemini', async () => {
    const env = loadEnv({
      NODE_ENV: 'test',
      GEMINI_API_KEY: 'test-placeholder-key',
    });
    const generateContent = vi.fn();
    const app = createApp(env, {
      geminiClient: createMockGeminiClient(generateContent),
    });

    const svgRes = await request(app).post('/api/analyze').send({
      channel: 'screenshot',
      mimeType: 'image/png',
      imageBase64: Buffer.from('<svg><script>alert(1)</script></svg>').toString(
        'base64'
      ),
    });

    expect(svgRes.status).toBe(400);
    expect(svgRes.body.error.code).toBe('UNSUPPORTED_IMAGE_FORMAT');
    expect(generateContent).not.toHaveBeenCalled();
  });

  it('POST /api/analyze analyzes text, url, and screenshot channels via Gemini', async () => {
    const env = loadEnv({
      NODE_ENV: 'test',
      GEMINI_API_KEY: 'test-placeholder-key',
    });
    const generateContent = vi
      .fn()
      .mockResolvedValue({ text: VALID_ASSESSMENT_JSON });
    const app = createApp(env, {
      geminiClient: createMockGeminiClient(generateContent),
    });

    const textRes = await request(app).post('/api/analyze').send({
      channel: 'text',
      content: 'URGENT: KYC suspended. Login at http://example.invalid',
    });
    expect(textRes.status).toBe(200);
    expect(ThreatAnalysisResponseSchema.safeParse(textRes.body).success).toBe(
      true
    );

    const urlRes = await request(app).post('/api/analyze').send({
      channel: 'url',
      url: 'https://paypa1-verify.example.com/login',
    });
    expect(urlRes.status).toBe(200);
    expect(urlRes.body.channel).toBe('url');

    const oneByOnePngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const imgRes = await request(app).post('/api/analyze').send({
      channel: 'screenshot',
      mimeType: 'image/png',
      imageBase64: oneByOnePngBase64,
    });
    expect(imgRes.status).toBe(200);
    expect(imgRes.body.channel).toBe('screenshot');
    expect(generateContent).toHaveBeenCalledTimes(3);
  });

  it('POST /api/analyze maps Gemini ApiError 401 and malformed JSON safely', async () => {
    const env = loadEnv({
      NODE_ENV: 'test',
      GEMINI_API_KEY: 'secret-key-should-never-leak',
    });

    const authFailApp = createApp(env, {
      geminiClient: createMockGeminiClient(
        vi
          .fn()
          .mockRejectedValue(
            new ApiError({ message: 'API key not valid', status: 401 })
          )
      ),
    });

    const authRes = await request(authFailApp).post('/api/analyze').send({
      channel: 'text',
      content: 'Test suspicious SMS',
    });
    expect(authRes.status).toBe(502);
    expect(authRes.body.error.code).toBe('GEMINI_AUTH_ERROR');
    expect(JSON.stringify(authRes.body)).not.toContain(
      'secret-key-should-never-leak'
    );

    const badJsonApp = createApp(env, {
      geminiClient: createMockGeminiClient(
        vi.fn().mockResolvedValue({ text: 'not-valid-json' })
      ),
    });

    const badJsonRes = await request(badJsonApp).post('/api/analyze').send({
      channel: 'text',
      content: 'Test suspicious SMS',
    });
    expect(badJsonRes.status).toBe(502);
    expect(badJsonRes.body.error.code).toBe('AI_INVALID_JSON');
  });

  it('returns structured 404 JSON for unknown routes', async () => {
    const env = loadEnv({ NODE_ENV: 'test' });
    const app = createApp(env);

    const response = await request(app).get('/api/nonexistent');

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
    expect(response.body.error.statusCode).toBe(404);
    expect(response.body.error.requestId).toBeDefined();
  });

  it('returns 400 INVALID_JSON when given malformed JSON', async () => {
    const env = loadEnv({ NODE_ENV: 'test' });
    const app = createApp(env);

    const response = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"broken":');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_JSON');
  });

  it('returns 413 PAYLOAD_TOO_LARGE when a general route receives an oversized JSON body', async () => {
    const env = loadEnv({ NODE_ENV: 'test' });
    const app = createApp(env);

    const response = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send({ pad: 'a'.repeat(120 * 1024) });

    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('normalizes comma-separated CORS_ORIGIN entries for Vercel and GitHub Pages frontends', async () => {
    const env = loadEnv({
      NODE_ENV: 'production',
      CORS_ORIGIN:
        'https://cyberrakshak-client.vercel.app/, https://skaqibit.github.io/cyberrakshak-ai/',
    });
    const app = createApp(env);

    const vercelRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://cyberrakshak-client.vercel.app');
    expect(vercelRes.status).toBe(200);
    expect(vercelRes.headers['access-control-allow-origin']).toBe(
      'https://cyberrakshak-client.vercel.app'
    );

    const pagesRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://skaqibit.github.io');
    expect(pagesRes.status).toBe(200);
    expect(pagesRes.headers['access-control-allow-origin']).toBe(
      'https://skaqibit.github.io'
    );

    const blockedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://untrusted.example');
    expect(blockedRes.status).toBe(200);
    expect(blockedRes.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('exports a callable Express application as default from app.ts serving /api/health', async () => {
    expect(typeof defaultApp).toBe('function');

    const response = await request(defaultApp).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.headers['x-powered-by']).toBeUndefined();
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['content-security-policy']).toContain(
      "object-src 'none'"
    );

    const parsed = HealthCheckResponseSchema.safeParse(response.body);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.status).toBe('ok');
      expect(parsed.data.service).toBe('cyberrakshak-api');
      expect(parsed.data.checks.api).toBe('up');
    }
  });
});
