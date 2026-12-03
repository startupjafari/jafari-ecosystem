/**
 * Shared Playwright fixtures.
 *
 * `guard` is an AUTO fixture: every e2e test fails when, on any page it opened,
 *   - the console prints an error (`console.error`, React hydration errors, CSP, …),
 *   - an uncaught exception or unhandled rejection happens (`pageerror`),
 *   - a first-party request (any of the five sites, local or *.jafari.tech) fails
 *     at network level or answers with HTTP status >= 400.
 *
 * Nothing is allowed silently. A test that *intends* a failing response (e.g. it
 * opens an unknown URL to see the 404 page) must call `guard.expectStatus(url,
 * 404, reason)`, which allows exactly that response and the browser's matching
 * "Failed to load resource" console line — nothing else.
 */
import {
  test as base,
  expect,
  type ConsoleMessage,
  type Page,
  type Request,
} from '@playwright/test';
import { isFirstParty } from './sites';

interface ExpectedStatus {
  url: string;
  status: number;
  /** Why the failing response is intended; shown in code review, not at runtime. */
  reason: string;
}

export class QualityGuard {
  readonly problems: string[] = [];
  private readonly expected: ExpectedStatus[] = [];
  private readonly watched = new WeakSet<Page>();
  /** Start times of main-frame navigations, per page (performance.now() of this process). */
  private readonly navigations = new WeakMap<Page, number[]>();
  /** When each request was issued (same clock). */
  private readonly issued = new WeakMap<Request, number>();

  /**
   * Explicitly expect one first-party response with this status (and the
   * browser's console line about it). Use only for deliberate negative tests.
   */
  expectStatus(url: string, status: number, reason: string): void {
    this.expected.push({ url, status, reason });
  }

  private isExpected(url: string, status: number): boolean {
    return this.expected.some((e) => e.url === url && e.status === status);
  }

  private consoleIsExpected(message: ConsoleMessage): boolean {
    const { url } = message.location();
    // Chromium: "Failed to load resource: the server responded with a status of 404 (Not Found)"
    return this.expected.some(
      (e) =>
        e.url === url &&
        message.text().includes('Failed to load resource') &&
        message.text().includes(String(e.status)),
    );
  }

  /** Start watching a page (the default `page` is watched automatically). */
  watch(page: Page): void {
    if (this.watched.has(page)) return;
    this.watched.add(page);
    this.navigations.set(page, []);

    page.on('console', (message) => {
      if (message.type() !== 'error') return;
      if (this.consoleIsExpected(message)) return;
      const { url, lineNumber } = message.location();
      this.problems.push(
        `console.error on ${page.url()}: ${message.text()}${url ? ` (at ${url}:${lineNumber})` : ''}`,
      );
    });

    page.on('pageerror', (error) => {
      this.problems.push(`uncaught exception on ${page.url()}: ${error.name}: ${error.message}`);
    });

    page.on('request', (request) => {
      const now = performance.now();
      this.issued.set(request, now);
      if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
        this.navigations.get(page)?.push(now);
      }
    });

    page.on('response', (response) => {
      const url = response.url();
      const status = response.status();
      if (status < 400 || !isFirstParty(url)) return;
      if (this.isExpected(url, status)) return;
      this.problems.push(
        `HTTP ${status} for first-party ${response.request().resourceType()} ${url} (page ${page.url()})`,
      );
    });

    page.on('requestfailed', (request) => {
      if (!isFirstParty(request.url())) return;
      if (this.supersededByNavigation(page, request)) return;
      this.problems.push(
        `request failed: ${request.resourceType()} ${request.url()} — ${request.failure()?.errorText ?? 'unknown error'} (page ${page.url()})`,
      );
    });
  }

  /**
   * ALLOWED ON PURPOSE: when the page navigates away (a link click, a reload),
   * the browser cancels in-flight subresource requests with net::ERR_ABORTED /
   * NS_BINDING_ABORTED. That is not a site defect, so such a failure is ignored
   * only if a main-frame navigation started after the request did.
   */
  private supersededByNavigation(page: Page, request: Request): boolean {
    const error = request.failure()?.errorText ?? '';
    if (!/ERR_ABORTED|NS_BINDING_ABORTED|cancelled/i.test(error)) return false;
    const started = this.issued.get(request);
    if (started === undefined) return false;
    const navigations = this.navigations.get(page) ?? [];
    return navigations.some((time) => time > started);
  }
}

export const test = base.extend<{ guard: QualityGuard }>({
  guard: [
    async ({ page }, provide, testInfo) => {
      const guard = new QualityGuard();
      guard.watch(page);
      page.context().on('page', (popup) => guard.watch(popup));
      await provide(guard);
      if (guard.problems.length > 0) {
        await testInfo.attach('quality-guard.txt', {
          body: guard.problems.join('\n'),
          contentType: 'text/plain',
        });
        throw new Error(
          `Quality guard found ${guard.problems.length} problem(s):\n  - ${guard.problems.join('\n  - ')}`,
        );
      }
    },
    { auto: true },
  ],
});

export { expect };
