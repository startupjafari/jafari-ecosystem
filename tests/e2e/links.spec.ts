/**
 * Links: every <a href> on every page.
 *  - same-site and cross-site (ecosystem) links resolve with 200, and #anchors exist on the target;
 *  - external links go only to allow-listed hosts, over https, and target=_blank carries rel=noopener;
 *  - nothing links to the planned services (account/docs/status.jafari.tech, ARCHITECTURE §6.7);
 *  - no mailto:/tel: links unless documented below (no contact addresses exist, PROJECT_DISCOVERY §4.7);
 *  - in a local build no link hard-codes a production ecosystem URL (use siteUrl()).
 *
 * The link inventory does not depend on the viewport, so it runs once (desktop project;
 * see testIgnore in playwright.config.ts).
 */
import { type APIRequestContext } from '@playwright/test';
import { expect, test } from './support/fixtures';
import { escapeRegExp, openPage } from './support/helpers';
import { PLANNED_SERVICE_DOMAINS, SITEMAP_PAGES, siteForUrl, SITES } from './support/sites';

/** External hosts the sites may link to. Add a host only after reviewing why it is needed. */
const ALLOWED_EXTERNAL_HOSTS: readonly string[] = [
  'github.com', // product repositories, docs and releases (github.com/startupjafari/*)
  'www.npmjs.com', // @startupjafari/charts package page
  'npmjs.com',
];

/**
 * mailto:/tel: links that are documented and real. None exist today
 * (PROJECT_DISCOVERY.md §4.7: "No contact addresses exist in any repo").
 */
const DOCUMENTED_CONTACT_LINKS: readonly string[] = [];

interface Anchor {
  raw: string;
  href: string;
  target: string;
  rel: string;
  text: string;
}

interface Fetched {
  status: number;
  html: string;
}

/** Per-worker cache: each URL is fetched once however many pages link to it. */
const fetchCache = new Map<string, Promise<Fetched>>();

function fetchPage(request: APIRequestContext, url: string): Promise<Fetched> {
  const key = url.split('#')[0]!;
  let pending = fetchCache.get(key);
  if (!pending) {
    pending = request.get(key, { failOnStatusCode: false, maxRedirects: 0 }).then(async (res) => ({
      status: res.status(),
      html: (res.headers()['content-type'] ?? '').includes('text/html') ? await res.text() : '',
    }));
    fetchCache.set(key, pending);
  }
  return pending;
}

function hasAnchor(html: string, id: string): boolean {
  const pattern = new RegExp(`\\s(?:id|name)=["']${escapeRegExp(id)}["']`);
  return pattern.test(html);
}

test.describe('links', () => {
  for (const target of SITEMAP_PAGES) {
    test(`${target.label}`, async ({ page, guard, request }) => {
      await openPage(page, target, guard);
      const anchors: Anchor[] = await page.locator('a').evaluateAll((elements) =>
        elements.map((el) => {
          const a = el as HTMLAnchorElement;
          return {
            raw: a.getAttribute('href') ?? '',
            href: a.href,
            target: a.getAttribute('target') ?? '',
            rel: a.getAttribute('rel') ?? '',
            text: (a.textContent ?? '').trim().slice(0, 60) || a.getAttribute('aria-label') || '',
          };
        }),
      );

      const problems: string[] = [];
      const contactLinks: string[] = [];
      const pageUrl = new URL(page.url());

      for (const a of anchors) {
        const where = `"${a.text}" href="${a.raw}"`;
        if (!a.raw.trim()) {
          problems.push(`${where}: <a> without href (use a <button> for actions)`);
          continue;
        }
        if (a.raw.trim() === '#') {
          problems.push(`${where}: placeholder href="#"`);
          continue;
        }
        if (/^\s*javascript:/i.test(a.raw)) {
          problems.push(`${where}: javascript: URL`);
          continue;
        }
        if (/^(mailto|tel):/i.test(a.raw)) {
          if (!DOCUMENTED_CONTACT_LINKS.includes(a.raw)) contactLinks.push(where);
          continue;
        }

        let url: URL;
        try {
          url = new URL(a.href);
        } catch {
          problems.push(`${where}: unparsable URL`);
          continue;
        }

        if (PLANNED_SERVICE_DOMAINS.some((d) => url.hostname === d)) {
          problems.push(
            `${where}: links to a planned service (${url.hostname}) — never link these`,
          );
          continue;
        }
        if (url.hostname === 'jafari.tech' || url.hostname.endsWith('.jafari.tech')) {
          const known = SITES.some((s) => s.domain === url.hostname);
          problems.push(
            known
              ? `${where}: hard-coded production URL in a local build — use siteUrl() so the link follows JAFARI_LINKS`
              : `${where}: unknown jafari.tech host ${url.hostname}`,
          );
          continue;
        }

        const ecosystemSite = siteForUrl(url);
        if (ecosystemSite) {
          const fetched = await fetchPage(request, url.href);
          if (fetched.status !== 200) {
            problems.push(`${where}: ${url.href} → HTTP ${fetched.status}`);
            continue;
          }
          if (url.hash && url.hash !== '#') {
            const id = decodeURIComponent(url.hash.slice(1));
            const samePage = url.origin === pageUrl.origin && url.pathname === pageUrl.pathname;
            const exists = samePage
              ? await page.evaluate(
                  (anchorId) =>
                    Boolean(
                      document.getElementById(anchorId) ??
                      document.getElementsByName(anchorId).item(0),
                    ),
                  id,
                )
              : hasAnchor(fetched.html, id);
            if (!exists) problems.push(`${where}: anchor #${id} does not exist on ${url.pathname}`);
          }
          continue;
        }

        if (url.protocol !== 'https:') {
          problems.push(`${where}: external link is not https`);
          continue;
        }
        if (!ALLOWED_EXTERNAL_HOSTS.includes(url.hostname)) {
          problems.push(`${where}: external host ${url.hostname} is not in the allow-list`);
        }
        if (a.target === '_blank' && !/\bnoopener\b/i.test(a.rel)) {
          problems.push(`${where}: target="_blank" without rel="noopener"`);
        }
      }

      // The same link often appears twice (header + footer): report it once, with a count.
      const counted = new Map<string, number>();
      for (const problem of problems) counted.set(problem, (counted.get(problem) ?? 0) + 1);
      const report = [...counted].map(([problem, n]) => (n > 1 ? `${problem} (×${n})` : problem));
      expect(report, `link problems on ${target.url}`).toEqual([]);
      expect(
        contactLinks,
        'mailto:/tel: links are not allowed unless documented (none exist)',
      ).toEqual([]);
    });
  }
});
