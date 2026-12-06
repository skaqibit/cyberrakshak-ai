import app from './app.js';
import { loadEnv } from './config/env.js';

if (!process.env.VERCEL) {
  const env = loadEnv();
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
