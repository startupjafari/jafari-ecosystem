# Project Discovery — JAFARI ecosystem

Date: 2026-12-03 · Phase 0 · Read-only survey of `~/projects-me`

## 1. Workspace

`~/projects-me` is not a repository itself; it contains independent Git repositories:

| Folder            | Remote (GitHub, all public)   | Branch at survey          | What it is                                                                                                    |
| ----------------- | ----------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `jafari-charts`   | startupjafari/jafari-charts   | `feat/unified-site`       | React chart library (pnpm monorepo), published to npm as `@startupjafari/charts@0.1.0` (MIT)                  |
| `jafari-storage`  | startupjafari/jafari-storage  | `main`                    | S3-compatible object storage engine in Rust + React operator console; release v0.2.0 (Apache-2.0)             |
| `jafari-nano`     | startupjafari/jafari-nano     | `fix/interactive-quality` | CPU-first local AI engine in Rust (CLI, HTTP API, Tauri desktop, SDKs); v0.1.0-dev, no release, no licence    |
| `jafari-terminal` | startupjafari/jafari-terminal | `release/v0.1.0`          | Tauri 2 desktop + Rust CLI for terminals/SSH/SFTP/tunnels; v0.1.0 not published, no licence                   |
| `studenthub`      | startupjafari/studenthub      | `develop`                 | University platform (NestJS + Next.js); the first integration target of Charts/Storage. Not part of this work |

No repository contains a JAFARI brand, a jafari.tech website or a shared web design system. There is no DNS,
hosting or CI configuration for any `*.jafari.tech` domain in any repository.

## 2. Products (verified facts)

Detailed, source-linked briefs — the only allowed source of product claims on the websites:

- [documentation/products/charts.md](documentation/products/charts.md)
- [documentation/products/storage.md](documentation/products/storage.md)
- [documentation/products/nano.md](documentation/products/nano.md)
- [documentation/products/terminal.md](documentation/products/terminal.md)

Summary of what matters for the web platform:

|                           | Charts                                  | Storage                                            | Nano                              | Terminal                                            |
| ------------------------- | --------------------------------------- | -------------------------------------------------- | --------------------------------- | --------------------------------------------------- |
| Category (real)           | React data-visualisation library        | Self-hosted S3-compatible object storage           | CPU-first local AI engine         | Local-first terminal/SSH/SFTP/tunnels desktop + CLI |
| Version / stage           | 0.1.0 on npm                            | 0.2.0 GitHub Release, GHCR image, Helm chart       | 0.1.0-dev, no release             | 0.1.0, not published                                |
| Licence                   | MIT                                     | Apache-2.0                                         | none chosen (all rights reserved) | none chosen (all rights reserved)                   |
| Can run in a browser demo | **Yes** — the real npm package          | No (server). Console is React but needs the server | No (native daemon)                | No (native desktop)                                 |
| Existing visual identity  | blue (`#3B82F6`), Inter, StudentHub kit | blue console, database favicon                     | blue app icon "n"                 | new `>_` app icon (blue on dark glass)              |
| Docs language             | English                                 | English                                            | Russian                           | Russian                                             |

### Differences between the brief and reality (and how the sites handle them)

| Brief says                                                                                                 | Reality                                                                                                                                                                        | Decision                                                                                                                                                                                             |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Charts: Sankey in the gallery                                                                              | No Sankey in the library (not built, not planned)                                                                                                                              | Gallery shows the 20 real chart types; Sankey is not shown and not claimed                                                                                                                           |
| Storage: "file storage platform" with folders, upload/download, preview, sharing, public links, versioning | S3-compatible _object_ storage; versioning, presigned URLs and bucket policies exist; the console object browser is **read-only**; no share-link feature, no upload in console | Site presents object storage honestly; the "file management demonstration" is a labelled interface preview of the real console layout with sample data; "sharing" = presigned URLs + bucket policies |
| Nano: CPU/GPU, desktop interface, OpenAI-compatible API                                                    | CPU path verified on Linux x86_64; GPU detection/offload exists but is **untested on hardware**; desktop has no installers; OpenAI-compatible API exists                       | GPU shown as "detection + optional offload, untested"; installation = build from source; no download buttons                                                                                         |
| Terminal: Docker, monitoring, process management, deployments, automation, logs                            | None of these exist. Agentless host metrics in the status bar, snippets, scriptable CLI, session logs do                                                                       | Site shows only real features; uses "agentless server metrics", "snippets + scriptable CLI" wording                                                                                                  |
| Performance claims                                                                                         | Each repo has measured numbers with caveats (machine, date)                                                                                                                    | Numbers are quoted only with their caveat; no invented benchmarks                                                                                                                                    |

## 3. Toolchain found in the product repos

| Concern         | Found                                                                                     | Used here                                                     |
| --------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Package manager | pnpm 12.23 workspaces                                                                     | same                                                          |
| Node            | 24 via nvm (system node is 20)                                                            | `.nvmrc` = 24                                                 |
| UI              | React 19.3, Vite 8, Tailwind 4.3, Radix, lucide-react, StudentHub-derived kit             | same stack, new JAFARI design system                          |
| Tests           | Vitest 5 + Testing Library; Playwright 1.64.1 + axe-core; visual tests in Docker (Charts) | same; Playwright Chromium locally                             |
| Lint/format     | ESLint 10 flat config + typescript-eslint, Prettier 3 (`singleQuote`, `printWidth 100`)   | same rules                                                    |
| CI              | GitHub Actions per repo                                                                   | `.github/workflows/ci.yml` added for this repo                |
| Fonts           | Inter Variable via @fontsource                                                            | Geist Sans/Mono via @fontsource-variable (OFL), per the brief |

Machine: WSL2, 4 cores, 11 GiB RAM; Chromium for Playwright cached in `~/.cache/ms-playwright`; Docker available.

## 4. Constraints and decisions taken from discovery

1. **Do not modify product repositories.** The websites live in a new repository `jafari-ecosystem`; product
   repos are referenced (GitHub links, npm package), never rewritten.
2. **Separate repos ⇒ shared design system as workspace packages here**, versioned with this repo; publishing
   them for product apps is a later, explicit step (CONTRIBUTING.md).
3. **Charts demos use the real `@startupjafari/charts@0.1.0` from npm** (SSR- and hydration-tested upstream).
4. **Storage/Nano/Terminal demos are faithful interface previews**, built from the documented UI layouts and
   real CLI/API transcripts in the briefs, labelled as previews with sample data.
5. **Unreleased products get no download CTAs.** Nano: build from source. Terminal: build from source /
   GitHub. Storage: Docker image, Helm chart, release archives exist.
6. **Licences are stated exactly**; Nano and Terminal are "source-available, licence to be decided".
7. **No contact addresses exist in any repo** → none are invented; contact = GitHub.
8. **Account / Docs / Status** are reserved in architecture and navigation as _planned_, never linked.

## 5. Risks

| Risk                                                                      | Mitigation                                                                                                                                            |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brand accent for Terminal (orange) differs from its shipped blue app icon | BRAND_BOOK documents the transition; product repo unchanged                                                                                           |
| Product facts drift (new releases)                                        | Briefs carry a date and source commit; product registry (`shared-utils/products.ts`) is the single place for versions/stages                          |
| Visual sameness across four product sites                                 | Each product site has its own interior motif and demo type (live charts / console preview / compute core + CLI / desktop window) on the shared chrome |
| DNS/SSL not set up                                                        | DEPLOYMENT.md lists required records; nothing is deployed from here without the owner's approval                                                      |
