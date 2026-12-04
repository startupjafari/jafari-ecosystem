import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
const root = resolve('dist'),
  locales = ['ru', 'kz', 'en'],
  pages = [
    '',
    'about',
    'engineering',
    'docs',
    'privacy',
    'terms',
    'products/charts',
    'products/storage',
    'products/nano',
    'products/terminal',
  ];
const errors = [];
let checked = 0;
const pageCache = new Map();
const readPage = (path) => {
  if (!pageCache.has(path))
    pageCache.set(
      path,
      readFile(resolve(root, path.replace(/^\//, ''), 'index.html'), 'utf8').then(
        (html) => new JSDOM(html),
      ),
    );
  return pageCache.get(path);
};
for (const locale of locales)
  for (const page of pages) {
    const path = `/${locale}/${page ? page + '/' : ''}`;
    const dom = await readPage(path),
      d = dom.window.document;
    if (d.documentElement.lang !== (locale === 'kz' ? 'kk' : locale))
      errors.push(`${path}: wrong lang`);
    if (d.querySelectorAll('h1').length !== 1) errors.push(`${path}: heading count`);
    if (
      !d.querySelector('title')?.textContent ||
      !d.querySelector('meta[name="description"]')?.content
    )
      errors.push(`${path}: missing metadata`);
    if (d.querySelectorAll('link[hreflang]').length !== 4) errors.push(`${path}: alternate routes`);
    const ids = [...d.querySelectorAll('[id]')].map((el) => el.id);
    if (new Set(ids).size !== ids.length) errors.push(`${path}: duplicate IDs`);
    for (const a of d.querySelectorAll('a[href]')) {
      const value = a.getAttribute('href');
      if (!value.startsWith('/') && !value.startsWith('#')) continue;
      const url = new URL(value, 'https://example.test' + path);
      const target = await readPage(url.pathname).catch(() => null);
      if (!target) errors.push(`${path}: missing page ${value}`);
      else if (
        url.hash &&
        !target.window.document.getElementById(decodeURIComponent(url.hash.slice(1)))
      )
        errors.push(`${path}: missing fragment ${value}`);
    }
    for (const el of d.querySelectorAll(
      'script[src],link[rel="stylesheet"],link[rel="icon"],link[rel="apple-touch-icon"]',
    )) {
      const url = el.getAttribute('src') || el.getAttribute('href');
      if (url?.startsWith('/'))
        try {
          await stat(resolve(root, url.slice(1)));
        } catch {
          errors.push(`${path}: missing asset ${url}`);
        }
    }
    const image = d.querySelector('meta[property="og:image"]')?.content;
    if (image)
      try {
        await stat(resolve(root, new URL(image).pathname.slice(1)));
      } catch {
        errors.push(`${path}: missing social image`);
      }
    if (d.body.textContent.includes('undefined') || d.body.textContent.includes('<!--app-->'))
      errors.push(`${path}: unresolved content`);

    checked++;
  }
for (const item of pageCache.values()) {
  const dom = await item.catch(() => null);
  dom?.window.close();
}
console.log(JSON.stringify({ checked, errors }, null, 2));
if (errors.length) process.exitCode = 1;
