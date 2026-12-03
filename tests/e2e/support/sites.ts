/**
 * Site and page discovery for the e2e suites.
 *
 * The five sites are listed here on purpose (an independent oracle: if the
 * registry in @jafari/shared-utils drifts from these domains/ports, the unit
 * tests fail). Pages are NOT listed: they are read from each site's built
 * `dist/sitemap.xml`, so a new route is covered by every suite as soon as it is
 * built. The 404 page is added explicitly (it is, correctly, not in sitemaps).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));

export type SiteId = 'main' | 'charts' | 'storage' | 'nano' | 'terminal';
export type ProductId = Exclude<SiteId, 'main'>;

export interface Site {
  id: SiteId;
  /** Production domain, e.g. charts.jafari.tech. */
  domain: string;
  port: number;
  /** Local origin served by scripts/serve.mjs, e.g. http://localhost:5301 */
  origin: string;
  /** Production origin, e.g. https://charts.jafari.tech */
  productionOrigin: string;
  /** Short product name as it appears in navigation; null for the main site. */
  productName: string | null;
  distDir: string;
}

function site(id: SiteId, domain: string, port: number, productName: string | null): Site {
  return {
    id,
    domain,
    port,
    origin: `http://localhost:${port}`,
    productionOrigin: `https://${domain}`,
    productName,
    distDir: join(REPO_ROOT, 'apps', id, 'dist'),
  };
}

export const SITES: readonly Site[] = [
  site('main', 'jafari.tech', 5300, null),
  site('charts', 'charts.jafari.tech', 5301, 'Charts'),
  site('storage', 'storage.jafari.tech', 5302, 'Storage'),
  site('nano', 'nano.jafari.tech', 5303, 'Nano'),
  site('terminal', 'terminal.jafari.tech', 5304, 'Terminal'),
];

export const PRODUCT_SITES: readonly Site[] = SITES.filter((s) => s.productName !== null);

/** Reserved, planned platform services: must never be linked (ARCHITECTURE §6.7). */
export const PLANNED_SERVICE_DOMAINS = [
  'account.jafari.tech',
  'docs.jafari.tech',
  'status.jafari.tech',
] as const;

export function siteById(id: SiteId): Site {
  const found = SITES.find((s) => s.id === id);
  if (!found) throw new Error(`unknown site ${id}`);
  return found;
}

export type PageKind = 'page' | 'not-found';

export interface SitePage {
  site: Site;
  /** Path as it appears in the sitemap ("/" or "/about"); "/404" for the 404 page. */
  path: string;
  /** Local URL to open. */
  url: string;
  /** Production URL (canonical). */
  canonical: string;
  kind: PageKind;
  /** Short, stable label used in test titles: "charts /", "main /about". */
  label: string;
  /** File-name friendly id: "charts-home", "main-about". */
  slug: string;
}

const BUILD_HINT =
  'Build the sites first: `pnpm build:local` (cross-site links on localhost), see TESTING.md.';

function readDist(siteDef: Site, file: string): string {
  const path = join(siteDef.distDir, file);
  if (!existsSync(path)) {
    throw new Error(`${path} is missing. ${BUILD_HINT}`);
  }
  return readFileSync(path, 'utf8');
}

function decodeXml(value: string): string {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

/** Raw <loc> values of a site's built sitemap. */
export function sitemapLocs(siteDef: Site): string[] {
  const xml = readDist(siteDef, 'sitemap.xml');
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => decodeXml(m[1]!));
}

export function slugFor(siteDef: Site, path: string): string {
  const tail = path === '/' ? 'home' : path.replace(/^\/|\/$/g, '').replace(/[^a-zA-Z0-9]+/g, '-');
  return `${siteDef.id}-${tail}`;
}

function makePage(siteDef: Site, path: string, kind: PageKind): SitePage {
  return {
    site: siteDef,
    path,
    url: `${siteDef.origin}${path}`,
    canonical: path === '/' ? `${siteDef.productionOrigin}/` : `${siteDef.productionOrigin}${path}`,
    kind,
    label: `${siteDef.id} ${path}`,
    slug: slugFor(siteDef, path),
  };
}

/** Pages listed in a site's sitemap, mapped to the local server. */
export function sitemapPages(siteDef: Site): SitePage[] {
  const seen = new Set<string>();
  const pages: SitePage[] = [];
  for (const loc of sitemapLocs(siteDef)) {
    let path: string;
    try {
      path = new URL(loc).pathname;
    } catch {
      // An unparsable <loc> is reported by seo.spec.ts; keep it out of page discovery.
      continue;
    }
    if (seen.has(path)) continue;
    seen.add(path);
    pages.push(makePage(siteDef, path, 'page'));
  }
  return pages;
}

export function notFoundPage(siteDef: Site): SitePage {
  // Make sure the build produced it; a missing 404.html is a build failure.
  readDist(siteDef, '404.html');
  return makePage(siteDef, '/404', 'not-found');
}

/** Every indexable page of every site (from the sitemaps). */
export const SITEMAP_PAGES: readonly SitePage[] = SITES.flatMap(sitemapPages);

/** Sitemap pages plus each site's 404 page: what layout/a11y/visual suites cover. */
export const ALL_PAGES: readonly SitePage[] = SITES.flatMap((s) => [
  ...sitemapPages(s),
  notFoundPage(s),
]);

export const HOME_PAGES: readonly SitePage[] = SITES.map((s) => makePage(s, '/', 'page'));

/** <title> of the built 404 page, to recognise it when served for unknown paths. */
export function notFoundTitle(siteDef: Site): string {
  const html = readDist(siteDef, '404.html');
  const match = html.match(/<title>([^<]*)<\/title>/);
  if (!match) throw new Error(`${siteDef.id}: dist/404.html has no <title>`);
  return match[1]!
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

/** Site served at a local origin (http://localhost:530x) or a production origin. */
export function siteForUrl(url: string | URL): Site | null {
  let parsed: URL;
  try {
    parsed = typeof url === 'string' ? new URL(url) : url;
  } catch {
    return null;
  }
  const local = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  return (
    SITES.find((s) => (local ? Number(parsed.port) === s.port : parsed.hostname === s.domain)) ??
    null
  );
}

/** True for any origin of the ecosystem: local preview servers or *.jafari.tech. */
export function isFirstParty(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol === 'data:' || parsed.protocol === 'blob:') return true;
  if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
    return SITES.some((s) => Number(parsed.port) === s.port);
  }
  return parsed.hostname === 'jafari.tech' || parsed.hostname.endsWith('.jafari.tech');
}

/** Map a production URL of one of the five sites to the local server (null if not ours). */
export function toLocalUrl(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const target = SITES.find((s) => parsed.hostname === s.domain);
  if (!target) return null;
  return `${target.origin}${parsed.pathname}${parsed.search}`;
}

/** A path that certainly does not exist (random per call; keep it out of test titles). */
export function unknownPath(): string {
  return `/qa-missing-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
