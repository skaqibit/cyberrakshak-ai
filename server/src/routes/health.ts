import { Router } from 'express';
import { HealthCheckResponseSchema } from '@cyberrakshak/shared';
import type { AppEnv } from '../config/env.js';
import { isGeminiConfigured } from '../services/gemini.js';

const APP_VERSION = '0.1.0';

/**
 * Health check router mounted at /api/health.
 */
export function createHealthRouter(env: AppEnv): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    const payload = HealthCheckResponseSchema.parse({
      status: 'ok',
      service: 'cyberrakshak-api',
      version: APP_VERSION,
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime() * 100) / 100,
      checks: {
        api: 'up',
        geminiConfigured: isGeminiConfigured(env),
      },
    });

    res.status(200).json(payload);
  });

  return router;
}
