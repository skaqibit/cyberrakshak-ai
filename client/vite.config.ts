import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rawBasePath = process.env.VITE_BASE_PATH?.trim().replace(
  /^\/+|\/+$/g,
  ''
);
const base = rawBasePath ? `/${rawBasePath}/` : '/';

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@cyberrakshak/shared': path.resolve(
        currentDir,
        '../shared/src/index.ts'
      ),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
});
