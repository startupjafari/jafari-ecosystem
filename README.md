# JAFARI ecosystem — web platform

## Hosted multilingual ecosystem (v0.2)

The current hosted experience is implemented in **`apps/ecosystem`**. It consolidates the parent and four product sites under one origin, with 30 prerendered pages:

- `/ru/` — Русский
- `/kz/` — Қазақша (standard language metadata: `kk` / `kk-KZ`)
- `/en/` — English
- Each locale has `/products/charts/`, `/products/storage/`, `/products/nano/`, `/products/terminal/`, `/about/`, `/engineering/`, `/docs/`, `/privacy/`, `/terms/`.

```bash
pnpm install --frozen-lockfile
pnpm build                   # client + SSR + 30 static pages into root dist/
pnpm dev                     # serve the built ecosystem; default port 3001
pnpm dev:ecosystem            # Vite development server
pnpm typecheck
pnpm test
```

Set `PORT` or pass `--port` when serving. Localized links preserve the selected product and page. The unprefixed entry route uses the saved language, then browser preferences, with English as fallback. Language and appearance choices remain in local storage.

J geometry is shared by every product logo, favicon, touch icon and social image. Rebuild brand assets with `CHROMIUM_PATH=/usr/bin/chromium pnpm brand:assets`; localized social images use `node scripts/brand/render-social.mjs`. Kazakh content is implemented but has not received independent native-editor review.

The original separate-domain apps are retained for reference and deeper product examples. Use `pnpm dev:legacy`, `pnpm build:legacy`, `pnpm build:local` and `pnpm preview:legacy` for those apps. Their documentation below describes the original separate-domain deployment. The Sites manifest serves root `dist/` and retains its private audience.

The storage, Nano and Terminal interactions are explicitly labelled browser illustrations. Storage does not read file contents or upload files. Nano does not call a model, and Terminal does not execute commands. The Charts demo uses the published JAFARI Charts package with localized chart messages.

---

The web layer of the JAFARI ecosystem: the brand, one shared design system and the five websites of
the `jafari.tech` family. It is a pnpm monorepo of static, prerendered React sites (Vite 8,
React 19, Tailwind CSS 4, TypeScript 5.9).

The products themselves — Charts, Storage, Nano, Terminal — live in their **own repositories** and
are not modified from here. This repository only describes and demonstrates them, using facts from
the verified product briefs in [`documentation/products/`](documentation/products/).

Status: **v0.1.0, not deployed.** DNS, TLS and hosting for `*.jafari.tech` are not set up yet
(see [DEPLOYMENT.md](DEPLOYMENT.md)).

## Ecosystem map

| Site                   | What it presents                                                            | App                  | Dev port |
| ---------------------- | --------------------------------------------------------------------------- | -------------------- | -------- |
| `jafari.tech`          | The company and the ecosystem: products, engineering, about, docs hub       | `apps/main`          | 5300     |
| `charts.jafari.tech`   | JAFARI Charts — React data-visualisation library, with live demos           | `apps/charts`        | 5301     |
| `storage.jafari.tech`  | JAFARI Storage — self-hosted S3-compatible object storage                   | `apps/storage`       | 5302     |
| `nano.jafari.tech`     | JAFARI Nano — CPU-first local AI engine                                     | `apps/nano`          | 5303     |
| `terminal.jafari.tech` | JAFARI Terminal — local-first terminal, SSH, SFTP and tunnels desktop + CLI | `apps/terminal`      | 5304     |
| _internal_             | Living design-system documentation (not deployed publicly)                  | `apps/design-system` | 5310     |

Planned platform services — reserved in the architecture, shown as _planned_, **never linked and
without DNS records**: `account.jafari.tech` (one identity across products), `docs.jafari.tech`
(unified documentation), `status.jafari.tech` (service health).

## Product repositories

