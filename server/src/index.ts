import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(currentDir, '../../.env');

if (fs.existsSync(rootEnvPath)) {
  if (fs.statSync(rootEnvPath).isFile()) {
    const envResult = dotenv.config({ path: rootEnvPath });
    if (envResult.error) {
      console.warn(
        `[cyberrakshak-api] failed to load .env: ${envResult.error.message}`
      );
    }
  } else {
    console.warn(
      '[cyberrakshak-api] .env path exists but is not a file; skipping dotenv load.'
    );
  }
}

const env = loadEnv();
const app = createApp(env);

const server = app.listen(env.PORT, () => {
  console.log(
    `[cyberrakshak-api] listening on http://localhost:${env.PORT} (${env.NODE_ENV})`
  );
});

function shutdown(signal: string): void {
  console.log(`[cyberrakshak-api] received ${signal}, shutting down...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
