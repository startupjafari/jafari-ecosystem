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
  server: { port: 5310, strictPort: true, host: '127.0.0.1' },
  preview: { port: 5310, strictPort: true, host: '127.0.0.1' },
});
