# Testing — JAFARI ecosystem web platform

`./deploy.sh test` runs exactly what CI runs (`.github/workflows/ci.yml`):

| Step                     | Command                                                     | What it checks                                                                                                                                         |
| ------------------------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Lint                     | `pnpm lint`                                                 | ESLint, zero warnings                                                                                                                                  |
| Format                   | `pnpm format:check`                                         | Prettier                                                                                                                                               |
| Types                    | `pnpm typecheck`                                            | TypeScript in the root, the website and every package                                                                                                  |
| Unit and component tests | `pnpm test`                                                 | Vitest (jsdom), see below                                                                                                                              |
| Production build         | `pnpm build`                                                | client + SSR + prerender of 30 pages into `dist/`                                                                                                      |
| Pages and links          | `node scripts/check-ecosystem.mjs`                          | every page of every locale: `lang`, one `<h1>`, title/description, hreflang alternates, unique IDs, internal links and fragments resolve, assets exist |
| CSP of the server form   | `node scripts/csp-hash.mjs --check deploy/docker/Caddyfile` | every inline script of the build is allowed by the container's CSP                                                                                     |
| Shell                    | `shellcheck deploy.sh`                                      | the entry point script (skipped locally with a warning if shellcheck is missing)                                                                       |

`pnpm check` runs all of them except shellcheck (`check:site` = pages/links + CSP).

## Where the tests are

- `apps/ecosystem/src/**/*.test.ts(x)` — routing, home, product and editorial pages, demos,
  preferences (language, theme, motion) in RU/KZ/EN.
- `packages/*/src/**/*.test.ts(x)` — design tokens (sync and contrast), icons, animations hooks,
  design-system components and chrome.
- `tests/unit/` — package registries and helpers: products, sites, routes, SEO head, theme.

Run one file: `pnpm exec vitest run apps/ecosystem/src/routing.test.ts`; watch mode: `pnpm test:watch`.

## Manual checks

`./deploy.sh up preview` serves the production build on `http://127.0.0.1:3002/` (per-locale 404
pages like the server); `./deploy.sh up container` runs the real server image on
`http://127.0.0.1:8080/` with its security headers. Check keyboard navigation, both themes,
reduced motion, 390 px and 1440 px widths and the browser console (no CSP violation) there.

The former Playwright suites (smoke, links, navigation, responsive, a11y, SEO, performance,
visual) targeted the five removed separate-domain sites and were removed with them; the page and
link checks above cover the static output of the website.
