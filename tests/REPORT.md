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
| M1  | site:main     | `/engineering`, `/about`, `/docs`, `/privacy`, `/terms` missing (linked from every header/footer) | open → wave 2                                           |
| M2  | site:main     | `#products` missing (header CTA)                                                                  | open → wave 2                                           |
| M3  | site:main     | no primary CTA in `<main>` (`data-cta="primary"` or design-system primary button)                 | open → wave 2                                           |
| M4  | site:main     | meta description too short (50–170 required)                                                      | open → wave 2                                           |
| S1  | product sites | `#features`, `#examples`, `#docs`, `#get-started` missing                                         | open → wave 2                                           |
| S2  | product sites | no primary CTA in `<main>`                                                                        | open → wave 2                                           |
| S3  | product sites | meta descriptions too short                                                                       | open → wave 2                                           |

Clean on every page: no console/page errors or hydration mismatches, no failed requests, no horizontal overflow at 9 widths,
no broken images, valid robots/sitemaps, unique titles, correct canonical/OG/Twitter tags, noindex on 404, no links to
planned services, no mailto/tel, external links only to github.com with `rel="noopener"`.
