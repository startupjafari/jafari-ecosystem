# JAFARI ecosystem — web platform

The web layer of the JAFARI ecosystem: the brand, the design system and the multilingual website.
The website is one static, prerendered React app, **`apps/ecosystem`**, with 30 pages under one origin:

- `/ru/` — Русский
- `/kz/` — Қазақша (standard language metadata: `kk` / `kk-KZ`)
- `/en/` — English
- Each locale has `/products/charts/`, `/products/storage/`, `/products/nano/`, `/products/terminal/`,
  `/about/`, `/engineering/`, `/docs/`, `/privacy/`, `/terms/`.

The unprefixed entry route uses the saved language, then browser preferences, with English as
fallback. The Storage, Nano and Terminal interactions are labelled browser illustrations: Storage
does not read file contents or upload files, Nano does not call a model, Terminal does not execute
commands. The Charts demo uses the published JAFARI Charts package. Kazakh content has not yet
received independent native-editor review.

The products themselves — Charts, Storage, Nano, Terminal — live in their **own repositories** and
are not modified from here. Product facts come only from the verified briefs in
[`documentation/products/`](documentation/products/). Status: **not deployed** — DNS and TLS for
`jafari.tech` are not set up yet ([DEPLOYMENT.md](DEPLOYMENT.md)).

## Quick start

Everything runs through `./deploy.sh`. It picks Node from `.nvmrc` through nvm by itself and
installs dependencies with pnpm (`packageManager` in `package.json`) when needed.

```bash
./deploy.sh doctor        # tools, versions, free ports
./deploy.sh up            # Vite dev server: http://127.0.0.1:3001/
./deploy.sh status        # name  state  address
./deploy.sh logs          # follow the dev server log (-n: print and exit)
./deploy.sh down          # stop everything deploy.sh started
```

The dev server listens on `127.0.0.1` only. To open it from another device on the LAN, set
`DEPLOY_HOST_BIND=0.0.0.0` (in `deploy.env` or the environment).

## deploy.sh

| Command                                  | What it does                                                                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `./deploy.sh help`                       | Commands and components                                                                          |
| `./deploy.sh doctor`                     | Tools and versions (bash, git, curl, Node, pnpm; Docker, ssh, shellcheck optional), free ports   |
| `./deploy.sh up [component]`             | Build if needed and start in the background (pid and log under `.deploy/`)                       |
| `./deploy.sh down [component]`           | Stop what the script started; without a component, everything                                    |
| `./deploy.sh restart [component]`        | `down` + `up`                                                                                    |
| `./deploy.sh status`                     | `name  state  address` per component; exit 1 if nothing runs or a started component is unhealthy |
| `./deploy.sh logs [component] [-n]`      | Tail the log, follows by default                                                                 |
| `./deploy.sh reset [component] [--yes]`  | `down` + delete local data: log; `preview` also `dist/`, `work/`; `container` also its image     |
| `./deploy.sh build`                      | Production build into `dist/`                                                                    |
| `./deploy.sh test`                       | What CI runs: lint, format, types, unit tests, build, page/link/CSP checks, shellcheck           |
| `./deploy.sh switch <ref>` / `switch -`  | Refuses a dirty tree; `down` → `git switch` → build → `up`; `-` returns to the previous ref      |
| `./deploy.sh config`                     | Effective settings and their source (default, `deploy.env`, environment)                         |
| `./deploy.sh seed` / `unseed`            | Exit 2: the site has no runtime data (demos use built-in sample values)                          |
| `./deploy.sh server <action> [--host H]` | The Docker form on a host over ssh — see below                                                   |

Components (default `site`):

| Component   | What runs                                                            | Default address          |
| ----------- | -------------------------------------------------------------------- | ------------------------ |
| `site`      | Vite dev server of `apps/ecosystem` (hot reload)                     | `http://127.0.0.1:3001/` |
| `preview`   | Production build of `dist/`, served by `scripts/serve-ecosystem.mjs` | `http://127.0.0.1:3002/` |
| `container` | The server image (`deploy/docker`), built and run with Docker        | `http://127.0.0.1:8080/` |

Server (`DEPLOY_HOST` or `--host user@host`; the ssh user needs Docker without sudo):

