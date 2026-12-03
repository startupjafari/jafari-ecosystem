# Testing — JAFARI ecosystem web platform

Owner: QA track (`tests/**`, `playwright.config.ts`, this file). Status of the last full run:
[tests/REPORT.md](tests/REPORT.md).

Two layers:

| Layer                         | Tool                                  | Where                                                                       | Command                             |
| ----------------------------- | ------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------- |
| Unit / component              | Vitest 5 + jsdom + Testing Library    | `tests/unit/**`, `packages/*/src/**/*.test.tsx`, `apps/*/src/**/*.test.tsx` | `pnpm test`                         |
| End-to-end on the built sites | Playwright 1.64 (Chromium) + axe-core | `tests/e2e/**`                                                              | `pnpm build:local && pnpm test:e2e` |
| Visual regression             | Playwright screenshots                | `tests/e2e/visual.spec.ts`                                                  | `pnpm test:visual`                  |

The e2e suites test the **static build exactly as it is deployed** (prerendered HTML + hydration), not the
Vite dev server.

## 1. Prerequisites

```bash
export PATH="$HOME/.nvm/versions/node/v24.21.0/bin:$PATH"   # Node 24 (see .nvmrc)
pnpm install
npx playwright install chromium   # only if Playwright reports a missing browser (needs revision 1248)
```

## 2. Running

```bash
pnpm test                         # unit + component tests (vitest)

pnpm build:local                  # REQUIRED before e2e: builds all five sites with cross-site links on localhost
pnpm test:e2e                     # smoke, links, navigation, responsive, a11y, seo, performance (no @visual)
pnpm test:visual                  # @visual screenshot comparison
pnpm test:visual:update           # regenerate visual baselines (see §6)

# one suite / one project / one test
npx playwright test smoke.spec.ts --project=desktop
npx playwright test a11y.spec.ts --project=mobile -g "charts /"
npx playwright test --workers=4   # default is 2 workers (shared 4-core machine)

npx playwright show-report        # HTML report (playwright-report/)
```

- `playwright.config.ts` starts `node scripts/serve.mjs` (all five sites on ports 5300–5304, production-like
  static hosting: clean URLs, `404.html`, cache headers). Locally an already running server is reused
  (`reuseExistingServer`); on CI (`CI=1`) Playwright always starts its own.
- **Why `build:local`**: `pnpm build` produces production links (`https://*.jafari.tech`). The local servers
  cannot answer those, so the global setup refuses to run against a production build (it checks the
  `<a href>`s in the built HTML) and tells you to run `pnpm build:local`.
- Outputs: `playwright-report/` (HTML), `test-results/` (traces + screenshots of failures,
  `e2e-results.json`, `perf.json`). Both folders are git-ignored.
- Retries: 0 locally, 1 on CI. Traces and screenshots are kept for failed tests only.

## 3. Projects (browsers and viewports)

| Project             | Browser / viewport                         | Runs                                                              |
| ------------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| `desktop`           | Chromium 1440×900                          | all suites except visual                                          |
| `tablet`            | Chromium 768×1024                          | smoke, navigation, a11y                                           |
| `mobile`            | Chromium 390×844, `isMobile`, touch, DPR 2 | smoke, navigation, a11y, performance                              |
| `visual`            | Chromium, DPR 1 (sets its own widths)      | `@visual` tests only                                              |
| `firefox`, `webkit` | optional, 1440×900                         | smoke, navigation, links — **only when the browser is installed** |

Viewport-independent suites (links, seo) and the suite that sets its own widths (responsive) run once, in
`desktop` (`testIgnore` in the config).

**Cross-browser (optional).** Install the engines once — `npx playwright install firefox webkit`
(WebKit on Linux/WSL may also need `sudo npx playwright install-deps webkit`). The config detects the
binaries and adds the `firefox`/`webkit` projects automatically; `PW_SKIP_OPTIONAL_BROWSERS=1` turns them off.
A few checks are Chromium-only and skip themselves elsewhere (accessibility-tree names, LCP/CLS, https
routing for the cross-subdomain theme test).

