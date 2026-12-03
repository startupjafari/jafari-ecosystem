import { existsSync } from 'node:fs';
import { defineConfig, devices, firefox, webkit, type Project } from '@playwright/test';

/**
 * Playwright configuration for the five JAFARI websites.
 *
 * The suites run against the STATIC BUILD, exactly as it is deployed. Build first:
 *
 *   pnpm build:local     # JAFARI_LINKS=local → cross-site links point at localhost:5300–5304
 *   pnpm test:e2e        # smoke, links, navigation, responsive, a11y, seo, performance
 *   pnpm test:visual     # @visual screenshot comparison (baselines: pnpm test:visual:update)
 *
 * `node scripts/serve.mjs` serves all five dist folders (clean URLs, 404.html) on ports 5300–5304.
 * Locally an already running server is reused. See TESTING.md.
 */

const CI = Boolean(process.env.CI);

/** Optional cross-browser projects: enabled only when the browser binary is installed. */
function installed(executablePath: () => string): boolean {
  try {
    return existsSync(executablePath());
  } catch {
    return false;
  }
}

/** Suites that make sense in every engine (the rest rely on Chromium-only APIs or fixed widths). */
const CROSS_BROWSER_SUITES = /(smoke|navigation|links)\.spec\.ts$/;

const optionalBrowsers: Project[] = [];
if (process.env.PW_SKIP_OPTIONAL_BROWSERS !== '1') {
  if (installed(() => firefox.executablePath())) {
    optionalBrowsers.push({
      name: 'firefox',
      testMatch: CROSS_BROWSER_SUITES,
      grepInvert: /@visual/,
      use: { browserName: 'firefox', viewport: { width: 1440, height: 900 } },
    });
  }
  if (installed(() => webkit.executablePath())) {
    optionalBrowsers.push({
      name: 'webkit',
      testMatch: CROSS_BROWSER_SUITES,
      grepInvert: /@visual/,
      use: { browserName: 'webkit', viewport: { width: 1440, height: 900 } },
    });
  }
}

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  snapshotPathTemplate: '{testDir}/__screenshots__/{platform}/{projectName}/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  // The development machine is shared (4 cores); override with --workers=N.
  workers: 2,
  timeout: 45_000,
  expect: {
    timeout: 5_000,
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
      maxDiffPixelRatio: 0.005,
    },
  },
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/e2e-results.json' }],
  ],
  globalSetup: './tests/e2e/support/global-setup.ts',
  globalTeardown: './tests/e2e/support/global-teardown.ts',
  use: {
    // Dark is the brand default; Playwright would otherwise emulate `light`.
    colorScheme: 'dark',
    locale: 'en-US',
    timezoneId: 'UTC',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  webServer: {
    command: 'node scripts/serve.mjs',
    // serve.mjs starts all five sites in the same tick; the last port answering means all are up.
    url: 'http://127.0.0.1:5304/',
    reuseExistingServer: !CI,
    timeout: 30_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
  projects: [
    {
      name: 'desktop',
      grepInvert: /@visual/,
      testIgnore: /visual\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      // Viewport-independent suites (links, seo) and the fixed-width suite (responsive) run once, on desktop.
      name: 'tablet',
      grepInvert: /@visual/,
      testIgnore: /(links|seo|responsive|performance|visual)\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 } },
    },
    {
      name: 'mobile',
      grepInvert: /@visual/,
      testIgnore: /(links|seo|responsive|visual)\.spec\.ts$/,
      use: {
        browserName: 'chromium',
        userAgent: devices['Pixel 7']!.userAgent,
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'visual',
      grep: /@visual/,
      testMatch: /visual\.spec\.ts$/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1,
      },
    },
    ...optionalBrowsers,
  ],
});
