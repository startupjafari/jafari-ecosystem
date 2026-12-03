import type { ProductId } from '@jafari/design-tokens';

export type SiteId = 'main' | ProductId;

export interface SiteInfo {
  id: SiteId;
  domain: string;
  /** Port of `vite dev` and of the local static preview server. */
  port: number;
}

export const SITES: Readonly<Record<SiteId, SiteInfo>> = {
  main: { id: 'main', domain: 'jafari.tech', port: 5300 },
  charts: { id: 'charts', domain: 'charts.jafari.tech', port: 5301 },
  storage: { id: 'storage', domain: 'storage.jafari.tech', port: 5302 },
  nano: { id: 'nano', domain: 'nano.jafari.tech', port: 5303 },
  terminal: { id: 'terminal', domain: 'terminal.jafari.tech', port: 5304 },
};

export const SITE_IDS: readonly SiteId[] = ['main', 'charts', 'storage', 'nano', 'terminal'];

/**
 * How cross-site links are built:
 * - `production` (default): https://<domain>
 * - `local`: http://localhost:<port> — set JAFARI_LINKS=local at build/dev time
 *   so the five sites link to each other on one machine.
 * Canonical URLs, sitemaps and Open Graph always use production origins.
 */
export type LinkMode = 'production' | 'local';

export function linkMode(): LinkMode {
  // Written as a literal `import.meta.env.…` so both Vite (define) and Vitest (stubEnv) can set it.
  return import.meta.env?.VITE_JAFARI_LINKS === 'local' ? 'local' : 'production';
}

export function productionOrigin(site: SiteId): string {
  return `https://${SITES[site].domain}`;
}

export function siteOrigin(site: SiteId, mode: LinkMode = linkMode()): string {
  return mode === 'local' ? `http://localhost:${SITES[site].port}` : productionOrigin(site);
}

function joinPath(origin: string, path: string): string {
  if (!path || path === '/') return `${origin}/`;
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Link to a page (or `#anchor`) on another site of the ecosystem. */
export function siteUrl(site: SiteId, path = '/', mode: LinkMode = linkMode()): string {
  return joinPath(siteOrigin(site, mode), path);
}

/** Absolute production URL, for canonical links, sitemaps and social metadata. */
export function canonicalUrl(site: SiteId, path = '/'): string {
  return joinPath(productionOrigin(site), path);
}
