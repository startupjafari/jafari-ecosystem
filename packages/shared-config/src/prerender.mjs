#!/usr/bin/env node
/**
 * Static prerendering for a JAFARI site. Run from the app directory after
 *   vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr
 *
 * The SSR entry must export:
 *   site:    { id, domain }
 *   routes:  Array<{ path: string, meta: { noindex?: boolean } }>
 *   render(path): Promise<{ html: string, head: string }> | { html, head }
 *
 * Writes dist/<path>/index.html for every route (dist/404.html for "/404"),
 * dist/sitemap.xml and dist/robots.txt, then removes dist-ssr.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = resolve(root, 'dist');
const ssrDir = resolve(root, 'dist-ssr');

const mod = await import(pathToFileURL(resolve(ssrDir, 'entry-server.js')).href);
const { render, routes, site } = mod;
if (typeof render !== 'function' || !Array.isArray(routes) || !site?.domain) {
  throw new Error('prerender: entry-server must export render(), routes[] and site');
}

const template = await readFile(resolve(dist, 'index.html'), 'utf8');
if (!template.includes('<!--app-html-->') || !template.includes('<!--app-head-->')) {
  throw new Error('prerender: index.html needs <!--app-head--> and <!--app-html--> placeholders');
}

const origin = `https://${site.domain}`;
const written = [];
for (const route of routes) {
  const { html, head } = await render(route.path);
  // Function replacers: rendered markup may contain `$&`, `$'` etc. (code samples).
  const page = template
    .replace('<!--app-head-->', () => head)
    .replace('<!--app-html-->', () => html);
  const file =
    route.path === '/'
      ? 'index.html'
      : route.path === '/404'
        ? '404.html'
        : `${route.path.replace(/^\//, '')}/index.html`;
  const target = resolve(dist, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, page);
  written.push(file);
}

const today = new Date().toISOString().slice(0, 10);
const urls = routes
  .filter((route) => !route.meta?.noindex && route.path !== '/404')
  .map((route) => {
    const loc = route.path === '/' ? `${origin}/` : `${origin}${route.path}`;
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`;
  });
await writeFile(
  resolve(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
await writeFile(
  resolve(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
);
await rm(ssrDir, { recursive: true, force: true });

console.log(`prerendered ${site.domain}: ${written.join(', ')} + sitemap.xml, robots.txt`);
