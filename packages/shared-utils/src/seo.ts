import { canonicalUrl, type SiteId } from './sites';

export interface PageMeta {
  /** Full document title. */
  title: string;
  /** 120–160 characters. */
  description: string;
  /** Path on the site, starting with "/". */
  path: string;
  /** Path of the social preview image on the same site (1200×630 PNG). */
  ogImage?: string;
  ogType?: 'website' | 'article';
  /** Exclude from sitemap and add noindex (e.g. the 404 page). */
  noindex?: boolean;
  /** JSON-LD objects rendered as <script type="application/ld+json">. */
  jsonLd?: readonly Record<string, unknown>[];
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** JSON safe to inline inside a <script> element. */
export function safeJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .split(String.fromCharCode(0x2028))
    .join('\\u2028')
    .split(String.fromCharCode(0x2029))
    .join('\\u2029');
}

export interface HeadOptions {
  site: SiteId;
  siteName: string;
  /** Theme colour for the browser UI (dark background). */
  themeColor?: string;
}

/** Renders the per-page <head> tags. Inserted at build time by the prerenderer. */
export function renderHead(meta: PageMeta, options: HeadOptions): string {
  const url = canonicalUrl(options.site, meta.path);
  const image = canonicalUrl(options.site, meta.ogImage ?? '/og.png');
  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    meta.noindex ? '<meta name="robots" content="noindex" />' : '',
    `<meta property="og:type" content="${meta.ogType ?? 'website'}" />`,
    `<meta property="og:site_name" content="${escapeHtml(options.siteName)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    ...(meta.jsonLd ?? []).map(
      (data) => `<script type="application/ld+json">${safeJson(data)}</script>`,
    ),
  ];
  return tags.filter(Boolean).join('\n    ');
}