All under [github.com/startupjafari](https://github.com/startupjafari). Versions and stages as
recorded in `packages/shared-utils/src/products.ts`:

| Product         | Repository                                                                        | Version / stage                         | Licence                               |
| --------------- | --------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------- |
| JAFARI Charts   | [startupjafari/jafari-charts](https://github.com/startupjafari/jafari-charts)     | v0.1.0 on npm (`@startupjafari/charts`) | MIT                                   |
| JAFARI Storage  | [startupjafari/jafari-storage](https://github.com/startupjafari/jafari-storage)   | v0.2.0 release                          | Apache-2.0                            |
| JAFARI Nano     | [startupjafari/jafari-nano](https://github.com/startupjafari/jafari-nano)         | v0.1.0-dev, in development, no release  | none chosen yet — all rights reserved |
| JAFARI Terminal | [startupjafari/jafari-terminal](https://github.com/startupjafari/jafari-terminal) | v0.1.0 pre-release, not published       | none chosen yet — all rights reserved |

## Quick start

Requirements: Node 24 (`.nvmrc`) and pnpm 12.23 (`packageManager` in `package.json`).

```bash
nvm use                         # Node 24
npm install -g pnpm@12.23.0     # if pnpm 12 is not installed yet
pnpm install

pnpm dev                        # every app at once: sites on 5300–5304, design-system docs on 5310
pnpm dev:charts                 # one site (also dev:main, dev:storage, dev:nano, dev:terminal, dev:design)

pnpm build                      # production build of the five sites → apps/<site>/dist (links to https://*.jafari.tech)
pnpm preview                    # serve the built sites on http://localhost:5300–5304 (clean URLs, 404 page)
```

`pnpm build` writes production cross-site links. To click between the sites locally, build with
local links instead: `pnpm build:local && pnpm preview` (never deploy that output). Dev servers
bind to `127.0.0.1`.

## Repository layout

```
jafari-ecosystem/
├── apps/                 main, charts, storage, nano, terminal (static sites), design-system (internal docs)
├── packages/
│   ├── design-tokens/    colour, type, motion tokens (TS + tokens.css, --jf-*)
│   ├── design-system/    React components, site chrome (header, footer, navigation), Tailwind theme
│   ├── icons/            JAFARI logo, monogram, product marks, UI icons
│   ├── animations/       motion tokens, Reveal, reduced-motion hooks
│   ├── shared-utils/     product registry, site URLs, SEO head, theme, routing helpers
│   └── shared-config/    Vite site factory, prerenderer (HTML per route, sitemap, robots)
├── documentation/        brand/, architecture/, design-system/, products/ (verified product briefs)
├── tests/                unit (Vitest) and e2e / a11y / SEO / visual (Playwright)
├── scripts/              serve.mjs (static preview), csp-hash.mjs (CSP hash of the inline script)
├── deploy/               Caddy, nginx, static-host and container examples (nothing deployed)
└── .github/              CI workflow, Dependabot, disabled deploy example
```

Packages are source-only workspace packages (no build step); see [ARCHITECTURE.md](ARCHITECTURE.md)
for the contracts between them.

## Scripts

| Script                             | What it does                                                                    |
| ---------------------------------- | ------------------------------------------------------------------------------- |
| `pnpm dev`                         | All apps in dev mode (5300–5304, 5310)                                          |
| `pnpm dev:<site>`                  | One app: `main`, `charts`, `storage`, `nano`, `terminal`, `design`              |
| `pnpm build`                       | Production build of the five sites (client + SSR + prerender)                   |
| `pnpm build:all`                   | `build` plus the internal design-system docs app                                |
| `pnpm build:local`                 | Same with cross-site links to `localhost:5300–5304` (for local preview and e2e) |
| `pnpm preview`                     | Static server for the built sites, behaving like production hosting             |
| `pnpm lint` / `lint:fix`           | ESLint (zero warnings allowed) / with autofix                                   |
| `pnpm format` / `format:check`     | Prettier write / check                                                          |
| `pnpm typecheck`                   | TypeScript in the root and every package and app                                |
| `pnpm test` / `test:watch`         | Unit and component tests (Vitest)                                               |
| `pnpm test:e2e`                    | Playwright suites against the built sites (run `pnpm build:local` first)        |
| `pnpm test:visual`                 | Visual screenshot comparison (`test:visual:update` refreshes baselines)         |
| `pnpm check`                       | lint + format check + typecheck + unit tests + `build:all`                      |
| `node scripts/csp-hash.mjs [site]` | Prints the CSP `'sha256-…'` source of the inline theme script of a build        |

## Documentation

| Document                                                                                                                                   | Contents                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ARCHITECTURE.md](ARCHITECTURE.md)                                                                                                         | Decisions, layout, site anatomy, package contracts, honesty rules                                                                                                                                         |
| [PROJECT_DISCOVERY.md](PROJECT_DISCOVERY.md)                                                                                               | Survey of the product repositories, brief vs reality, risks                                                                                                                                               |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)                                                                                           | Tracks, phases, site content plan, quality gates                                                                                                                                                          |
| [BRAND_BOOK.md](BRAND_BOOK.md)                                                                                                             | Brand: logo, marks, colour, typography, voice                                                                                                                                                             |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)                                                                                                       | Tokens, components and their props, usage rules                                                                                                                                                           |
| [DEPLOYMENT.md](DEPLOYMENT.md)                                                                                                             | Hosting options, DNS, TLS, security headers, release and rollback                                                                                                                                         |
| [TESTING.md](TESTING.md)                                                                                                                   | Test suites, how to run them, baselines                                                                                                                                                                   |
| [CONTRIBUTING.md](CONTRIBUTING.md)                                                                                                         | Workflow, code style, adding sites, pages and components, checklists                                                                                                                                      |
| [CHANGELOG.md](CHANGELOG.md)                                                                                                               | Release history                                                                                                                                                                                           |
| [documentation/products/](documentation/products/)                                                                                         | Verified product briefs: [Charts](documentation/products/charts.md), [Storage](documentation/products/storage.md), [Nano](documentation/products/nano.md), [Terminal](documentation/products/terminal.md) |
| [documentation/brand/](documentation/brand/), [architecture/](documentation/architecture/), [design-system/](documentation/design-system/) | Supporting material for the documents above                                                                                                                                                               |

## Honesty rules

Every page follows these rules (full text: [ARCHITECTURE.md §6](ARCHITECTURE.md#6-honesty-rules-apply-to-every-page)):

1. Product facts come only from `documentation/products/*.md`.
2. Versions and release stages are shown as they are; unreleased products get "View on GitHub" /
   "Build from source", never "Download".
3. Interface previews of native or server products are labelled "Interface preview" / "Demo data"
   and never pretend to upload, connect or run anything.
4. Numbers are quoted only with their source caveat (machine, date); no invented benchmarks.
5. No made-up contact addresses, customers, testimonials, certifications or security guarantees.
6. Licences are stated exactly: Charts MIT, Storage Apache-2.0; Nano and Terminal have no licence
   yet and are never called open source.
7. Account, Docs and Status are shown as planned and never linked.

## Licence and contact

This repository has no open-source licence (`"license": "UNLICENSED"` in `package.json`); all
rights reserved. Contact and issues go through GitHub:
[github.com/startupjafari](https://github.com/startupjafari).
