/**
 * Preconditions for the e2e suites (fail fast with an actionable message).
 *
 * 1. Every site has been built (dist/index.html, dist/404.html, dist/sitemap.xml).
 * 2. The build used local cross-site links (`pnpm build:local`). A production
 *    build links the sites to https://*.jafari.tech, which the local servers
 *    cannot answer, so every cross-site check would test the internet instead.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SITES } from './sites';

function htmlFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (entry === 'assets') continue;
    if (statSync(path).isDirectory()) out.push(...htmlFiles(path));
    else if (entry.endsWith('.html')) out.push(path);
  }
  return out;
}

/** mtime of every built index.html: lets the run detect a rebuild while tests were running. */
function fingerprint(): string {
  return SITES.map((site) => {
    const file = join(site.distDir, 'index.html');
    return `${site.id}:${existsSync(file) ? statSync(file).mtimeMs : 'missing'}`;
  }).join(' ');
}

export default function globalSetup(): () => void {
  const missing: string[] = [];
  for (const site of SITES) {
    for (const file of ['index.html', '404.html', 'sitemap.xml', 'robots.txt']) {
      if (!existsSync(join(site.distDir, file))) missing.push(`apps/${site.id}/dist/${file}`);
    }
  }
  if (missing.length > 0) {
    throw new Error(
      `Built sites are missing (${missing.join(', ')}). Run \`pnpm build:local\` first (TESTING.md).`,
    );
  }

  // Ecosystem links in <a href> reveal the link mode the sites were built with.
  let productionLinks = 0;
  let localLinks = 0;
  for (const site of SITES) {
    for (const file of htmlFiles(site.distDir)) {
      const html = readFileSync(file, 'utf8');
      productionLinks += (html.match(/<a\b[^>]*\bhref="https:\/\/([a-z]+\.)?jafari\.tech/g) ?? [])
        .length;
      localLinks += (html.match(/<a\b[^>]*\bhref="http:\/\/localhost:530[0-4]/g) ?? []).length;
    }
  }
  if (productionLinks > 0 && localLinks === 0) {
    throw new Error(
      'The sites were built with production links (https://*.jafari.tech). ' +
        'Rebuild with `pnpm build:local` so cross-site links point at the local servers.',
    );
  }

  // The dist folders are shared with whoever builds next; results are only coherent if the
  // build did not change during the run.
  const before = fingerprint();
  return () => {
    if (fingerprint() !== before) {
      console.warn(
        '\n[e2e] WARNING: apps/*/dist changed while the tests were running (someone rebuilt). ' +
          'Results may mix two builds — rebuild once and re-run.\n',
      );
    }
  };
}
