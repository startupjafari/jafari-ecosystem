import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { copy } from '../../apps/ecosystem/src/content.ts';
import { MARKS } from '../../packages/icons/src/geometry.ts';
const directory = resolve('apps/ecosystem/public/social');
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});
const colors = {
  main: '#8ab4ff',
  charts: '#8ab4ff',
  storage: '#5addb5',
  nano: '#bd9aff',
  terminal: '#ffb977',
};
for (const locale of ['ru', 'kz', 'en'])
  for (const id of ['main', 'charts', 'storage', 'nano', 'terminal']) {
    const t = copy[locale],
      mark = MARKS[id === 'main' ? 'jafari' : id];
    const title = id === 'main' ? t.home.headline.join(' ') : t.products[id].headline;
    const label =
      id === 'main' ? 'JAFARI ECOSYSTEM' : `JAFARI ${id[0].toUpperCase() + id.slice(1)}`;
    await page.setContent(
      `<html lang="${locale === 'kz' ? 'kk' : locale}"><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;background:#080c12;color:#f1f5fb;font-family:Arial,sans-serif;width:1200px;height:630px;padding:75px;position:relative;overflow:hidden}.label{font-size:22px;letter-spacing:3px;color:${colors[id]}}h1{font-size:68px;letter-spacing:-3px;line-height:1.1;max-width:820px;margin-top:65px;font-weight:600;position:relative;z-index:1}.logo{position:absolute;right:65px;top:195px;opacity:.12;color:${colors[id]}}footer{position:absolute;bottom:65px;left:75px;right:75px;display:flex;justify-content:space-between;font-size:20px;border-top:1px solid #253142;padding-top:25px;color:#a0aec0}</style><body><div class="label">${label}</div><h1>${title}</h1><svg class="logo" width="260" height="260" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="${mark.path}"/><path d="${mark.module}"/></svg><footer><span>JAFARI</span><span>RU / KZ / EN</span></footer></body></html>`,
    );
    await page.screenshot({ path: resolve(directory, `${locale}-${id}.png`) });
  }
await browser.close();
console.log('Generated 15 localized social images.');
