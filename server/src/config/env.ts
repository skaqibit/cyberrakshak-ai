import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  CORS_ORIGIN: z.string().trim().min(1).default('http://localhost:5173'),
  GEMINI_API_KEY: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  GEMINI_MODEL: z.string().trim().min(1).default('gemini-3.5-flash-lite'),
  MAX_IMAGE_UPLOAD_BYTES: z.coerce
    .number()
    .int()
    .min(64 * 1024)
    .max(10 * 1024 * 1024)
    .default(3 * 1024 * 1024),
  IMAGE_MAX_DIMENSION: z.coerce
    .number()
    .int()
    .min(128)
    .max(10000)
    .default(4096),
  IMAGE_MAX_PIXELS: z.coerce
    .number()
    .int()
    .min(10_000)
    .max(50_000_000)
    .default(16_777_216),
  ANALYSIS_MAX_CONCURRENCY: z.coerce
    .number()
    .int()
    .min(1)
    .max(32)
    .default(4),
});

export type AppEnv = z.infer<typeof EnvSchema>;

/**
 * Validates runtime environment variables using Zod.
 * Throws a descriptive error without printing secret values.
 */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): AppEnv {
  const parsed = EnvSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }
  return parsed.data;
}

/**
 * Loads local `.env` variables outside Vercel and automated tests without
 * overwriting variables already provided by the process environment.
 */
export function loadLocalDotEnv(): void {
  const envCandidates = [
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), '../.env'),
  ];

  for (const envPath of envCandidates) {
    if (!fs.existsSync(envPath)) {
      continue;
    }
    if (!fs.statSync(envPath).isFile()) {
      console.warn(
        '[cyberrakshak-api] .env path exists but is not a file; skipping dotenv load.'
      );
      continue;
    }
    const envResult = dotenv.config({ path: envPath });
    if (envResult.error) {
      console.warn(
        `[cyberrakshak-api] failed to load .env: ${envResult.error.message}`
      );
    }
    break;
  }
}

/**
 * Splits a comma-separated CORS_ORIGIN string into normalized origin entries.
 */
export function parseCorsOrigins(rawOrigin: string): string[] {
  return rawOrigin
    .split(',')
    .map((origin) => {
      const trimmed = origin.trim();
      if (!trimmed) {
        return '';
      }
      try {
        return new URL(trimmed).origin;
      } catch {
        return trimmed.replace(/\/+$/, '');
      }
    })
    .filter((origin) => origin.length > 0);
}
