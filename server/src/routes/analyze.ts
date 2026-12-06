import { Router } from 'express';
import {
  MultimodalAnalysisRequestSchema,
  RecoveryGuidanceRequestSchema,
  RecoveryGuidanceResponseSchema,
  ThreatAnalysisRequestSchema,
  ThreatAnalysisResponseSchema,
} from '@cyberrakshak/shared';
import type { AppEnv } from '../config/env.js';
import {
  analyzeThreatWithGemini,
  verifyGeminiConnection,
  type GeminiClientLike,
} from '../services/gemini.js';
import {
  buildContextAwareRecoveryGuidance,
  getRecoveryDisclaimer,
} from '../services/recoveryEngine.js';
import { runMultimodalThreatAnalysis } from '../services/threatAnalysisOrchestrator.js';

export interface AnalyzeRouterOptions {
  geminiClient?: GeminiClientLike | null;
}

/**
 * Threat analysis, recovery guidance, and Gemini verification routes mounted at /api/analyze.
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

  // Standalone deterministic recovery guidance (requires no screenshot, text, or URL)
  router.post('/recovery', (req, res) => {
    const { situation, language } = RecoveryGuidanceRequestSchema.parse(req.body);
    const defaultRisk =
      situation === 'transferred_money' || situation === 'shared_credentials'
        ? 'high'
        : situation === 'clicked_link'
          ? 'moderate'
          : 'low';

    const guidance = buildContextAwareRecoveryGuidance({
      situation,
      riskLevel: defaultRisk,
      language,
      hasUrl: situation === 'clicked_link',
    });

    const payload = RecoveryGuidanceResponseSchema.parse({
      situation,
      urgency: guidance.urgency,
      recommendedActions: guidance.recommendedActions,
      disclaimer: getRecoveryDisclaimer(language),
    });

    res.status(200).json(payload);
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

  // Phase 3+ unified multimodal endpoint (text + screenshot + URL + user context + fallback)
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
