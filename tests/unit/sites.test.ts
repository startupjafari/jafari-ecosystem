// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  canonicalUrl,
  linkMode,
  productionOrigin,
  SITE_IDS,
  siteOrigin,
  SITES,
  siteUrl,
  type SiteId,
} from '../../packages/shared-utils/src/sites';

/** Independent oracle: the domains and ports the deployment and the e2e suites rely on. */
const EXPECTED: Record<SiteId, { domain: string; port: number }> = {
  main: { domain: 'jafari.tech', port: 5300 },
  charts: { domain: 'charts.jafari.tech', port: 5301 },
  storage: { domain: 'storage.jafari.tech', port: 5302 },
  nano: { domain: 'nano.jafari.tech', port: 5303 },
  terminal: { domain: 'terminal.jafari.tech', port: 5304 },
};

describe('SITES registry', () => {
  it('lists the five sites with their domains and ports', () => {
    expect([...SITE_IDS]).toEqual(['main', 'charts', 'storage', 'nano', 'terminal']);
    for (const id of SITE_IDS) {
      expect(SITES[id].id).toBe(id);
      expect({ domain: SITES[id].domain, port: SITES[id].port }).toEqual(EXPECTED[id]);
    }
    expect(Object.keys(SITES).sort()).toEqual([...SITE_IDS].sort());
  });

  it('has unique domains and ports', () => {
    const sites = Object.values(SITES);
    expect(new Set(sites.map((s) => s.domain)).size).toBe(sites.length);
    expect(new Set(sites.map((s) => s.port)).size).toBe(sites.length);
  });

  it('keeps the dev/preview ports in sync with scripts/serve.mjs', () => {
    const serve = readFileSync(new URL('../../scripts/serve.mjs', import.meta.url), 'utf8');
    for (const id of SITE_IDS) {
      expect(serve).toMatch(new RegExp(`\\b${id}: ${SITES[id].port}\\b`));
    }
  });
});

/*
 * linkMode() reads `(import.meta as …).env`. Vite's build `define` handles that (the built
 * sites inline VITE_JAFARI_LINKS), but Vitest only rewrites a literal `import.meta.env`, so
 * vi.stubEnv() cannot switch the mode in unit tests. Local mode is therefore tested through
 * the explicit `mode` argument, and end-to-end (local builds link to localhost:530x).
 */
describe('linkMode', () => {
  it('is production when VITE_JAFARI_LINKS is not "local"', () => {
    expect(linkMode()).toBe('production');
  });
});

describe('siteUrl', () => {
  it('builds production URLs by default', () => {
    expect(siteUrl('main')).toBe('https://jafari.tech/');
    expect(siteUrl('charts', '/')).toBe('https://charts.jafari.tech/');
    expect(siteUrl('nano', '/docs')).toBe('https://nano.jafari.tech/docs');
  });

  it('builds localhost URLs in local mode', () => {
    expect(siteUrl('main', '/', 'local')).toBe('http://localhost:5300/');
    expect(siteUrl('terminal', '/about', 'local')).toBe('http://localhost:5304/about');
    expect(siteUrl('storage', '/x', 'local')).toBe('http://localhost:5302/x');
    expect(siteUrl('storage', '/x', 'production')).toBe('https://storage.jafari.tech/x');
  });

  it('joins paths with exactly one slash', () => {
    expect(siteUrl('charts', '', 'production')).toBe('https://charts.jafari.tech/');
    expect(siteUrl('charts', 'gallery', 'production')).toBe('https://charts.jafari.tech/gallery');
    expect(siteUrl('charts', '/gallery', 'production')).toBe('https://charts.jafari.tech/gallery');
    expect(siteUrl('charts', '/a/b/', 'production')).toBe('https://charts.jafari.tech/a/b/');
  });

  it('supports #anchors and query strings', () => {
    expect(siteUrl('charts', '#features', 'production')).toBe(
      'https://charts.jafari.tech/#features',
    );
    expect(siteUrl('charts', '/#features', 'production')).toBe(
      'https://charts.jafari.tech/#features',
    );
    expect(siteUrl('main', '/docs#charts', 'local')).toBe('http://localhost:5300/docs#charts');
    expect(siteUrl('main', '?q=1', 'production')).toBe('https://jafari.tech/?q=1');
  });

  it('always produces a parseable absolute URL on the right origin', () => {
    for (const id of SITE_IDS) {
      for (const mode of ['production', 'local'] as const) {
        const url = new URL(siteUrl(id, '/page', mode));
        expect(url.origin).toBe(siteOrigin(id, mode));
        expect(url.pathname).toBe('/page');
      }
    }
  });
});

describe('canonicalUrl', () => {
  it('is always the https production URL', () => {
    expect(canonicalUrl('main')).toBe('https://jafari.tech/');
    expect(canonicalUrl('charts', '/gallery')).toBe('https://charts.jafari.tech/gallery');
    expect(canonicalUrl('nano', 'models')).toBe('https://nano.jafari.tech/models');
    for (const id of SITE_IDS) {
      expect(canonicalUrl(id).startsWith(`${productionOrigin(id)}/`)).toBe(true);
      expect(productionOrigin(id)).toBe(`https://${EXPECTED[id].domain}`);
    }
  });
});
