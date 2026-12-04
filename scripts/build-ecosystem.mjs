import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { locales, pages, render, seo, langTag, ORIGIN } from '../work/ecosystem-ssr/server.js';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const baseTemplate = await readFile(resolve(dist, 'index.html'), 'utf8');
// Preload the Geist faces each locale renders above the fold, so the web fonts replace the
// metric-matched fallback before the first paint as often as possible. Sans and mono (eyebrows,
// labels) both appear in every hero. Latin everywhere; Cyrillic for RU and KZ; Kazakh letters
// (ә ғ қ ң ө ұ ү һ) live in the cyrillic-ext subset, so KZ needs it too. The browser downloads
// these files on every page of that locale anyway: preloading changes priority, not bytes.
const assets = await readdir(resolve(dist, 'assets'));
const face = (family, subset) =>
  assets.find((f) => new RegExp(`^${family}-${subset}-wght-normal-.*\\.woff2$`).test(f));
const subsets = {
  en: ['latin'],
  ru: ['latin', 'cyrillic'],
  kz: ['latin', 'cyrillic', 'cyrillic-ext'],
};
const preload = (file) =>
  file
    ? `<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin />`
    : '';
const templateFor = (locale) =>
  baseTemplate.replace(
    '<!--seo-->',
    ['geist', 'geist-mono']
      .flatMap((family) => subsets[locale].map((subset) => preload(face(family, subset))))
      .join('') + '<!--seo-->',
  );
const langHref = (l, p = '') => `/${l}/${p ? p + '/' : ''}`;
for (const locale of locales) {
  for (const page of pages) {
    const path = resolve(dist, locale, page, 'index.html');
    await mkdir(dirname(path), { recursive: true });
    const html = templateFor(locale)
      .replace('lang="en"', `lang="${langTag[locale]}"`)
      .replace('<!--seo-->', seo(locale, page))
      .replace('<!--app-->', render(locale, page));
    await writeFile(path, html);
  }
  const path = resolve(dist, locale, '404.html');
  await writeFile(
    path,
    templateFor(locale)
      .replace('lang="en"', `lang="${langTag[locale]}"`)
      .replace('<!--seo-->', seo(locale, '404', false))
      .replace('<!--app-->', render(locale, '404', false)),
  );
}
// Direct links always win. Only unprefixed entry pages detect language.
function redirect(page = '') {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>JAFARI</title><meta name="robots" content="noindex"/><script>(function(){var l='en';try{var s=localStorage.getItem('jafari-language');if(['ru','kz','en'].includes(s)){l=s}else{for(var a of navigator.languages||[navigator.language]){var c=a.toLowerCase().split('-')[0];if(c==='kk'||c==='kz'){l='kz';break}if(c==='ru'||c==='en'){l=c;break}}}}catch(e){}location.replace('/'+l+'/'+${JSON.stringify(page ? page + '/' : '')}+location.search+location.hash)})();</script></head><body><h1>JAFARI</h1><nav>${locales.map((l) => `<a href="${langHref(l, page)}">${{ ru: 'Русский', kz: 'Қазақша', en: 'English' }[l]}</a>`).join(' · ')}</nav></body></html>`;
}
await writeFile(resolve(dist, 'index.html'), redirect());
for (const page of pages.filter(Boolean)) {
  const path = resolve(dist, page, 'index.html');
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, redirect(page));
}
await writeFile(
  resolve(dist, '404.html'),
  templateFor('en')
    .replace('<!--seo-->', seo('en', '404', false))
    .replace('<!--app-->', render('en', '404', false)),
);
const urls = pages.flatMap((p) =>
  locales.map(
    (l) =>
      `<url><loc>${ORIGIN + langHref(l, p)}</loc>${locales.map((a) => `<xhtml:link rel="alternate" hreflang="${langTag[a]}" href="${ORIGIN + langHref(a, p)}"/>`).join('')}</url>`,
  ),
);
await writeFile(
  resolve(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`,
);
await writeFile(
  resolve(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`,
);
await writeFile(
  resolve(dist, '_headers'),
  `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n`,
);
console.log(
  `Prerendered ${locales.length * pages.length} pages, language entry redirects, 404s and sitemap.`,
);
