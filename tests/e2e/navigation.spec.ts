/**
 * Navigation: global chrome on every site.
 *  - header Products menu (click + keyboard: Enter, Space, Escape) lists the four products and
 *    each entry opens the right site;
 *  - Engineering / About / Documentation lead to jafari.tech pages;
 *  - in-page (product) sub-navigation scrolls to existing sections, not hidden under sticky bars;
 *  - mobile menu opens, traps focus, closes with Escape, its links work;
 *  - skip link moves focus to #main;
 *  - theme toggle switches data-theme and persists (localStorage per origin on localhost; the
 *    .jafari.tech cookie across subdomains is verified on simulated production domains).
 *
 * Elements are located by role and accessible name only (TESTING.md, "Chrome contract").
 */
import { type BrowserContext, type Locator, type Page } from '@playwright/test';
import { expect, test } from './support/fixtures';
import {
  absoluteHref,
  chrome,
  controlledRegion,
  currentTheme,
  isRadioGroup,
  navVariant,
  openPage,
  settle,
  THEME_STORAGE_KEY,
  themeToggleIn,
  type Theme,
} from './support/helpers';
import { HOME_PAGES, PRODUCT_SITES, siteById, SITEMAP_PAGES, SITES } from './support/sites';

const MAIN = siteById('main');

/** Header links to jafari.tech pages (IMPLEMENTATION_PLAN.md, "Site content plan"). */
const PRIMARY_LINKS = [
  { label: 'Engineering', name: /^\s*engineering\s*$/i, path: '/engineering' },
  { label: 'About', name: /^\s*about\s*$/i, path: '/about' },
  { label: 'Documentation', name: /^\s*(documentation|docs)\s*$/i, path: '/docs' },
] as const;

function productLinkName(productName: string): RegExp {
  return new RegExp(`\\b${productName}\\b`, 'i');
}

async function expectVariantForProject(page: Page, projectName: string): Promise<void> {
  const variant = await navVariant(page);
  if (projectName === 'mobile') {
    expect(variant, 'at 390 px the header shows a menu button (mobile navigation)').toBe('mobile');
  } else if (projectName === 'tablet') {
    expect(variant, 'at 768 px the header shows Products or a menu button').not.toBe('none');
  } else {
    expect(variant, 'at 1440 px the header shows the Products menu').toBe('desktop');
  }
}

/** Open the mobile menu and return its panel. */
async function openMobileMenu(page: Page): Promise<{ button: Locator; panel: Locator }> {
  const { menuButton } = chrome(page);
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  await menuButton.click();
  await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
  const panel = await controlledRegion(page, menuButton, page.getByRole('dialog').first());
  await expect(panel, 'mobile menu panel is visible').toBeVisible();
  return { button: menuButton, panel };
}

/** Find a visible theme control: in the header, or inside the mobile menu. */
async function findThemeToggle(page: Page): Promise<Locator> {
  const c = chrome(page);
  const inHeader = themeToggleIn(c.header);
  if (await inHeader.isVisible()) return inHeader;
  if ((await navVariant(page)) === 'mobile') {
    const { panel } = await openMobileMenu(page);
    const inMenu = themeToggleIn(panel);
    await expect(inMenu, 'theme toggle in the header or the mobile menu').toBeVisible();
    return inMenu;
  }
  await expect(inHeader, 'theme toggle in the header').toBeVisible();
  return inHeader;
}

/**
 * Switch to `wanted` with the site's theme control. Supports a radio group (Light/Dark/System),
 * a two-state toggle, a cycling toggle (system → light → dark) and a menu of options.
 */
