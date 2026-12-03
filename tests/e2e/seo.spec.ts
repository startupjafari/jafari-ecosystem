/**
 * SEO and social metadata of the SERVED HTML (JavaScript disabled — what crawlers see):
 *  - unique <title> and meta description per page across all five sites, description 50–170 chars;
 *  - canonical = https://<domain><path> (the sitemap <loc>), og:url = canonical;
 *  - og:title/description/url/image, og:image is an existing 1200×630 PNG; twitter card;
 *  - JSON-LD blocks parse and declare @context/@type;
 *  - robots.txt and sitemap.xml are valid and point at production domains;
 *  - the 404 page (and unknown paths) carry noindex.
 * Viewport-independent: desktop project only.
 */
import { type APIRequestContext, type Page } from '@playwright/test';
import { expect, test } from './support/fixtures';
import {
  notFoundPage,
  SITEMAP_PAGES,
  sitemapLocs,
  SITES,
  toLocalUrl,
  type SitePage,
} from './support/sites';

const DESCRIPTION_MIN = 50;
const DESCRIPTION_MAX = 170;
const OG_IMAGE = { width: 1200, height: 630 };

test.use({ javaScriptEnabled: false });

interface Head {
  title: string;
  description: string | null;
  canonical: string[];
  robots: string | null;
  lang: string;
  viewport: string | null;
  meta: Record<string, string>;
  jsonLd: string[];
}

async function readHead(page: Page, target: SitePage): Promise<Head> {
  const response = await page.goto(target.url, { waitUntil: 'domcontentloaded' });
  expect(response?.status(), `${target.url} status`).toBe(200);
  return page.evaluate(() => {
    const meta: Record<string, string> = {};
    for (const el of document.head.querySelectorAll<HTMLMetaElement>(
      'meta[property], meta[name]',
    )) {
      const key = el.getAttribute('property') ?? el.getAttribute('name')!;
      meta[key] = el.content;
    }
    return {
      title: document.title,
      description:
        document.head.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ?? null,
      canonical: [...document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]')].map(
        (l) => l.getAttribute('href') ?? '',
      ),
      robots: document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content ?? null,
      lang: document.documentElement.lang,
      viewport:
        document.head.querySelector<HTMLMetaElement>('meta[name="viewport"]')?.content ?? null,
      meta,
      jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map(
        (s) => s.textContent ?? '',
      ),
    };
  });
}

/** Width and height from a PNG's IHDR chunk, or null when the bytes are not a PNG. */
function pngSize(bytes: Buffer): { width: number; height: number } | null {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(signature)) return null;
  if (bytes.subarray(12, 16).toString('ascii') !== 'IHDR') return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

const imageCache = new Map<string, Promise<string | null>>();

/** Returns a problem description, or null when the og:image is a valid 1200×630 PNG. */
function checkOgImage(request: APIRequestContext, url: string): Promise<string | null> {
  let pending = imageCache.get(url);
  if (!pending) {
    pending = (async () => {
      const local = toLocalUrl(url);
      if (!local) return `og:image ${url} is not on a JAFARI site`;
      const res = await request.get(local, { failOnStatusCode: false });
      if (res.status() !== 200) return `og:image ${url} → HTTP ${res.status()}`;
      const type = res.headers()['content-type'] ?? '';
      if (!type.startsWith('image/png')) return `og:image ${url} has content-type ${type}`;
      const size = pngSize(await res.body());
      if (!size) return `og:image ${url} is not a PNG file`;
      if (size.width !== OG_IMAGE.width || size.height !== OG_IMAGE.height) {
        return `og:image ${url} is ${size.width}×${size.height}, expected ${OG_IMAGE.width}×${OG_IMAGE.height}`;
      }
      return null;
    })();
    imageCache.set(url, pending);
  }
  return pending;
}

