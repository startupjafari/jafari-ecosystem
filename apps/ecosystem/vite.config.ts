import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev server address. `./deploy.sh up site` sets both; plain `pnpm dev:ecosystem` stays on
// 127.0.0.1:3001. Exposing the dev server to the LAN is opt-in: DEPLOY_HOST_BIND=0.0.0.0.
const host = process.env.DEPLOY_HOST_BIND || '127.0.0.1';
const port = Number(process.env.DEPLOY_PORT_SITE || 3001);

export default defineConfig({
  plugins: [react()],
  base: '/',
  build: { outDir: '../../dist', emptyOutDir: true, target: 'es2022' },
  ssr: { noExternal: true },
  server: { host, port, strictPort: true },
  preview: { host, port, strictPort: true },
});