async function switchTheme(page: Page, wanted: Theme): Promise<void> {
  const control = await findThemeToggle(page);
  if (await isRadioGroup(control)) {
    const name = new RegExp(`^\\s*${wanted}\\b`, 'i');
    const radio = control.getByRole('radio', { name });
    // Visually hidden radios are operated through their visible <label>, as a user does.
    const label = control.locator('label', { has: page.getByRole('radio', { name }) });
    if ((await label.count()) > 0) await label.first().click();
    else await radio.click();
    await expect(radio, `radio "${wanted}" is checked`).toBeChecked();
    await expect
      .poll(() => currentTheme(page), { message: `radio "${wanted}" sets html[data-theme]` })
      .toBe(wanted);
    return;
  }
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await control.click();
    const option = page
      .getByRole('menuitemradio', { name: new RegExp(wanted, 'i') })
      .or(page.getByRole('option', { name: new RegExp(wanted, 'i') }))
      .or(page.getByRole('radio', { name: new RegExp(wanted, 'i') }))
      .or(page.getByRole('menuitem', { name: new RegExp(wanted, 'i') }))
      .first();
    if ((await control.getAttribute('aria-expanded')) === 'true' && (await option.isVisible())) {
      await option.click();
    }
    if ((await currentTheme(page)) === wanted) return;
  }
  expect(await currentTheme(page), `theme control switches html[data-theme] to ${wanted}`).toBe(
    wanted,
  );
}

async function storedTheme(page: Page): Promise<string | null> {
  return page.evaluate((key) => window.localStorage.getItem(key), THEME_STORAGE_KEY);
}

// ---------------------------------------------------------------------------

