/**
 * Performance budgets for every home page (desktop and mobile projects).
 *
 * Measured on the local static server (no compression, no CDN, no throttling):
 *  - bytes by type from the actual responses of the initial load (until network idle, no
 *    interaction). "gzip" sizes are computed here with zlib level 6 — what a typical static
 *    host would send; fonts and images are counted as served (already compressed formats);
 *  - LCP and CLS from PerformanceObserver (Chromium), CLS as the largest session window;
 *  - FCP, TTFB, DOMContentLoaded and load from Navigation/Paint Timing.
 * Results: test-results/perf.json (merged by support/global-teardown.ts).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { type Response } from '@playwright/test';
import { expect, test } from './support/fixtures';
import { openPage } from './support/helpers';
import { PERF_DIR } from './support/perf-paths';
import { HOME_PAGES } from './support/sites';

// ---- Budgets (per home page, initial load) --------------------------------
/** JavaScript, gzip-compressed bytes. */
const BUDGET_JS_GZIP_BYTES = 200 * 1024;
/** CSS, gzip-compressed bytes. */
const BUDGET_CSS_GZIP_BYTES = 50 * 1024;
/** Web fonts as served (woff2). */
const BUDGET_FONT_BYTES = 150 * 1024;
/** Images loaded initially (above the fold / not lazy). */
const BUDGET_IMAGE_BYTES = 500 * 1024;
/** Everything, compressible types gzip-compressed. */
const BUDGET_TOTAL_BYTES = 1024 * 1024;
/** Largest Contentful Paint on localhost. */
const BUDGET_LCP_MS = 2500;
/** Cumulative Layout Shift (largest session window). */
const BUDGET_CLS = 0.1;
// ---------------------------------------------------------------------------

type ResourceKind = 'html' | 'js' | 'css' | 'font' | 'image' | 'other';

interface ResourceRecord {
  url: string;
  kind: ResourceKind;
  bytes: number;
  gzipBytes: number;
}

function kindOf(response: Response): ResourceKind {
  const type = response.headers()['content-type'] ?? '';
  const resourceType = response.request().resourceType();
  if (resourceType === 'document' || type.includes('text/html')) return 'html';
  if (resourceType === 'script' || type.includes('javascript')) return 'js';
  if (resourceType === 'stylesheet' || type.includes('text/css')) return 'css';
  if (resourceType === 'font' || type.startsWith('font/')) return 'font';
  if (resourceType === 'image' || type.startsWith('image/')) return 'image';
  return 'other';
}

const COMPRESSIBLE: ReadonlySet<ResourceKind> = new Set(['html', 'js', 'css', 'other']);

