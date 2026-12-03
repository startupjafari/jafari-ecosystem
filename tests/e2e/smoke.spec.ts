/**
 * Smoke: every page in every sitemap loads, renders, and pulls in no broken assets.
 * The 404 page is served (with status 404) for /404 and for unknown paths.
 * Console errors, page errors and failed first-party requests fail any test
 * (see support/fixtures.ts).
 */
import { expect, test } from './support/fixtures';
import { openPage } from './support/helpers';
import {
  isFirstParty,
  notFoundPage,
  notFoundTitle,
  SITEMAP_PAGES,
  SITES,
  siteForUrl,
  toLocalUrl,
  unknownPath,
} from './support/sites';

/**
 * Third-party hosts the pages may load resources from at runtime. Empty on
 * purpose: the sites are self-contained (fonts and libraries are bundled), and
 * any tracker/CDN would be a privacy change that needs an explicit decision.
 */
const ALLOWED_THIRD_PARTY_HOSTS: readonly string[] = [];

for (const target of SITEMAP_PAGES) {
  test.describe(target.label, () => {
    test('returns 200 and renders an <h1>', async ({ page, guard }) => {
      const thirdParty: string[] = [];
      page.on('request', (request) => {
        const url = request.url();
        if (isFirstParty(url)) return;
        const host = new URL(url).hostname;
        if (!ALLOWED_THIRD_PARTY_HOSTS.includes(host)) thirdParty.push(url);
      });

      const response = await openPage(page, target, guard);
      expect(response, 'navigation response').not.toBeNull();
      expect(response!.status(), `${target.url} status`).toBe(200);
      expect(response!.headers()['content-type'] ?? '').toContain('text/html');

      await expect(page.locator('h1').first(), 'page renders an <h1>').toBeVisible();
      await expect(page.locator('main#main'), 'page has <main id="main">').toHaveCount(1);
      expect(
        await page.evaluate(() => document.documentElement.dataset.site),
        'html[data-site] identifies the site',
      ).toBe(target.site.id);
      expect(thirdParty, 'requests to third-party hosts').toEqual([]);
    });

    test('has no broken images or icons', async ({ page, guard, request }) => {
      await openPage(page, target, guard);

      // Every <img>: force lazy images to load, then require real pixels.
      const images = await page.evaluate(async () => {
        const all = [...document.querySelectorAll('img')];
        for (const img of all) img.loading = 'eager';
        await Promise.all(
          all.map((img) =>
            img.complete
              ? null
              : new Promise((resolve) => {
                  img.addEventListener('load', resolve, { once: true });
                  img.addEventListener('error', resolve, { once: true });
                  setTimeout(resolve, 5000);
                }),
          ),
        );
        return all.map((img) => ({
          src: img.currentSrc || img.src,
          complete: img.complete,
          naturalWidth: img.naturalWidth,
          alt: img.getAttribute('alt'),
        }));
      });
      const broken = images.filter((img) => !img.complete || img.naturalWidth === 0);
      expect(broken, 'images that did not load (naturalWidth 0)').toEqual([]);

      // Icons and social images declared in <head> that live on this site.
      const assets = await page.evaluate(() => {
        const out: { kind: string; href: string }[] = [];
        for (const link of document.querySelectorAll<HTMLLinkElement>(
          'link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="mask-icon"], link[rel="manifest"]',
        )) {
          out.push({ kind: `link[rel=${link.rel}]`, href: link.href });
        }
        for (const meta of document.querySelectorAll<HTMLMetaElement>(
          'meta[property="og:image"], meta[name="twitter:image"]',
        )) {
          out.push({ kind: meta.getAttribute('property') ?? meta.name, href: meta.content });
        }
        return out;
      });
      expect(
        assets.some((a) => a.kind.includes('icon')),
        'page declares a favicon (<link rel="icon">)',
      ).toBe(true);

      const failures: string[] = [];
      for (const asset of assets) {
        const owner = siteForUrl(asset.href);
        if (owner && owner.id !== target.site.id) {
          failures.push(`${asset.kind} ${asset.href} points at another site (${owner.id})`);
          continue;
        }
        if (!owner) continue; // external assets are reported by the links/seo suites
        const local = toLocalUrl(asset.href) ?? asset.href;
        const res = await request.get(local, { failOnStatusCode: false });
        const type = res.headers()['content-type'] ?? '';
        if (res.status() !== 200)
          failures.push(`${asset.kind} ${asset.href} → HTTP ${res.status()}`);
        else if (asset.kind !== 'link[rel=manifest]' && !type.startsWith('image/')) {
          failures.push(`${asset.kind} ${asset.href} → content-type ${type}, expected image/*`);
        }
      }
      expect(failures, 'head icons / social images').toEqual([]);
    });
  });
}

for (const site of SITES) {
  test.describe(`${site.id} 404`, () => {
    const title = notFoundTitle(site);

    test('/404 serves the 404 page with status 404', async ({ page, guard }) => {
      const target = notFoundPage(site);
      guard.expectStatus(target.url, 404, 'the 404 page itself must answer 404');
      const response = await page.goto(target.url, { waitUntil: 'load' });
      expect(response!.status(), `${target.url} status`).toBe(404);
      await expect(page).toHaveTitle(title);
      await expect(page.locator('h1').first()).toBeVisible();
    });

    test('unknown path serves the 404 page with status 404', async ({ page, guard }) => {
      const url = `${site.origin}${unknownPath()}`;
      guard.expectStatus(url, 404, 'deliberately requesting a page that does not exist');
      const response = await page.goto(url, { waitUntil: 'load' });
      await page.waitForLoadState('networkidle');
      expect(response!.status(), `${url} status`).toBe(404);
      await expect(page, 'the 404 page is served for unknown paths').toHaveTitle(title);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      // Hydration must render the 404 route too (no client-side mismatch → console errors).
      expect(await page.evaluate(() => document.documentElement.dataset.site)).toBe(site.id);
    });
  });
}
