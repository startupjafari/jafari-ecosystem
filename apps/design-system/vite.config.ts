import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { THEME_BOOT_SCRIPT } from '@jafari/shared-utils';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'jafari-theme-boot',
      transformIndexHtml: () => [
        { tag: 'script', children: THEME_BOOT_SCRIPT, injectTo: 'head-prepend' },
      ],
    },
  ],
  // Internal docs app (not deployed publicly): one bundle with every component is fine.
  build: { chunkSizeWarningLimit: 900 },
  server: { port: 5310, strictPort: true, host: '127.0.0.1' },
  preview: { port: 5310, strictPort: true, host: '127.0.0.1' },
});