for (const home of HOME_PAGES) {
  test.describe(`${home.site.id} header`, () => {
    test('shows the navigation variant for this viewport', async ({ page, guard }, testInfo) => {
      await openPage(page, home, guard);
      await expect(chrome(page).header, '<header> (banner landmark)').toBeVisible();
      await expectVariantForProject(page, testInfo.project.name);
    });

    test('Products menu opens on click and lists the four products', async ({ page, guard }) => {
      await openPage(page, home, guard);
      test.skip((await navVariant(page)) !== 'desktop', 'mobile navigation at this viewport');
      const { productsTrigger, header } = chrome(page);
      await expect(productsTrigger).toHaveAttribute('aria-expanded', 'false');
      await productsTrigger.click();
      await expect(productsTrigger).toHaveAttribute('aria-expanded', 'true');
      const menu = await controlledRegion(page, productsTrigger, header);
      await expect(menu).toBeVisible();

      for (const product of PRODUCT_SITES) {
        const link = menu
          .getByRole('link', { name: productLinkName(product.productName!) })
          .first();
        await expect(link, `${product.productName} in the Products menu`).toBeVisible();
        expect(await absoluteHref(link), `${product.productName} link target`).toBe(
          `${product.origin}/`,
        );
      }
      const productOrigins = await menu
        .getByRole('link')
        .evaluateAll((links) => links.map((a) => new URL((a as HTMLAnchorElement).href).origin));
      const distinct = new Set(
        productOrigins.filter((origin) => PRODUCT_SITES.some((p) => p.origin === origin)),
      );
      expect(distinct.size, 'Products menu links to exactly the four product sites').toBe(4);
    });

    test('Products menu works with the keyboard (Enter, Space, Escape)', async ({
      page,
      guard,
    }) => {
      await openPage(page, home, guard);
      test.skip((await navVariant(page)) !== 'desktop', 'mobile navigation at this viewport');
      const { productsTrigger, header } = chrome(page);
      const firstProduct = PRODUCT_SITES[0]!;

      await productsTrigger.focus();
      await page.keyboard.press('Enter');
      await expect(productsTrigger, 'Enter opens the menu').toHaveAttribute(
        'aria-expanded',
        'true',
      );
      const menu = await controlledRegion(page, productsTrigger, header);
      const link = menu.getByRole('link', { name: productLinkName(firstProduct.productName!) });
      await expect(link.first()).toBeVisible();

      await page.keyboard.press('Tab');
      expect(
        await menu.evaluate((el) => el.contains(document.activeElement)),
        'Tab after opening moves focus into the menu',
      ).toBe(true);

      await page.keyboard.press('Escape');
      await expect(productsTrigger, 'Escape closes the menu').toHaveAttribute(
        'aria-expanded',
        'false',
      );
      await expect(link.first()).toBeHidden();
      await expect(productsTrigger, 'Escape returns focus to the trigger').toBeFocused();

      await page.keyboard.press('Space');
      await expect(productsTrigger, 'Space opens the menu').toHaveAttribute(
        'aria-expanded',
        'true',
      );
      await page.keyboard.press('Escape');
      await expect(productsTrigger).toHaveAttribute('aria-expanded', 'false');
    });

    test('each product link opens its site', async ({ page, guard }) => {
      await openPage(page, home, guard);
      test.skip((await navVariant(page)) !== 'desktop', 'covered by the mobile menu test');
      const { productsTrigger, header } = chrome(page);
      for (const product of PRODUCT_SITES) {
        await productsTrigger.click();
        const menu = await controlledRegion(page, productsTrigger, header);
        await menu
          .getByRole('link', { name: productLinkName(product.productName!) })
          .first()
          .click();
        await page.waitForURL(`${product.origin}/`);
        await settle(page);
        expect(await page.evaluate(() => document.documentElement.dataset.site)).toBe(product.id);
        await openPage(page, home, guard);
      }
    });

    test('Engineering, About and Documentation lead to jafari.tech pages', async ({
      page,
      guard,
    }) => {
      await openPage(page, home, guard);
      test.skip((await navVariant(page)) !== 'desktop', 'covered by the mobile menu test');
      for (const entry of PRIMARY_LINKS) {
        const link = chrome(page).header.getByRole('link', { name: entry.name }).first();
        await expect(link, `${entry.label} link in the header`).toBeVisible();
        expect(await absoluteHref(link), `${entry.label} target`).toBe(
          `${MAIN.origin}${entry.path}`,
        );
        await link.click();
        await page.waitForURL(`${MAIN.origin}${entry.path}`);
        await settle(page);
        await expect(page.locator('h1').first()).toBeVisible();
        await openPage(page, home, guard);
      }
    });

    test('skip link is the first Tab stop and moves focus to #main', async ({ page, guard }) => {
      await openPage(page, home, guard);
      await page.keyboard.press('Tab');
      const skip = chrome(page).skipLink;
      await expect(skip, 'first Tab stop is a "Skip to content" link').toBeFocused();
      expect(await skip.getAttribute('href')).toBe('#main');
      await expect(skip, 'skip link is visible when focused').toBeInViewport();
      const box = await skip.boundingBox();
      expect(
        box && box.width >= 8 && box.height >= 8,
        'skip link is not clipped when focused',
      ).toBe(true);
      await page.keyboard.press('Enter');
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const main = document.getElementById('main');
              return Boolean(main && main.contains(document.activeElement));
            }),
          { message: 'focus is on (or inside) #main after activating the skip link' },
        )
        .toBe(true);
    });

    test('theme toggle switches data-theme and persists after reload', async ({ page, guard }) => {
      await openPage(page, home, guard);
      expect(await currentTheme(page), 'dark scheme → dark theme by default').toBe('dark');
      await switchTheme(page, 'light');
      expect(await storedTheme(page), 'choice stored in localStorage').toBe('light');
      await page.reload();
      await settle(page);
      expect(await currentTheme(page), 'light survives a reload').toBe('light');
      await switchTheme(page, 'dark');
      await page.reload();
      await settle(page);
      expect(await currentTheme(page), 'dark survives a reload').toBe('dark');
    });
  });
}

// ---------------------------------------------------------------------------
// Mobile menu (projects where the header collapses into a menu button).

