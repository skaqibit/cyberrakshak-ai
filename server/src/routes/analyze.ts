import { Router } from 'express';
import {
  MultimodalAnalysisRequestSchema,
  ThreatAnalysisRequestSchema,
  ThreatAnalysisResponseSchema,
} from '@cyberrakshak/shared';
import type { AppEnv } from '../config/env.js';
import {
  analyzeThreatWithGemini,
  verifyGeminiConnection,
  type GeminiClientLike,
} from '../services/gemini.js';
import { runMultimodalThreatAnalysis } from '../services/threatAnalysisOrchestrator.js';

export interface AnalyzeRouterOptions {
  geminiClient?: GeminiClientLike | null;
}

/**
 * Threat analysis and Gemini connectivity verification routes mounted at /api/analyze.
 */
export function createAnalyzeRouter(
  env: AppEnv,
  options: AnalyzeRouterOptions = {}
): Router {
  const router = Router();

  router.get('/verify', async (_req, res) => {
    const status = await verifyGeminiConnection(env, options.geminiClient);
    res.status(200).json(status);
  });

  // Backward-compatible Phase 2 single-channel endpoint
  router.post('/', async (req, res) => {
    const parsedRequest = ThreatAnalysisRequestSchema.parse(req.body);
    const assessment = await analyzeThreatWithGemini(
      parsedRequest,
      env,
      options.geminiClient
    );

    const requestId =
      typeof res.locals.requestId === 'string'
        ? res.locals.requestId
        : undefined;

    const payload = ThreatAnalysisResponseSchema.parse({
      channel: parsedRequest.channel,
      model: env.GEMINI_MODEL,
      analyzedAt: new Date().toISOString(),
      assessment,
      ...(requestId !== undefined ? { requestId } : {}),
    });

    res.status(200).json(payload);
  });

  // Phase 3 unified multimodal endpoint (text + screenshot + URL + user context + fallback)
  router.post('/multimodal', async (req, res) => {
    const parsedRequest = MultimodalAnalysisRequestSchema.parse(req.body);
    const requestId =
      typeof res.locals.requestId === 'string'
        ? res.locals.requestId
        : undefined;

    const report = await runMultimodalThreatAnalysis(parsedRequest, env, {
      ...(options.geminiClient !== undefined
        ? { geminiClient: options.geminiClient }
        : {}),
      ...(requestId !== undefined ? { requestId } : {}),
    });

    res.status(200).json(report);
  });

  return router;
}
