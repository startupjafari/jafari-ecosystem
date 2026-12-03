/**
 * @visual — full-page screenshots compared with committed baselines.
 *
 *  - every page (sitemaps + 404) at 1440, 768 and 390 px in the dark theme;
 *  - home pages additionally in the light theme;
 *  - animations disabled, reduced motion emulated, web fonts loaded, lazy content scrolled in.
 *
 * Baselines: tests/e2e/__screenshots__/<platform>/visual/<site>-<page>-<width>-<theme>.png
 * Update them with `pnpm test:visual:update` (TESTING.md). Mark intentionally dynamic content
 * with `data-visual-mask` and it is masked.
 */
import { expect, test } from './support/fixtures';
import { openPage, presetTheme, scrollThrough, settle, type Theme } from './support/helpers';
import { ALL_PAGES, type SitePage } from './support/sites';

const WIDTHS = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
] as const;

interface Shot {
  target: SitePage;
  theme: Theme;
}

const SHOTS: Shot[] = ALL_PAGES.flatMap((target) => {
  const themes: Theme[] =
    target.path === '/' && target.kind === 'page' ? ['dark', 'light'] : ['dark'];
  return themes.map((theme) => ({ target, theme }));
});

test.use({ reducedMotion: 'reduce' });

for (const viewport of WIDTHS) {
  const mobile = viewport.width < 768;
  test.describe(`@visual ${viewport.width}px`, () => {
    test.use({ viewport, isMobile: mobile, hasTouch: mobile });

    for (const { target, theme } of SHOTS) {
      test(`${target.label} ${theme} @visual`, async ({ page, guard }) => {
        await presetTheme(page, theme);
        await openPage(page, target, guard);
        await scrollThrough(page);
        await settle(page);
        await expect(page).toHaveScreenshot(`${target.slug}-${viewport.width}-${theme}.png`, {
          fullPage: true,
          mask: [page.locator('[data-visual-mask]')],
        });
      });
    }
  });
}
