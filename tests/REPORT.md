# QA report — run 1 (skeleton sites, 2026-12-03)

Written by the QA track (Agent 9); saved by the lead. Later runs are appended below.

Coverage: 5 sitemap pages, 5 × `/404`, 5 × unknown path. Chromium 156, Playwright 1.64.1, Node 24.21, 2 workers.

## Unit (Vitest)

sites 13/13 · routes 17/17 · seo 13/13 · theme 29/29 · products 14/14 · prerender 7/7 — **89/89**; whole repo 309/309.

## E2E (Playwright) — 319 passed · 87 failed · 53 skipped (5.2 min)

| Suite                 | desktop              | tablet               | mobile               |
| --------------------- | -------------------- | -------------------- | -------------------- |
| smoke                 | 15 ✓ · 5 ✗           | 15 ✓ · 5 ✗           | 15 ✓ · 5 ✗           |
| links                 | 0 ✓ · 5 ✗            | —                    | —                    |
| navigation            | 31 ✓ · 9 ✗ · 11 skip | 26 ✓ · 4 ✗ · 21 skip | 26 ✓ · 4 ✗ · 21 skip |
| responsive (9 widths) | 45 ✓ · 45 ✗          | —                    | —                    |
| a11y (dark + light)   | 40 ✓                 | 40 ✓                 | 40 ✓                 |
| seo                   | 16 ✓ · 5 ✗           | —                    | —                    |
| performance           | 5 ✓                  | —                    | 5 ✓                  |

Visual: 45 baselines written, 45/45 on compare. Performance: JS 100.4 KB gzip (budget 200), CSS 14.3 KB, fonts 28.7 KB, LCP 44–112 ms, CLS ≤ 0.0007.

## Failures by owner

| Id  | Owner         | Issue                                                                                             | State                                                   |
| --- | ------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| L1  | lead          | prerender used string replacement; `$&`, `$'` in markup corrupted output                          | fixed (function replacers)                              |
| L2  | lead          | stale per-origin localStorage beat the newer shared `.jafari.tech` cookie                         | fixed (cookie first)                                    |
| L3  | lead          | `scripts/serve.mjs` served `/404` with status 200 (tried `<path>.html`)                           | fixed (same resolution as nginx/Caddy)                  |
| L4  | lead          | `pnpm build` aborted when the design-system docs app failed                                       | fixed (`build` = five sites, `build:all` adds docs app) |
| L5  | lead          | `linkMode()` read `import.meta` indirectly, so Vitest could not stub it                           | fixed (literal `import.meta.env.VITE_JAFARI_LINKS`)     |
| L6  | lead          | `HeadOptions.themeColor` accepted but never rendered                                              | fixed (option removed; theme-color is in index.html)    |
| M1  | site:main     | `/engineering`, `/about`, `/docs`, `/privacy`, `/terms` missing (linked from every header/footer) | fixed in run 2 (pages built)                            |
| M2  | site:main     | `#products` missing (header CTA)                                                                  | fixed in run 2                                          |
| M3  | site:main     | no primary CTA in `<main>` (`data-cta="primary"` or design-system primary button)                 | fixed in run 2                                          |
| M4  | site:main     | meta description too short (50–170 required)                                                      | fixed in run 2                                          |
| S1  | product sites | `#features`, `#examples`, `#docs`, `#get-started` missing                                         | fixed in run 2                                          |
| S2  | product sites | no primary CTA in `<main>`                                                                        | fixed in run 2                                          |
| S3  | product sites | meta descriptions too short                                                                       | fixed in run 2                                          |

Clean on every page: no console/page errors or hydration mismatches, no failed requests, no horizontal overflow at 9 widths,
no broken images, valid robots/sitemaps, unique titles, correct canonical/OG/Twitter tags, noindex on 404, no links to
planned services, no mailto/tel, external links only to github.com with `rel="noopener"`.

# QA report — run 2 (all five sites complete, 2026-12-03)

Run by the lead after waves 1–2. Same environment as run 1. 7 + 4 × 2 sitemap/404 pages, plus an unknown path per site.