for (const home of HOME_PAGES) {
  test.describe(`${home.site.id} mobile menu`, () => {
    test('opens, lists every destination, traps focus and closes with Escape', async ({
      page,
      guard,
    }) => {
      await openPage(page, home, guard);
      test.skip((await navVariant(page)) !== 'mobile', 'desktop navigation at this viewport');
      const { button, panel } = await openMobileMenu(page);

      for (const product of PRODUCT_SITES) {
        const link = panel.getByRole('link', { name: productLinkName(product.productName!) });
        await expect(link.first(), `${product.productName} in the mobile menu`).toBeVisible();
        expect(await absoluteHref(link.first())).toBe(`${product.origin}/`);
      }
      for (const entry of PRIMARY_LINKS) {
        const link = panel.getByRole('link', { name: entry.name }).first();
        await expect(link, `${entry.label} in the mobile menu`).toBeVisible();
        expect(await absoluteHref(link)).toBe(`${MAIN.origin}${entry.path}`);
      }

      // Focus trap: Tab / Shift+Tab cycle inside the panel (the toggle button may belong to it).
      const focusables = await panel
        .locator(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
        )
        .count();
      const panelHandle = await panel.elementHandle();
      const buttonHandle = await button.elementHandle();
      for (const key of ['Tab', 'Shift+Tab']) {
        for (let i = 0; i < focusables + 3; i += 1) {
          await page.keyboard.press(key);
          const inside = await page.evaluate(
            ([menu, toggle]) =>
              Boolean(
                document.activeElement &&
                (menu?.contains(document.activeElement) || document.activeElement === toggle),
              ),
            [panelHandle, buttonHandle] as const,
          );
          expect(inside, `${key} #${i + 1} keeps focus inside the open menu`).toBe(true);
        }
      }

      await page.keyboard.press('Escape');
      await expect(button, 'Escape closes the menu').toHaveAttribute('aria-expanded', 'false');
      await expect(panel).toBeHidden();
      await expect(button, 'focus returns to the menu button').toBeFocused();
    });

    test('links in the mobile menu navigate', async ({ page, guard }) => {
      await openPage(page, home, guard);
      test.skip((await navVariant(page)) !== 'mobile', 'desktop navigation at this viewport');
      const destination = PRODUCT_SITES.find((p) => p.id !== home.site.id)!;
      const { panel } = await openMobileMenu(page);
      await panel
        .getByRole('link', { name: productLinkName(destination.productName!) })
        .first()
        .click();
      await page.waitForURL(`${destination.origin}/`);
      await settle(page);
      expect(await page.evaluate(() => document.documentElement.dataset.site)).toBe(destination.id);
      await expect(page.locator('h1').first()).toBeVisible();
    });
  });
}

// ---------------------------------------------------------------------------
// In-page / product sub-navigation: every nav made only of same-page #anchors.

for (const target of SITEMAP_PAGES) {
  test(`${target.label} in-page navigation scrolls to existing sections`, async ({
    page,
    guard,
  }) => {
    await openPage(page, target, guard);
    // A nav with at least two links to sections of THIS page (e.g. a product sub-navigation).
    const navIndexes = await page.locator('nav').evaluateAll((navs) =>
      navs
        .map((nav, index) => ({ nav, index }))
        .filter(({ nav }) => {
          const inPage = [...nav.querySelectorAll<HTMLAnchorElement>('a[href]')].filter((a) => {
            const url = new URL(a.href);
            return (
              url.hash.length > 1 &&
              url.hash !== '#main' &&
              url.origin === location.origin &&
              url.pathname === location.pathname
            );
          });
          return inPage.length >= 2;
        })
        .map(({ index }) => index),
    );

    const isProductHome = target.site.productName !== null && target.path === '/';
    if (isProductHome) {
      expect(navIndexes.length, 'product home page has a product sub-navigation').toBeGreaterThan(
        0,
      );
    }
    test.skip(navIndexes.length === 0, 'no in-page navigation on this page');

    for (const index of navIndexes) {
      const links = page.locator('nav').nth(index).locator('a[href]');
      const inPageIndexes = await links.evaluateAll((anchors) =>
        anchors
          .map((a, i) => ({ url: new URL((a as HTMLAnchorElement).href), i }))
          .filter(
            ({ url }) =>
              url.hash.length > 1 &&
              url.hash !== '#main' &&
              url.origin === location.origin &&
              url.pathname === location.pathname,
          )
          .map(({ i }) => i),
      );
      for (const i of inPageIndexes) {
        const link = links.nth(i);
        const id = decodeURIComponent(new URL(await absoluteHref(link)).hash.slice(1));
        expect(
          await page.evaluate((anchor) => Boolean(document.getElementById(anchor)), id),
          `section #${id} exists`,
        ).toBe(true);
        await link.click();
        const position = await page.evaluate(async (anchor) => {
          // Wait for (smooth) scrolling to settle.
          let last = -1;
          let stable = 0;
          while (stable < 6) {
            await new Promise((resolve) => requestAnimationFrame(resolve));
            if (window.scrollY === last) stable += 1;
            else {
              stable = 0;
              last = window.scrollY;
            }
          }
          const el = document.getElementById(anchor)!;
          const rect = el.getBoundingClientRect();
          let covered = 0;
          for (const node of document.querySelectorAll<HTMLElement>('body *')) {
            const style = getComputedStyle(node);
            if (style.position !== 'fixed' && style.position !== 'sticky') continue;
            if (style.visibility === 'hidden' || style.display === 'none') continue;
            const r = node.getBoundingClientRect();
            if (
              r.top <= 1 &&
              r.bottom > 0 &&
              r.height < window.innerHeight / 2 &&
              r.width > window.innerWidth / 2
            ) {
              covered = Math.max(covered, r.bottom);
            }
          }
          const atBottom =
            window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
          return { top: rect.top, covered, atBottom, viewport: window.innerHeight };
        }, id);
        expect(
          position.top,
          `#${id} is not hidden under sticky bars (top ${position.top} < ${position.covered})`,
        ).toBeGreaterThanOrEqual(position.covered - 2);
        const inView = position.atBottom
          ? position.top < position.viewport
          : position.top <= position.viewport * 0.4;
        expect(inView, `#${id} is scrolled into view (top ${Math.round(position.top)} px)`).toBe(
          true,
        );
      }
    }
  });
}