test.describe('performance', () => {
  test.skip(
    ({ browserName }) => browserName !== 'chromium',
    'LCP/CLS observers are Chromium-specific',
  );

  for (const home of HOME_PAGES) {
    test(`${home.site.id} home page budgets`, async ({ page, guard }, testInfo) => {
      await page.addInitScript(() => {
        const store = window as unknown as {
          __qaLcp: number;
          __qaShifts: { value: number; time: number }[];
        };
        store.__qaLcp = 0;
        store.__qaShifts = [];
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) store.__qaLcp = entry.startTime;
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & {
            value: number;
            hadRecentInput: boolean;
          })[]) {
            if (!entry.hadRecentInput) {
              store.__qaShifts.push({ value: entry.value, time: entry.startTime });
            }
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });

      const responses: Response[] = [];
      page.on('response', (response) => responses.push(response));

      await openPage(page, home, guard);
      await page.waitForTimeout(1000); // let late layout shifts and the final LCP candidate land

      const resources: ResourceRecord[] = [];
      for (const response of responses) {
        if (response.status() !== 200) continue;
        let body: Buffer;
        try {
          body = await response.body();
        } catch {
          continue; // redirects / bodies the browser discarded
        }
        const kind = kindOf(response);
        resources.push({
          url: response.url(),
          kind,
          bytes: body.length,
          gzipBytes: COMPRESSIBLE.has(kind) ? gzipSync(body, { level: 6 }).length : body.length,
        });
      }

      const metrics = await page.evaluate(() => {
        const store = window as unknown as {
          __qaLcp: number;
          __qaShifts: { value: number; time: number }[];
        };
        // CLS = largest session window (gap < 1 s, window ≤ 5 s), as defined by web-vitals.
        let cls = 0;
        let windowValue = 0;
        let windowStart = 0;
        let previous = 0;
        for (const shift of store.__qaShifts) {
          if (windowValue > 0 && shift.time - previous < 1000 && shift.time - windowStart < 5000) {
            windowValue += shift.value;
          } else {
            windowValue = shift.value;
            windowStart = shift.time;
          }
          previous = shift.time;
          cls = Math.max(cls, windowValue);
        }
        const nav = performance.getEntriesByType('navigation')[0] as
          PerformanceNavigationTiming | undefined;
        const fcp = performance.getEntriesByName('first-contentful-paint')[0];
        return {
          lcpMs: Math.round(store.__qaLcp),
          cls: Number(cls.toFixed(4)),
          fcpMs: fcp ? Math.round(fcp.startTime) : null,
          ttfbMs: nav ? Math.round(nav.responseStart) : null,
          domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
          loadMs: nav ? Math.round(nav.loadEventEnd) : null,
        };
      });

      const sum = (kind: ResourceKind, field: 'bytes' | 'gzipBytes') =>
        resources.filter((r) => r.kind === kind).reduce((total, r) => total + r[field], 0);
      const totals = {
        jsBytes: sum('js', 'bytes'),
        jsGzipBytes: sum('js', 'gzipBytes'),
        cssBytes: sum('css', 'bytes'),
        cssGzipBytes: sum('css', 'gzipBytes'),
        fontBytes: sum('font', 'bytes'),
        imageBytes: sum('image', 'bytes'),
        htmlGzipBytes: sum('html', 'gzipBytes'),
        totalGzipBytes: resources.reduce((total, r) => total + r.gzipBytes, 0),
        requests: resources.length,
      };

      const record = {
        project: testInfo.project.name,
        site: home.site.id,
        url: home.url,
        viewport: page.viewportSize(),
        metrics,
        totals,
        budgets: {
          jsGzipBytes: BUDGET_JS_GZIP_BYTES,
          cssGzipBytes: BUDGET_CSS_GZIP_BYTES,
          fontBytes: BUDGET_FONT_BYTES,
          imageBytes: BUDGET_IMAGE_BYTES,
          totalGzipBytes: BUDGET_TOTAL_BYTES,
          lcpMs: BUDGET_LCP_MS,
          cls: BUDGET_CLS,
        },
        resources,
      };
      mkdirSync(PERF_DIR, { recursive: true });
      writeFileSync(
        join(PERF_DIR, `${testInfo.project.name}__${home.site.id}.json`),
        `${JSON.stringify(record, null, 2)}\n`,
      );
      await testInfo.attach('perf.json', {
        body: JSON.stringify(record, null, 2),
        contentType: 'application/json',
      });

      const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;
      expect
        .soft(totals.jsGzipBytes, `initial JS ${kb(totals.jsGzipBytes)} gzip`)
        .toBeLessThanOrEqual(BUDGET_JS_GZIP_BYTES);
      expect
        .soft(totals.cssGzipBytes, `CSS ${kb(totals.cssGzipBytes)} gzip`)
        .toBeLessThanOrEqual(BUDGET_CSS_GZIP_BYTES);
      expect
        .soft(totals.fontBytes, `fonts ${kb(totals.fontBytes)}`)
        .toBeLessThanOrEqual(BUDGET_FONT_BYTES);
      expect
        .soft(totals.imageBytes, `images ${kb(totals.imageBytes)}`)
        .toBeLessThanOrEqual(BUDGET_IMAGE_BYTES);
      expect
        .soft(totals.totalGzipBytes, `total transfer ${kb(totals.totalGzipBytes)}`)
        .toBeLessThanOrEqual(BUDGET_TOTAL_BYTES);
      expect.soft(metrics.lcpMs, 'LCP was observed').toBeGreaterThan(0);
      expect.soft(metrics.lcpMs, `LCP ${metrics.lcpMs} ms`).toBeLessThan(BUDGET_LCP_MS);
      expect.soft(metrics.cls, `CLS ${metrics.cls}`).toBeLessThan(BUDGET_CLS);
    });
  }
});
