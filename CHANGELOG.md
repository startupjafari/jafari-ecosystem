# Changelog

All notable changes to this repository are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the platform follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Websites are deployed per site; this
log versions the repository as a whole.

## [Unreleased]

### Added

- **`deploy.sh`** — the single entry point shared with the other Jafari repositories: `help`,
  `doctor`, `up|down|restart|logs|reset [site|preview|container]`, `status`, `build`, `test`,
  `switch <ref>|-`, `config`, `server install|update|status|logs|down` over ssh (with `--dry-run`);
  `seed`/`unseed` and `server backup` exit 2 (the site has no data). Settings in `deploy.env`
  (`deploy.env.example`), state in `.deploy/`. CI runs `shellcheck deploy.sh`.

### Changed

- The Vite dev server and the static preview bind to `127.0.0.1` by default; LAN exposure is
  opt-in (`DEPLOY_HOST_BIND=0.0.0.0`). Port and address come from `DEPLOY_PORT_SITE` /
  `DEPLOY_HOST_BIND`; `pnpm dev:ecosystem` still works on `127.0.0.1:3001`. `pnpm dev` now starts
  the Vite dev server (the static server is `pnpm preview`).
- The Docker form (`deploy/docker`) serves the website (`dist/`) instead of the five removed
  sites: one site on `:8080` for any host, per-locale 404 pages, CSP hashes for the theme script
  and the language redirects (checked by `pnpm check:site` in CI and in the image build);
  `compose.yaml` takes the `DEPLOY_*` names, ports and labels.
- CI: one job (lint, format, types, unit tests, build, page/link and CSP checks, shellcheck);
  the e2e job against the removed sites is gone. `pnpm check` = the same gate.
- README, DEPLOYMENT.md, TESTING.md and CONTRIBUTING.md describe the single app and `deploy.sh`.

### Removed

- The separate-domain apps kept for reference (`apps/main`, `apps/charts`, `apps/storage`,
  `apps/nano`, `apps/terminal`), the design-system docs app (`apps/design-system`),
  `packages/shared-config` (their Vite factory and prerenderer), `scripts/serve.mjs`, the Playwright
  suites and config that targeted those sites, the per-site deploy variants (`deploy/caddy`,
  `deploy/nginx`, `deploy/static`, `.github/workflows/deploy.yml.example`) and the scripts
  `dev:<site>`, `dev:design`, `dev:legacy`, `build:local`, `build:legacy`, `build:design`,
  `build:all`, `preview:legacy`, `test:e2e`, `test:visual*`, `test:smoke|a11y|perf`.

### Changed

- **Ecosystem site motion redesign** (`apps/ecosystem`, branch `feat/motion-redesign`): new design
  language and motion system without an animation library (reveal-on-scroll, kinetic headlines,
  pointer spotlight, data beams, scroll timelines, cross-document view transitions, circular theme
  reveal), redesigned shell, home, product pages, editorial pages and demos. Contract in
  `apps/ecosystem/MOTION.md`; details, validation and limits in
  `documentation/implementation/ecosystem-v03-motion.md`.
- Per-locale font preloads (Geist and Geist Mono; cyrillic for RU, cyrillic + cyrillic-ext for
  KZ) and `em` instead of `ch` measures: layout shift 0 on all 30 pages.
- Terminal demo follows the product brief: agentless server metrics in the status bar, labels
  marked as translated for the preview.

### Fixed

- Home and product bento styles no longer override each other (area-scoped class names).

## [0.1.0] - 2026-12-03

Initial JAFARI ecosystem web platform.

### Added

- **Monorepo** `jafari-ecosystem` (pnpm 12 workspaces, Node 24, React 19, Vite 8, Tailwind CSS 4,
  TypeScript 5.9) — the same toolchain as the product repositories.
- **Five static, prerendered websites**, each an independent deployment target:
  `jafari.tech` (`apps/main`), `charts.jafari.tech`, `storage.jafari.tech`, `nano.jafari.tech` and
  `terminal.jafari.tech` (`apps/<product>`). Every route is written as real HTML
  (`<route>/index.html`, clean URLs) plus `404.html`, `sitemap.xml` and `robots.txt`.
- **Site pipeline** (`@jafari/shared-config`): shared Vite site factory, SSR build and static
  prerenderer; no-flash theme boot script injected into every page.
- **Cross-site link registry** (`@jafari/shared-utils`): product registry with honest release
  stages, site URLs with `production` and `local` link modes (`pnpm build:local`), SEO head
  rendering (canonical, Open Graph, Twitter, JSON-LD), shared theme preference (localStorage + a
  `.jafari.tech` cookie holding only `light`/`dark`), route matching.
- **Design tokens** (`@jafari/design-tokens`): `--jf-*` custom properties for dark and light
  themes, product accents via `data-accent` (brand, charts, storage, nano, terminal); Tailwind's
  default palette removed.
- **Design system** (`@jafari/design-system`): React components and the global site chrome —
  header, products menu, mobile navigation, product sub-navigation, footer, theme toggle, skip
  link — plus an internal living-docs app (`apps/design-system`, not deployed).
- **Brand assets** (`@jafari/icons`): JAFARI logo, monogram, product marks and lockups, UI icon
  set; favicons and social images per site.
- **Motion** (`@jafari/animations`): motion tokens, `Reveal`, reduced-motion hooks, CSS utilities;
  everything respects `prefers-reduced-motion`.
- **Product content from verified briefs** (`documentation/products/*.md`): live demos with the
  real `@startupjafari/charts@0.1.0`; labelled interface previews for Storage, Nano and Terminal.
- **Performance**: every page is static HTML; initial JS 129–190 KB gzip per site (budget 200 KB);
  Geist Latin subsets are preloaded and a metric-matched `Geist Fallback` face keeps font swaps
  from shifting the layout.
- **Tests**: Vitest unit and component tests; Playwright suites against the static build (smoke,
  links, navigation, responsive at nine widths, accessibility with axe in both themes, SEO,
  performance budgets, visual baselines). Prettier check added to CI and `pnpm check`.
- **Delivery**: GitHub Actions CI (lint, typecheck, unit tests, production build, e2e on
  Chromium, CSP-hash check), Dependabot, a disabled deploy workflow example; deployment
  examples for Caddy, nginx, static hosts and a non-root container image (`deploy/`);
  `scripts/serve.mjs` static preview and `scripts/csp-hash.mjs`.
- **Documentation**: README, ARCHITECTURE, PROJECT_DISCOVERY, IMPLEMENTATION_PLAN, BRAND_BOOK,
  DESIGN_SYSTEM, TESTING, DEPLOYMENT, CONTRIBUTING.

### Notes

- Nothing is deployed: DNS, TLS certificates and hosting for `*.jafari.tech` are not set up, and the
  repository has no GitHub remote yet (DEPLOYMENT.md lists the external setup).
- Account, Docs and Status (`account.`, `docs.`, `status.jafari.tech`) are reserved as planned
  services and are not linked.
- Product repositories were not modified. Product versions shown: Charts 0.1.0 (npm, MIT),
  Storage 0.2.0 (Apache-2.0), Nano 0.1.0-dev (no release, no licence yet), Terminal 0.1.0
  (pre-release, not published, no licence yet).
- No analytics, tracking, backend or secrets are included.

<!-- Add version compare links here once the GitHub remote exists (it has not been created yet). -->
