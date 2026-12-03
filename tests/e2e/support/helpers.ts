import { type Locator, type Page, type Response } from '@playwright/test';
import { type QualityGuard } from './fixtures';
import { type SitePage } from './sites';

export type Theme = 'dark' | 'light';
export const THEME_STORAGE_KEY = 'jafari-theme';

/**
 * Open a page and wait until it is hydrated and quiet.
 * For the 404 page (kind "not-found") a 404 status is explicitly allowed, so the
 * suites keep working once the server answers /404 with the correct status.
 */
export async function openPage(
  page: Page,
  target: SitePage,
  guard: QualityGuard,
): Promise<Response | null> {
  if (target.kind === 'not-found') {
    guard.expectStatus(target.url, 404, 'the 404 page is meant to be served with status 404');
  }
  const response = await page.goto(target.url, { waitUntil: 'load' });
  await settle(page);
  return response;
}

/** Wait for network idle, web fonts and two animation frames. */
export async function settle(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle');
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  });
}

/** Store a theme preference before any page script runs (the boot script reads it). */
export async function presetTheme(page: Page, theme: Theme): Promise<void> {
  await page.addInitScript(
    ([key, value]) => {
      try {
        window.localStorage.setItem(key!, value!);
      } catch {
        // storage unavailable: the test will notice data-theme is wrong
      }
    },
    [THEME_STORAGE_KEY, theme],
  );
  await page.emulateMedia({ colorScheme: theme });
}

export async function currentTheme(page: Page): Promise<string | null> {
  return page.evaluate(() => document.documentElement.getAttribute('data-theme'));
}

/** Scroll through the whole page (triggers in-view reveals and lazy images), then back to top. */
export async function scrollThrough(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((resolve) => setTimeout(resolve, 120));
    window.scrollTo(0, 0);
    await Promise.all(
      [...document.images].map((img) =>
        img.complete ? null : new Promise((resolve) => img.addEventListener('loadend', resolve)),
      ),
    );
  });
  await page.waitForLoadState('networkidle');
}

// ---------------------------------------------------------------------------
// Site chrome (header, menus, skip link, theme toggle).
//
// Located by ROLE and ACCESSIBLE NAME only — the contract documented in
// TESTING.md §"Chrome contract". Implementation details (classes, markup) are
// free to change.
// ---------------------------------------------------------------------------

export function chrome(page: Page) {
  // includeHidden: a modal menu (e.g. Radix Dialog) sets aria-hidden on everything outside
  // it, including the header and its menu button, while it is open.
  const header = page.getByRole('banner', { includeHidden: true }).first();
  return {
    header,
    /** Desktop "Products" disclosure/menu button. */
    productsTrigger: header.getByRole('button', { name: /products/i, includeHidden: true }).first(),
    /** Mobile menu button ("Menu", "Open menu", "Open navigation"); never the Products button. */
    menuButton: header
      .getByRole('button', { name: /^(?!.*products).*(menu|navigation)/i, includeHidden: true })
      .first(),
    skipLink: page.getByRole('link', { name: /skip to/i }).first(),
    main: page.locator('main#main'),
    footer: page.getByRole('contentinfo').first(),
  };
}

const THEME_NAME = /theme|appearance|colou?r (scheme|mode)|(dark|light) mode/i;

/**
 * Theme control, either pattern:
 *  - a group / radiogroup named "Theme" with radios "Light", "Dark" (and "System"), or
 *  - a button whose name mentions theme / appearance / dark or light mode
 *    (a toggle, a cycling button, or a menu button with menuitemradio options).
 */
export function themeToggleIn(scope: Locator | Page): Locator {
  return scope
    .getByRole('radiogroup', { name: THEME_NAME })
    .or(scope.getByRole('group', { name: THEME_NAME }))
    .or(scope.getByRole('button', { name: THEME_NAME }))
    .first();
}

/** True when the theme control is a group of radios rather than a button. */
export async function isRadioGroup(control: Locator): Promise<boolean> {
  return control.evaluate(
    (el) =>
      el.tagName === 'FIELDSET' || ['group', 'radiogroup'].includes(el.getAttribute('role') ?? ''),
  );
}

export type NavVariant = 'desktop' | 'mobile' | 'none';

/** Which header variant is visible at the current viewport. */
export async function navVariant(page: Page): Promise<NavVariant> {
  const c = chrome(page);
  if (await c.productsTrigger.isVisible()) return 'desktop';
  if (await c.menuButton.isVisible()) return 'mobile';
  return 'none';
}

/** The element a disclosure button controls (aria-controls), or a fallback locator. */
export async function controlledRegion(
  page: Page,
  trigger: Locator,
  fallback: Locator,
): Promise<Locator> {
  const id = await trigger.getAttribute('aria-controls');
  if (id) return page.locator(`[id="${id}"]`);
  return fallback;
}

/** Normalised href (absolute URL) of a link. */
export async function absoluteHref(link: Locator): Promise<string> {
  return link.evaluate((a) => (a as HTMLAnchorElement).href);
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
