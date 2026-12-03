import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin, type UserConfig } from 'vite';
import type { AccentId } from '@jafari/design-tokens';
import { SITES, THEME_BOOT_SCRIPT, type SiteId } from '@jafari/shared-utils';

export interface SiteConfigOptions {
  site: SiteId;
  accent: AccentId;
  /** Extra Vite options merged shallowly over the defaults. */
  overrides?: UserConfig;
}

/** Injects the no-flash theme script and the site/accent attributes into index.html. */
function jafariHtml(site: SiteId, accent: AccentId): Plugin {
  return {
    name: 'jafari-html',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return {
          html: html.replace(
            /<html([^>]*)>/,
            `<html$1 data-site="${site}" data-accent="${accent}" data-theme="dark">`,
          ),
          tags: [{ tag: 'script', children: THEME_BOOT_SCRIPT, injectTo: 'head-prepend' }],
        };
      },
    },
  };
}

/**
 * Preloads the Latin subsets of Geist Sans and Geist Mono (build only: needs the hashed
 * file names). Without it the browser discovers the fonts only after parsing the CSS,
 * paints with the fallback and then swaps, which shifts the layout (CLS). The sites are
 * English, so the Cyrillic/Vietnamese/extended subsets stay on demand.
 */
const PRELOADED_FONTS = [
  /^geist-latin-wght-normal-[\w-]+\.woff2$/,
  /^geist-mono-latin-wght-normal-[\w-]+\.woff2$/,
];

function jafariFontPreload(): Plugin {
  return {
    name: 'jafari-font-preload',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!ctx.bundle) return;
        const files = Object.keys(ctx.bundle);
        return PRELOADED_FONTS.flatMap((pattern) => {
          const file = files.find((name) => pattern.test(name.split('/').pop() ?? ''));
          if (!file) {
            throw new Error(`jafari-font-preload: no asset matches ${pattern}`);
          }
          return [
            {
              tag: 'link',
              attrs: {
                rel: 'preload',
                href: `/${file}`,
                as: 'font',
                type: 'font/woff2',
                crossorigin: '',
              },
              injectTo: 'head' as const,
            },
          ];
        });
      },
    },
  };
}

/**
 * Vite config shared by every JAFARI website.
 * - React + Tailwind v4
 * - fixed dev/preview port per site (see SITES)
 * - JAFARI_LINKS=local makes cross-site links point at localhost ports
 * - SSR build bundles everything so the prerenderer runs without node_modules lookups
 */
export function defineSiteConfig({ site, accent, overrides = {} }: SiteConfigOptions): UserConfig {
  const { port } = SITES[site];
  const links = process.env.JAFARI_LINKS === 'local' ? 'local' : 'production';
  return defineConfig({
    plugins: [react(), tailwindcss(), jafariHtml(site, accent), jafariFontPreload()],
    define: {
      'import.meta.env.VITE_JAFARI_LINKS': JSON.stringify(links),
    },
    server: { port, strictPort: true, host: '127.0.0.1' },
    preview: { port, strictPort: true, host: '127.0.0.1' },
    ssr: { noExternal: true },
    build: {
      target: 'es2022',
      sourcemap: false,
      reportCompressedSize: false,
      assetsInlineLimit: 2048,
    },
    ...overrides,
  });
}