// ---------------------------------------------------------------------------
// Theme across subdomains on SIMULATED production domains.
//
// On localhost every site is its own origin (separate localStorage) and cookies
// cannot be scoped to .jafari.tech, so the cross-subdomain contract (ARCHITECTURE
// A9) is verified here by routing https://*.jafari.tech to the local servers.

async function routeProductionDomains(context: BrowserContext): Promise<void> {
  await context.route(/^https:\/\/([a-z0-9-]+\.)?jafari\.tech\//, async (route) => {
    const url = new URL(route.request().url());
    const site = SITES.find((s) => s.domain === url.hostname);
    if (!site) {
      await route.abort('namenotresolved');
      return;
    }
    const response = await route.fetch({ url: `${site.origin}${url.pathname}${url.search}` });
    await route.fulfill({ response });
  });
}

test.describe('theme across subdomains (simulated *.jafari.tech)', () => {
  test.skip(
    ({ browserName }) => browserName !== 'chromium',
    'request routing for https origins is verified in Chromium',
  );

  test('choice made on jafari.tech applies on charts.jafari.tech and back', async ({
    page,
    context,
  }) => {
    await routeProductionDomains(context);
    await page.goto('https://jafari.tech/');
    await settle(page);
    expect(await currentTheme(page)).toBe('dark');
    await switchTheme(page, 'light');

    const cookie = (await context.cookies('https://jafari.tech/')).find(
      (c) => c.name === THEME_STORAGE_KEY,
    );
    expect(cookie, 'theme cookie is set').toBeDefined();
    expect(cookie!.domain, 'cookie is scoped to .jafari.tech').toBe('.jafari.tech');
    expect(cookie!.value).toBe('light');
    expect(cookie!.sameSite).toBe('Lax');
    expect(cookie!.secure, 'Secure on https').toBe(true);

    await page.goto('https://charts.jafari.tech/');
    await settle(page);
    expect(await currentTheme(page), 'charts.jafari.tech picks up the choice').toBe('light');

    await switchTheme(page, 'dark');
    await page.goto('https://jafari.tech/');
    await settle(page);
    expect(
      await currentTheme(page),
      'the most recent choice (made on charts) wins when returning to jafari.tech',
    ).toBe('dark');
  });
});