| Action                         | What it does                                                                                               |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `server install [ref]`         | Ships `git archive <ref>` (default `origin/main`) to `~/jafari-ecosystem`, builds and starts the container |
| `server update [ref\|version]` | Same for another branch, tag or commit; the previous sources stay in `src.prev` (static site: no data)     |
| `server status`                | Container state, `/healthz`, deployed ref; exit 1 if not healthy                                           |
| `server logs [-n]`             | Container log                                                                                              |
| `server down`                  | Stops the container; sources stay                                                                          |
| `server backup`                | Exit 2: nothing to back up, any version is rebuilt from git                                                |

Add `--dry-run` to print the ssh commands instead of running them. The container serves plain HTTP
on `127.0.0.1:8080` of the server; TLS is terminated in front of it ([DEPLOYMENT.md](DEPLOYMENT.md)).

Settings: copy [`deploy.env.example`](deploy.env.example) to `deploy.env` (git-ignored) or export the
`DEPLOY_*` variables; the environment wins. Exit codes: 0 success, 1 failure, 2 wrong call or not
applicable.

## Repository layout

```
jafari-ecosystem/
├── deploy.sh             the single entry point (see above); deploy.env.example
├── apps/ecosystem/       the website (RU/KZ/EN), motion contract in MOTION.md
├── packages/
│   ├── design-tokens/    colour, type, motion tokens (TS + tokens.css, --jf-*)
│   ├── design-system/    React component library, site chrome, Tailwind theme
│   ├── icons/            JAFARI logo, monogram, product marks (geometry used by the website)
│   ├── animations/       motion tokens, Reveal, reduced-motion hooks
│   └── shared-utils/     product registry, SEO head, theme, routing helpers
├── documentation/        brand/, architecture/, design-system/, implementation/, products/
├── tests/unit/           unit tests of the packages (Vitest); app tests live next to the code
├── scripts/              prerender, static preview, page/link checker, CSP hashes, brand assets
├── deploy/docker/        the server form: Dockerfile, compose.yaml, Caddyfile
└── .github/              CI workflow, Dependabot
```

Brand assets: `pnpm brand:assets` (favicon, touch icon, brand sheets) and
`node scripts/brand/render-social.mjs` (localized social images); both need Playwright's Chromium
(`CHROMIUM_PATH=/usr/bin/chromium` to use a system one).

## Product repositories

All under [github.com/startupjafari](https://github.com/startupjafari). Versions and stages as
recorded in `packages/shared-utils/src/products.ts`:

| Product         | Repository                                                                        | Version / stage                         | Licence                               |
| --------------- | --------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------- |
| JAFARI Charts   | [startupjafari/jafari-charts](https://github.com/startupjafari/jafari-charts)     | v0.1.0 on npm (`@startupjafari/charts`) | MIT                                   |
| JAFARI Storage  | [startupjafari/jafari-storage](https://github.com/startupjafari/jafari-storage)   | v0.2.0 release                          | Apache-2.0                            |
| JAFARI Nano     | [startupjafari/jafari-nano](https://github.com/startupjafari/jafari-nano)         | v0.1.0-dev, in development, no release  | none chosen yet — all rights reserved |
| JAFARI Terminal | [startupjafari/jafari-terminal](https://github.com/startupjafari/jafari-terminal) | v0.1.0 pre-release, not published       | none chosen yet — all rights reserved |

## Documentation

| Document                                                                                                                                   | Contents                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ARCHITECTURE.md](ARCHITECTURE.md)                                                                                                         | Decisions, layout, site anatomy, package contracts, honesty rules                                                                                                                                         |
| [PROJECT_DISCOVERY.md](PROJECT_DISCOVERY.md)                                                                                               | Survey of the product repositories, brief vs reality, risks                                                                                                                                               |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)                                                                                           | Tracks, phases, site content plan, quality gates                                                                                                                                                          |
| [BRAND_BOOK.md](BRAND_BOOK.md)                                                                                                             | Brand: logo, marks, colour, typography, voice                                                                                                                                                             |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)                                                                                                       | Tokens, components and their props, usage rules                                                                                                                                                           |
| [DEPLOYMENT.md](DEPLOYMENT.md)                                                                                                             | Server form, install, update and rollback, TLS, DNS, security headers                                                                                                                                     |
| [TESTING.md](TESTING.md)                                                                                                                   | What `deploy.sh test` and CI check, where the tests are                                                                                                                                                   |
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
