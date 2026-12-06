import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';

if (!process.env.VERCEL) {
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

const env = loadEnv();
const app = createApp(env);

if (!process.env.VERCEL) {
  const server = app.listen(env.PORT, () => {
    console.log(
      `[cyberrakshak-api] listening on http://localhost:${env.PORT} (${env.NODE_ENV})`
    );
  });

  const shutdown = (signal: string): void => {
    console.log(`[cyberrakshak-api] received ${signal}, shutting down...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

export default app;