- **Unit (Vitest):** 29 files, **310/310**.
- **Static checks:** `pnpm lint` (0 warnings), `pnpm typecheck`, `pnpm format:check` (whole repo), production `pnpm build`
  (no `localhost:530x` links in HTML), `pnpm build:design`, CSP hash in all five deploy examples matches the build.
- **E2E (Playwright): 557 passed · 0 failed · 62 skipped (10.0 min).** Skips are by design: desktop-menu tests at
  mobile widths and vice versa, in-page-navigation checks on pages without one.

| Suite                 | desktop | tablet | mobile |
| --------------------- | ------- | ------ | ------ |
| smoke                 | 30      | 30     | 30     |
| links                 | 10      | —      | —      |
| navigation            | 56      | 56     | 56     |
| responsive (9 widths) | 135     | —      | —      |
| a11y (dark + light)   | 60      | 60     | 60     |
| seo                   | 26      | —      | —      |
| performance           | 5       | —      | 5      |

- **Visual:** 60 baselines (5 sites, 1440/768/390, home pages in both themes, sub-pages and 404 in dark), 60/60.

Finding (lead, manual CLS trace):

| Id  | Owner  | Issue                                                                                                                                                                                                      | State          |
| --- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| P1  | shared | Font swap shifted the layout: Geist was discovered only after the CSS and painted over a wider system fallback. Nano home CLS 0.091 desktop / 0.17 mobile (budget 0.1; the e2e run passed only by timing). | fixed in run 3 |

# QA report — run 3 (final gate, 2026-12-03)

Fix for P1: Geist Latin subsets preloaded on every page (`jafariFontPreload`), metric-matched `Geist Fallback`
(`size-adjust` + ascent/descent overrides on local Arial-compatible fonts), and the two hero rows that sat exactly
on their wrap point at 390 px (main CTAs, Nano badges) stack below `sm`.

- **Unit 310/310 · lint · typecheck · format:check · production build · CSP check:** green.
- **E2E: 557 passed · 0 failed · 62 skipped (9.8 min).**
- **Visual:** 2 intended diffs (Nano home 390, badges now on two lines) reviewed and re-baselined; then **60/60**.
- **CLS with the web font delayed by 1.5 s** (fallback visible, then swap): main 0 / 0.0002, charts 0.0002 / 0.0004,
  storage 0 / 0.0003, nano 0.0002 / 0.0004, terminal 0.079 / 0.025 (390 / 1440 px). Normal load: 0 everywhere.

Performance (home pages, localhost, no throttling; KB = KiB):

| Site     | JS gzip | CSS gzip | Fonts | Requests | LCP desktop / mobile | CLS |
| -------- | ------- | -------- | ----- | -------- | -------------------- | --- |
| main     | 128.7   | 17.1     | 51.3  | 5        | 144 / 80 ms          | 0   |
| charts   | 189.7   | 18.1     | 51.3  | 5        | 232 / 200 ms         | 0   |
| storage  | 142.9   | 16.4     | 51.3  | 5        | 144 / 124 ms         | 0   |
| nano     | 136.9   | 16.4     | 63.9  | 6        | 168 / 108 ms         | 0   |
| terminal | 138.7   | 16.4     | 57.0  | 6        | 184 / 144 ms         | 0   |

Budgets: JS 200 KB gzip, CLS 0.1, LCP 2.5 s — all met. Charts' home HTML is 105 KB gzip because all 33 charts are
server-rendered (content is visible before JavaScript).

Open, not blocking (owners outside this repository or by design):

- Charts library (`jafari-charts` repo): legend buttons ~21 px tall (WCAG 2.5.8 when a legend wraps — site overrides
  to 24 px), HorizontalBarChart clips its longest label with inherited fonts, PNG/SVG export does not embed web fonts,
  CalendarHeatmap cells collapse on phones (site uses a horizontal scroller).
- Visual baselines are Linux/Chromium-specific and 48 MB; move them to Git LFS before the first push.
- Real Safari/Firefox, Windows and macOS browsers and a hosted deploy (HTTP headers, TLS) are not verified.
