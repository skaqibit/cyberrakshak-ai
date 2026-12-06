import cors from 'cors';
import express, { type Express, type RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as helmetModule from 'helmet';
import type { HelmetOptions } from 'helmet';
import {
  loadEnv,
  loadLocalDotEnv,
  parseCorsOrigins,
  type AppEnv,
} from './config/env.js';
import {
  errorHandler,
  notFoundHandler,
  requestIdMiddleware,
} from './middleware/errorHandler.js';
import { createAnalyzeRouter } from './routes/analyze.js';
import { createHealthRouter } from './routes/health.js';
import type { GeminiClientLike } from './services/gemini.js';

export interface CreateAppOptions {
  geminiClient?: GeminiClientLike | null;
}

type HelmetMiddlewareFactory = (
  options?: Readonly<HelmetOptions>
) => RequestHandler;

/**
 * Resolves the callable Helmet middleware across NodeNext ESM, CommonJS,
 * and serverless TypeScript resolvers where `helmet`'s `types` field
 * (`./index.d.cts`) may wrap default exports as a non-callable namespace.
 */
function resolveHelmetMiddleware(): HelmetMiddlewareFactory {
  const mod: unknown = helmetModule;
  if (typeof mod === 'function') {
    return mod as HelmetMiddlewareFactory;
  }
  if (mod !== null && typeof mod === 'object' && 'default' in mod) {
    const def = mod.default;
    if (typeof def === 'function') {
      return def as HelmetMiddlewareFactory;
    }
    if (
      def !== null &&
      typeof def === 'object' &&
      'default' in def &&
      typeof def.default === 'function'
    ) {
      return def.default as HelmetMiddlewareFactory;
    }
  }
  throw new Error('Failed to load callable Helmet middleware export.');
}

const helmet = resolveHelmetMiddleware();

/**
 * Builds and configures the Express 5 application without binding a port,
 * enabling deterministic Supertest integration tests.
 */
export function createApp(
  env: AppEnv,
  options: CreateAppOptions = {}
): Express {
  const app = express();
  const allowedOrigins = parseCorsOrigins(env.CORS_ORIGIN);

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(requestIdMiddleware);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      crossOriginResourcePolicy: { policy: 'same-site' },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-Request-Id'],
      maxAge: 600,
    })
  );

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 120,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: {
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please wait before retrying.',
          statusCode: 429,
        },
      },
    })
  );

  const analyzeRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      error: {
        code: 'ANALYZE_RATE_LIMITED',
        message:
          'Too many threat analysis requests. Please wait before retrying.',
        statusCode: 429,
      },
    },
  });

  const analyzeJsonLimitBytes =
    Math.ceil(env.MAX_IMAGE_UPLOAD_BYTES * 1.5) + 512 * 1024;

  // Apply stricter AI-analysis rate limit to Gemini endpoints while keeping deterministic /recovery
  // accessible under the general rate limit during urgent incident response.
  app.use('/api/analyze/multimodal', analyzeRateLimiter);
  app.use('/api/analyze/verify', analyzeRateLimiter);
  app.use((req, res, next) => {
    if (req.path === '/api/analyze' || req.path === '/api/analyze/') {
      analyzeRateLimiter(req, res, next);
      return;
    }
    next();
  });

  app.use(
    '/api/analyze',
    express.json({ limit: analyzeJsonLimitBytes }),
    createAnalyzeRouter(
      env,
      options.geminiClient !== undefined
        ? { geminiClient: options.geminiClient }
        : {}
    )
  );

  app.use(express.json({ limit: '100kb' }));

  app.use('/api/health', createHealthRouter(env));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

if (
  !process.env.VERCEL &&
  !process.env.VITEST &&
  process.env.NODE_ENV !== 'test'
) {
  loadLocalDotEnv();
}

const app: Express = createApp(loadEnv());

export default app;
