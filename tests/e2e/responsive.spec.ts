/**
 * Responsive layout at nine widths, for every page (sitemaps + 404).
 *  - no horizontal overflow, on load and after scrolling through the page (reveal animations
 *    that slide in from the side count) — offending elements are listed on failure;
 *  - the primary CTA is in the first viewport, or reachable in one tap (header link or menu).
 *
 * Widths ≤ 430 px use mobile emulation (meta viewport, touch). Chromium then widens
 * window.innerWidth to fit overflowing content, so overflow is measured against
 * documentElement.clientWidth (the layout viewport) as well.
 *
 * Runs in the desktop project only (widths are set here); see playwright.config.ts.
 */
import { type Page } from '@playwright/test';
import { expect, test } from './support/fixtures';
import { chrome, controlledRegion, openPage, scrollThrough } from './support/helpers';
import { ALL_PAGES, type SitePage } from './support/sites';

const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 375, height: 667 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
] as const;

const MOBILE_MAX_WIDTH = 430;

/**
 * Primary call to action: `[data-cta="primary"]` inside <main> (preferred, explicit), else the
 * first link/button styled as the design-system primary button (`bg-accent`).
 */
const PRIMARY_CTA = 'main [data-cta="primary"], main a.bg-accent, main button.bg-accent';

interface Overflow {
  scrollWidth: number;
  viewportWidth: number;
  offenders: string[];
}

async function measureOverflow(page: Page): Promise<Overflow> {
  return page.evaluate(() => {
    const describe = (el: Element): string => {
      const parts: string[] = [];
      let node: Element | null = el;
      while (node && parts.length < 4) {
        let part = node.tagName.toLowerCase();
        if (node.id) {
          parts.unshift(`${part}#${node.id}`);
          break;
        }
        const classes = (node.getAttribute('class') ?? '').trim().split(/\s+/).filter(Boolean);
        if (classes.length) part += `.${classes.slice(0, 3).join('.')}`;
        parts.unshift(part);
        node = node.parentElement;
      }
      return parts.join(' > ');
    };
    const doc = document.documentElement;
    const viewportWidth = Math.min(window.innerWidth, doc.clientWidth);
    const scrollWidth = doc.scrollWidth;
    const offenders: string[] = [];
    if (scrollWidth > viewportWidth) {
      const overflowing = new Set<Element>();
      for (const el of document.body.querySelectorAll('*')) {
        const style = getComputedStyle(el);
        if (style.position === 'fixed' || style.display === 'none') continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;
        if (rect.right <= viewportWidth + 0.5 && rect.left >= -0.5) continue;
        // Content inside a horizontally clipping/scrolling container does not widen the page.
        let clipped = false;
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
          if (getComputedStyle(p).overflowX !== 'visible') {
            clipped = true;
            break;
          }
        }
        if (!clipped) overflowing.add(el);
      }
      // Report where overflow starts: overflowing elements whose parent fits.
      for (const el of overflowing) {
        if (el.parentElement && overflowing.has(el.parentElement)) continue;
        const r = el.getBoundingClientRect();
        offenders.push(
          `${describe(el)} [left ${Math.round(r.left)}, right ${Math.round(r.right)}, width ${Math.round(r.width)}]`,
        );
        if (offenders.length >= 15) break;
      }
    }
    return { scrollWidth, viewportWidth, offenders };
  });
}

function overflowMessage(when: string, result: Overflow): string {
  return (
    `horizontal overflow ${when}: scrollWidth ${result.scrollWidth} > viewport ${result.viewportWidth}` +
    (result.offenders.length
      ? `\n    offending elements:\n      ${result.offenders.join('\n      ')}`
      : '')
  );
}

async function checkPrimaryCta(page: Page, target: SitePage, mobile: boolean): Promise<void> {
  const cta = page.locator(PRIMARY_CTA).first();
  const isHome = target.path === '/' && target.kind === 'page';
  if ((await cta.count()) === 0) {
    expect(isHome, `${target.label}: home pages need a primary CTA (${PRIMARY_CTA})`).toBe(false);
    return;
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  if (await cta.isVisible()) {
    const inFirstViewport = await cta.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return (
        r.top < window.innerHeight && r.bottom > 0 && r.left < window.innerWidth && r.right > 0
      );
    });
    if (inFirstViewport) return;
  }

  const href = await cta.evaluate((el) => (el instanceof HTMLAnchorElement ? el.href : null));
  const label = ((await cta.textContent()) ?? '').trim();

  // One tap: a visible link to the same destination in the first viewport (e.g. a header CTA)…
  if (href) {
    const visibleSame = await page.locator('a[href]').evaluateAll(
      (links, wanted) =>
        links.some((a) => {
          const r = a.getBoundingClientRect();
          return (
            (a as HTMLAnchorElement).href === wanted &&
            r.width > 0 &&
            r.height > 0 &&
            r.top < window.innerHeight &&
            r.bottom > 0
          );
        }),
      href,
    );
    if (visibleSame) return;
  }
  // …or, on mobile, inside the menu one tap away.
  if (mobile && href) {
    const { menuButton } = chrome(page);
    if (await menuButton.isVisible()) {
      await menuButton.click();
      const panel = await controlledRegion(page, menuButton, page.getByRole('dialog').first());
      const inMenu = await panel
        .locator('a[href]')
        .evaluateAll(
          (links, wanted) => links.some((a) => (a as HTMLAnchorElement).href === wanted),
          href,
        );
      if (inMenu) return;
    }
  }
  expect(
    false,
    `${target.label}: primary CTA "${label}" is neither in the first viewport nor one tap away`,
  ).toBe(true);
}

for (const viewport of VIEWPORTS) {
  const mobile = viewport.width <= MOBILE_MAX_WIDTH;
  test.describe(`${viewport.width}px`, () => {
    test.use({ viewport, isMobile: mobile, hasTouch: mobile });

    for (const target of ALL_PAGES) {
      test(target.label, async ({ page, guard }) => {
        await openPage(page, target, guard);

        const onLoad = await measureOverflow(page);
        expect
          .soft(onLoad.scrollWidth, overflowMessage('on load', onLoad))
          .toBeLessThanOrEqual(onLoad.viewportWidth);

        await scrollThrough(page);
        const afterScroll = await measureOverflow(page);
        expect
          .soft(afterScroll.scrollWidth, overflowMessage('after scrolling through', afterScroll))
          .toBeLessThanOrEqual(afterScroll.viewportWidth);

        await checkPrimaryCta(page, target, mobile);
      });
    }
  });
}