## 4. Coverage is automatic (pages and sites)

Pages are **discovered from each site's built `dist/sitemap.xml`** (`tests/e2e/support/sites.ts`), plus each
site's `/404` page and a random unknown path. Adding a route to `apps/<site>/src/routes.tsx` and rebuilding
puts it under every suite — nothing to edit here. A route with `meta.noindex` is (correctly) not in the
sitemap and therefore not covered; if such a page needs checks, add it explicitly.

The five sites themselves are listed in `tests/e2e/support/sites.ts` (id, domain, port) on purpose: they are
an independent oracle, and `tests/unit/sites.test.ts` fails if `@jafari/shared-utils` drifts from it.
Adding a sixth site = add it there, in `scripts/serve.mjs` and in the registry.

## 5. What each suite checks

**Quality guard (every e2e test, `support/fixtures.ts`).** A test fails if any page it opened logs a
`console.error` (including React hydration errors), throws an uncaught exception / unhandled rejection, or
a first-party request (any of the five sites, local or `*.jafari.tech`) fails or returns ≥ 400. Nothing is
allowed silently: a deliberate negative test calls `guard.expectStatus(url, 404, reason)`, which allows that
one response and the browser's matching "Failed to load resource" line. The only built-in exception is
explicit and commented: subresource requests cancelled because the page navigated away.

| Suite                        | Checks                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `smoke.spec.ts`              | every sitemap page: HTTP 200, `text/html`, a visible `<h1>`, one `<main id="main">`, `html[data-site]`; no third-party requests (allow-list empty); every `<img>` really decodes (`naturalWidth > 0`, lazy images forced); a favicon is declared; same-site `link[rel=icon]`, `apple-touch-icon`, `og:image`, `twitter:image` answer 200 with an `image/*` type. `/404` and an unknown path serve the 404 page **with status 404**, `noindex`, `<h1>`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `links.spec.ts`              | every `<a>` on every page: no empty/`#`/`javascript:` hrefs; same-site and cross-site links answer 200 and their `#anchor` exists on the target (in the prerendered HTML); no links to `account/docs/status.jafari.tech` (planned) or other unknown `*.jafari.tech` hosts; in a local build no hard-coded production ecosystem URL (use `siteUrl()`); external links are https, only to allow-listed hosts (`github.com`, `npmjs.com`), and `target=_blank` has `rel` with `noopener`; `mailto:`/`tel:` fail unless listed in `DOCUMENTED_CONTACT_LINKS` (none exist).                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `navigation.spec.ts`         | header is a banner landmark; desktop shows a Products menu, 390 px shows a menu button; Products opens on click and with Enter/Space, Tab enters it, Escape closes it and returns focus, it lists exactly the four product sites and each link opens the right site; Engineering / About / Documentation go to `jafari.tech/{engineering,about,docs}`; mobile menu opens, lists products + pages, keeps focus inside on Tab/Shift+Tab, closes on Escape with focus back on the button, its links navigate; in-page navigation (any `<nav>` with ≥ 2 links to sections of the same page — the product sub-navigation) scrolls each section into view and not under sticky bars (`scroll-margin-top`); product home pages must have one; the skip link is the first Tab stop, visible when focused, and moves focus into `#main`; the theme control switches `html[data-theme]`, stores the choice and survives reloads; on simulated `*.jafari.tech` the choice carries across subdomains in both directions (see §8). |
| `responsive.spec.ts`         | every page at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px (≤ 430 with mobile emulation): no horizontal overflow on load and after scrolling through the page (`scrollWidth ≤ min(innerWidth, clientWidth)`), listing the elements where overflow starts; the primary CTA (`main [data-cta="primary"]`, else the first `bg-accent` link/button in `<main>`) is in the first viewport, or one tap away (a visible link to the same target, or inside the mobile menu). Home pages must have one.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `a11y.spec.ts`               | every page (incl. 404), dark **and** light theme: axe-core with `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa` — `serious`/`critical` fail, others are annotated; exactly one `<h1>`; heading levels never skip; every interactive role (link, button, textbox, radio, tab, …) has an accessible name (Chromium accessibility tree); `html[lang]`; under `prefers-reduced-motion: reduce` no running CSS animation/transition longer than 0.01 s and no `requestAnimationFrame` loop (≤ 5 callbacks per idle second). Pages are audited with reduced motion so reveal animations do not hide content from axe.                                                                                                                                                                                                                                                                                                                                                                                                        |
| `seo.spec.ts`                | served HTML with JavaScript off (what crawlers see): `<title>` contains "JAFARI"; titles and descriptions unique across all five sites; description 50–170 chars; exactly one canonical = `https://<domain><path>` = the sitemap `<loc>`; `og:url` = canonical; `og:title/description/type/site_name/image(+width/height)`; `og:image` is an existing **1200×630 PNG** (IHDR checked); `twitter:card=summary_large_image` + title/description/image; JSON-LD parses with `@context` schema.org and `@type`; `robots.txt` allows crawling and names the production sitemap; `sitemap.xml` is valid, production https URLs only, no duplicates, no `/404`, W3C `lastmod`; 404 page has `noindex`.                                                                                                                                                                                                                                                                                                                       |
| `performance.spec.ts`        | each home page (desktop + mobile): bytes of JS/CSS/fonts/images/total from the real responses of the initial load (until network idle, no interaction), JS/CSS/HTML gzip-compressed here (zlib level 6) because the preview server does not compress; LCP and CLS (largest session window) via `PerformanceObserver`; FCP, TTFB, DCL, load. Written to `test-results/perf.json`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `visual.spec.ts` (`@visual`) | full-page screenshots of every page at 1440/768/390 px in dark, plus light for home pages; reduced motion + `animations: 'disabled'`, fonts loaded, lazy content scrolled in.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