// Soft assertions: one run reports every missing/invalid field of a page, not just the first.
for (const target of SITEMAP_PAGES) {
  test(`${target.label} metadata`, async ({ page, request }) => {
    const head = await readHead(page, target);

    expect.soft(head.title.trim(), '<title>').not.toBe('');
    expect.soft(head.title, 'title names the brand').toContain('JAFARI');
    expect.soft(head.description, 'meta description').not.toBeNull();
    const description = head.description ?? '';
    expect
      .soft(description.length, `description length ${description.length} ("${description}")`)
      .toBeGreaterThanOrEqual(DESCRIPTION_MIN);
    expect
      .soft(description.length, `description length ${description.length}`)
      .toBeLessThanOrEqual(DESCRIPTION_MAX);
    expect.soft(head.lang, '<html lang>').not.toBe('');
    expect.soft(head.viewport, 'meta viewport').toContain('width=device-width');
    expect.soft(head.robots ?? '', 'indexable pages carry no noindex').not.toMatch(/noindex/i);

    expect.soft(head.canonical, 'exactly one canonical link').toHaveLength(1);
    expect.soft(head.canonical[0], 'canonical is the production URL').toBe(target.canonical);

    expect.soft(head.meta['og:title'], 'og:title').toBeTruthy();
    expect.soft(head.meta['og:description'], 'og:description').toBeTruthy();
    expect.soft(head.meta['og:url'], 'og:url equals canonical').toBe(target.canonical);
    expect.soft(head.meta['og:type'], 'og:type').toMatch(/^(website|article)$/);
    expect.soft(head.meta['og:site_name'], 'og:site_name').toBeTruthy();
    expect.soft(head.meta['og:image'], 'og:image').toBeTruthy();
    expect.soft(head.meta['og:image:width']).toBe(String(OG_IMAGE.width));
    expect.soft(head.meta['og:image:height']).toBe(String(OG_IMAGE.height));
    expect.soft(head.meta['twitter:card'], 'twitter:card').toBe('summary_large_image');
    expect.soft(head.meta['twitter:title'], 'twitter:title').toBeTruthy();
    expect.soft(head.meta['twitter:description'], 'twitter:description').toBeTruthy();
    expect.soft(head.meta['twitter:image'], 'twitter:image').toBeTruthy();

    const imageProblem = await checkOgImage(request, head.meta['og:image'] ?? '');
    expect.soft(imageProblem, 'og:image is an existing 1200×630 PNG').toBeNull();

    for (const [index, block] of head.jsonLd.entries()) {
      let data: unknown;
      expect
        .soft(
          () => {
            data = JSON.parse(block);
          },
          `JSON-LD block #${index + 1} parses`,
        )
        .not.toThrow();
      const items = Array.isArray(data) ? data : [data];
      for (const item of items as Record<string, unknown>[]) {
        expect
          .soft(String(item['@context'] ?? ''), 'JSON-LD @context')
          .toMatch(/^https?:\/\/schema\.org\/?$/);
        expect.soft(item['@type'], 'JSON-LD @type').toBeTruthy();
      }
    }
  });
}

test('titles and descriptions are unique across all sites', async ({ page }) => {
  const titles = new Map<string, string[]>();
  const descriptions = new Map<string, string[]>();
  for (const target of SITEMAP_PAGES) {
    const head = await readHead(page, target);
    titles.set(head.title, [...(titles.get(head.title) ?? []), target.label]);
    const description = head.description ?? '';
    descriptions.set(description, [...(descriptions.get(description) ?? []), target.label]);
  }
  const duplicates = (map: Map<string, string[]>) =>
    [...map.entries()]
      .filter(([, pages]) => pages.length > 1)
      .map(([value, pages]) => `"${value}" on ${pages.join(', ')}`);
  expect(duplicates(titles), 'duplicate <title>').toEqual([]);
  expect(duplicates(descriptions), 'duplicate meta description').toEqual([]);
});

for (const site of SITES) {
  test.describe(`${site.id} crawl files`, () => {
    test('robots.txt allows crawling and points at the production sitemap', async ({ request }) => {
      const res = await request.get(`${site.origin}/robots.txt`);
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type'] ?? '').toContain('text/plain');
      const body = await res.text();
      expect(body).toMatch(/^User-agent:\s*\*\s*$/m);
      expect(body, 'robots.txt does not block the whole site').not.toMatch(/^Disallow:\s*\/\s*$/m);
      expect(body).toContain(`Sitemap: ${site.productionOrigin}/sitemap.xml`);
      const sitemapLines = body.match(/^Sitemap:.*$/gm) ?? [];
      for (const line of sitemapLines) {
        expect(line, 'every Sitemap: line is a production URL').toMatch(
          new RegExp(`^Sitemap: ${site.productionOrigin.replace(/\./g, '\\.')}/`),
        );
      }
    });

    test('sitemap.xml is valid and lists production URLs only', async ({ request }) => {
      const res = await request.get(`${site.origin}/sitemap.xml`);
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type'] ?? '').toMatch(/xml/);
      const xml = await res.text();
      expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), 'XML declaration').toBe(
        true,
      );
      expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
      expect(xml.trim().endsWith('</urlset>')).toBe(true);
      const urlBlocks = xml.match(/<url>[\s\S]*?<\/url>/g) ?? [];
      const locs = sitemapLocs(site);
      expect(locs.length, 'sitemap lists at least the home page').toBeGreaterThan(0);
      expect(urlBlocks.length, 'one <loc> per <url>').toBe(locs.length);
      expect(new Set(locs).size, 'no duplicate <loc>').toBe(locs.length);
      expect(locs, 'home page is listed').toContain(`${site.productionOrigin}/`);
      for (const loc of locs) {
        expect(loc, 'production https URL of this site').toMatch(
          new RegExp(`^${site.productionOrigin.replace(/\./g, '\\.')}/`),
        );
        expect(loc, '404 is never listed').not.toMatch(/\/404(\.html)?$/);
        expect(loc, 'no trailing slash except the root').toMatch(/(\.tech\/|[^/])$/);
      }
      for (const block of urlBlocks) {
        const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
        if (lastmod) expect(lastmod, 'lastmod is a W3C date').toMatch(/^\d{4}-\d{2}-\d{2}/);
      }
    });

    test('404 page carries noindex', async ({ page, guard }) => {
      const target = notFoundPage(site);
      guard.expectStatus(target.url, 404, 'the 404 page may answer 404');
      await page.goto(target.url, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      expect(
        await page.locator('meta[name="description"]').getAttribute('content'),
        '404 page still has a description',
      ).toBeTruthy();
    });
  });
}
