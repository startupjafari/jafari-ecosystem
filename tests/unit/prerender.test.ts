// @vitest-environment node
/**
 * Runs the real packages/shared-config/src/prerender.mjs in a temporary fake app directory
 * (dist/index.html template + dist-ssr/entry-server.js) and checks what it writes.
 */
import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const PRERENDER = fileURLToPath(
  new URL('../../packages/shared-config/src/prerender.mjs', import.meta.url),
);

const TEMPLATE = [
  '<!doctype html>',
  '<html lang="en">',
  '  <head>',
  '    <meta charset="UTF-8" />',
  '    <!--app-head-->',
  '  </head>',
  '  <body>',
  '    <div id="root"><!--app-html--></div>',
  '  </body>',
  '</html>',
].join('\n');

const ROUTES = `[
  { path: '/', meta: { title: 'Home' } },
  { path: '/gallery', meta: { title: 'Gallery' } },
  { path: '/docs/getting-started', meta: { title: 'Getting started' } },
  { path: '/draft', meta: { title: 'Draft', noindex: true } },
  { path: '/404', meta: { title: 'Not found' } },
]`;

function entry(renderBody: string, routes = ROUTES): string {
  return `
export const site = { id: 'charts', domain: 'charts.jafari.tech', port: 5301 };
export const routes = ${routes};
export async function render(path) {
  ${renderBody}
}
`;
}

const DEFAULT_RENDER = `
  return {
    html: '<main id="main"><h1>Page ' + path + '</h1></main>',
    head: '<title>Title ' + path + '</title>',
  };
`;

const dirs: string[] = [];

function fakeApp(options: { template?: string; entrySource?: string } = {}): string {
  const dir = mkdtempSync(join(tmpdir(), 'jafari-prerender-'));
  dirs.push(dir);
  mkdirSync(join(dir, 'dist'));
  mkdirSync(join(dir, 'dist-ssr'));
  writeFileSync(join(dir, 'package.json'), '{ "type": "module" }\n');
  writeFileSync(join(dir, 'dist', 'index.html'), options.template ?? TEMPLATE);
  writeFileSync(
    join(dir, 'dist-ssr', 'entry-server.js'),
    options.entrySource ?? entry(DEFAULT_RENDER),
  );
  return dir;
}

function prerender(dir: string): SpawnSyncReturns<string> {
  return spawnSync(process.execPath, [PRERENDER], { cwd: dir, encoding: 'utf8' });
}

const read = (dir: string, file: string) => readFileSync(join(dir, 'dist', file), 'utf8');

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('prerender.mjs', () => {
  it('writes one HTML document per route (404 → 404.html, nested paths → folders)', () => {
    const dir = fakeApp();
    const result = prerender(dir);
    expect(result.status, result.stderr).toBe(0);

    const expected: [string, string][] = [
      ['index.html', '/'],
      ['gallery/index.html', '/gallery'],
      ['docs/getting-started/index.html', '/docs/getting-started'],
      ['draft/index.html', '/draft'],
      ['404.html', '/404'],
    ];
    for (const [file, path] of expected) {
      const html = read(dir, file);
      expect(html, file).toContain(`<title>Title ${path}</title>`);
      expect(html, file).toContain(
        `<div id="root"><main id="main"><h1>Page ${path}</h1></main></div>`,
      );
      expect(html, file).not.toContain('<!--app-head-->');
      expect(html, file).not.toContain('<!--app-html-->');
      expect(html.startsWith('<!doctype html>'), file).toBe(true);
    }
    expect(existsSync(join(dir, 'dist', '404', 'index.html'))).toBe(false);
  });

  it('writes a sitemap with production URLs that excludes /404 and noindex routes', () => {
    const dir = fakeApp();
    expect(prerender(dir).status).toBe(0);
    const xml = read(dir, 'sitemap.xml');
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n')).toBe(true);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual([
      'https://charts.jafari.tech/',
      'https://charts.jafari.tech/gallery',
      'https://charts.jafari.tech/docs/getting-started',
    ]);
    const lastmods = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
    expect(lastmods).toHaveLength(3);
    for (const lastmod of lastmods) expect(lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(xml).not.toContain('/404');
    expect(xml).not.toContain('/draft');
  });

  it('writes robots.txt that allows crawling and names the sitemap', () => {
    const dir = fakeApp();
    expect(prerender(dir).status).toBe(0);
    expect(read(dir, 'robots.txt')).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://charts.jafari.tech/sitemap.xml\n',
    );
  });

  it('removes dist-ssr afterwards', () => {
    const dir = fakeApp();
    expect(prerender(dir).status).toBe(0);
    expect(existsSync(join(dir, 'dist-ssr'))).toBe(false);
  });

  it('inserts rendered markup verbatim, including "$" sequences (shell/code samples)', () => {
    // String.prototype.replace treats $&, $', $` and $$ in a replacement string as patterns.
    const sample = "echo $$ $& $' $` costs $5";
    const dir = fakeApp({
      entrySource: entry(`
        return {
          html: '<main id="main"><h1>Shell</h1><pre>' + ${JSON.stringify(sample)} + '</pre></main>',
          head: '<title>Price $& more</title>',
        };`),
    });
    expect(prerender(dir).status).toBe(0);
    const html = read(dir, 'index.html');
    expect(html).toContain(`<pre>${sample}</pre>`);
    expect(html).toContain('<title>Price $& more</title>');
  });

  it('fails without the <!--app-head--> / <!--app-html--> placeholders and writes nothing', () => {
    const dir = fakeApp({ template: '<!doctype html><html><head></head><body></body></html>' });
    const result = prerender(dir);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/placeholders/);
    expect(existsSync(join(dir, 'dist', 'sitemap.xml'))).toBe(false);
  });

  it('fails when the SSR entry does not export render, routes and site', () => {
    const dir = fakeApp({ entrySource: 'export const routes = [];\n' });
    const result = prerender(dir);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/must export render\(\), routes\[\] and site/);
  });
});