### Performance budgets (constants at the top of `performance.spec.ts`)

| Metric (per home page, initial load) | Budget   |
| ------------------------------------ | -------- |
| JavaScript, gzip                     | ≤ 200 KB |
| CSS, gzip                            | ≤ 50 KB  |
| Fonts (woff2 as served)              | ≤ 150 KB |
| Images loaded initially              | ≤ 500 KB |
| Total (compressible types gzip)      | ≤ 1 MB   |
| LCP (localhost, no throttling)       | < 2.5 s  |
| CLS                                  | < 0.1    |

Localhost numbers are a regression signal, not field data: no network latency, no CPU throttling.

## 6. Visual baselines

Baselines live in `tests/e2e/__screenshots__/<platform>/visual/<site>-<page>-<width>-<theme>.png`
(e.g. `charts-home-1440-dark.png`). They are platform-specific (font rasterisation), so they are only
comparable on the OS they were made on — generate them on Linux (the CI OS).

```bash
pnpm build:local
pnpm test:visual:update          # writes/overwrites baselines
git diff --stat tests/e2e/__screenshots__   # review every changed image before committing
pnpm test:visual                 # compare (maxDiffPixelRatio 0.5 %)
```

Update baselines only for intended visual changes, and review the diff images in the HTML report
(`npx playwright show-report`) first. Content that is legitimately non-deterministic can be marked with the
`data-visual-mask` attribute and is masked in screenshots (keep this rare: renders must be deterministic).

## 7. Chrome contract (what navigation tests rely on)

The tests locate the shared chrome by **role and accessible name**, never by class names:

| Element                 | Contract                                                                                                                                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header                  | one `<header>` (banner landmark) per page                                                                                                                                                                                 |
| Products menu (desktop) | `button` named "Products…" with `aria-expanded` and `aria-controls` → region with one link per product whose name contains its short name (Charts, Storage, Nano, Terminal) and whose `href` is that site's root          |
| Main links              | links named exactly "Engineering", "About", "Documentation" (or "Docs") → `jafari.tech/engineering`, `/about`, `/docs`                                                                                                    |
| Mobile menu             | `button` whose name contains "menu"/"navigation" (not "Products"), `aria-expanded` + `aria-controls` (or a `dialog`); modal: focus stays inside; Escape closes and refocuses the button                                   |
| Theme                   | a `radiogroup`/`group` (e.g. `<fieldset><legend>Theme`) with radios "Light"/"Dark", **or** a `button` whose name mentions theme/appearance/dark/light mode; it sets `html[data-theme]` and `localStorage['jafari-theme']` |
| Skip link               | first focusable element, name "Skip to …", `href="#main"`; `<main id="main">`                                                                                                                                             |
| Primary CTA             | `data-cta="primary"` inside `<main>` (preferred) or the design-system primary button                                                                                                                                      |
| Product sub-navigation  | a `<nav>` with ≥ 2 links to `#sections` of the current page; sections need `scroll-margin-top` ≥ the sticky bars                                                                                                          |

## 8. Known limitations

- **Theme cookie across subdomains.** On localhost every port is its own origin (separate `localStorage`),
  and a cookie cannot be scoped to `.jafari.tech`, so the localhost tests assert **per-origin persistence**
  (localStorage + reload). Cookies ignore ports, so on localhost the host-only cookie also happens to
  carry the theme between sites; that is not asserted. The real contract (ARCHITECTURE A9) is verified by
  routing `https://jafari.tech` and `https://charts.jafari.tech` to the local servers inside Chromium
  (`navigation.spec.ts`, "theme across subdomains"): cookie `domain=.jafari.tech`, `SameSite=Lax`, `Secure`,
  and the latest choice wins in both directions. A check on the real deployed domains is still a manual
  step after deployment.
- **`/404` status.** The suites expect `/404` itself to answer 404, as unknown paths do and as the nginx/Caddy
  configs in `deploy/` do. `scripts/serve.mjs` currently answers 200 there (it also tries `<path>.html`).
- **Link-mode in unit tests.** `linkMode()` reads `(import.meta as …).env`; Vite's build `define` handles it,
  but Vitest does not rewrite that form, so `vi.stubEnv('VITE_JAFARI_LINKS', 'local')` has no effect in
  unit/component tests. Local mode is covered with the explicit `mode` argument and end-to-end.
- **Engines.** Chromium only by default; Firefox/WebKit are opt-in (§3). Real Safari/iOS and real Android
  devices are not covered.
- **Reduced motion.** CSS animations/transitions and `requestAnimationFrame` loops are detected; motion
  driven by `setInterval` or video is not.
- **Anchors on other pages** are checked against the prerendered HTML; ids that only exist after
  hydration are reported as missing (they would not work without JavaScript either).
- **Performance** is measured on localhost without throttling; use Lighthouse/field data for absolute
  numbers.
- **Visual baselines** are platform-specific; regenerate after font or browser upgrades.

## 9. Troubleshooting

- **"apps/\*/dist changed while the tests were running"** (printed at the end of a run): someone rebuilt
  during the run, so results may mix two builds. Rebuild once and run again.
- **`ERR_CONNECTION_REFUSED` halfway through a run**: Playwright reused a preview server that another
  process started and then stopped. Start your own first (`node scripts/serve.mjs &`), run the tests (it is
  reused), then stop it. On a shared machine, copy `scripts/serve.mjs` and the five `apps/<site>/dist`
  folders into one scratch directory with the same layout and serve that copy to freeze the build under test.
- **"The sites were built with production links"**: run `pnpm build:local`, not `pnpm build`.
- **`pnpm build:local` fails in `apps/design-system`**: the e2e suites need only the five sites —
  `JAFARI_LINKS=local pnpm -r --filter @jafari/site-main --filter @jafari/site-charts --filter
@jafari/site-storage --filter @jafari/site-nano --filter @jafari/site-terminal run build`.
- **A theme / menu test times out on a click**: the chrome contract (§7) changed; the failure message names
  the locator that did not match.
