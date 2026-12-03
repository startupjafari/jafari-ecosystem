# Implementation Plan — JAFARI ecosystem web platform

Date: 2026-12-03 · See [ARCHITECTURE.md](ARCHITECTURE.md) for contracts and file ownership.

## Agents and tracks

| Agent | Role                                      | Track output                                                                                                         |
| ----- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 0     | Lead Architect / Coordinator              | discovery, architecture, scaffold, contracts, integration, dependency installs, final gate, git                      |
| —     | 4 read-only product researchers (Phase 0) | `documentation/products/*.md` (verified facts per product)                                                           |
| 1     | Creative Director / Brand                 | BRAND_BOOK.md, `@jafari/icons` (logo, monogram, product marks, UI icon set), favicons, OG images                     |
| 2     | Design System Engineer                    | tokens, components, styles, living docs app, DESIGN_SYSTEM.md, component tests                                       |
| 8     | UX/UI & Motion                            | global chrome (header, products menu, mobile nav, product subnav, footer, theme toggle), `@jafari/animations`        |
| 9     | QA / Performance / Accessibility          | unit + Playwright suites (smoke, links, navigation, responsive, a11y, SEO, visual, performance), TESTING.md, reports |
| 3     | Main website                              | jafari.tech pages                                                                                                    |
| 4–7   | Product websites                          | charts / storage / nano / terminal sites                                                                             |
| —     | Technical writer / DevOps                 | DEPLOYMENT.md, deploy examples, CI workflow, README, CONTRIBUTING, CHANGELOG                                         |

## Phases

| Phase                                         | Work                                                                                  | Parallelism                 | Exit criteria                                                           |
| --------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------- | ----------------------------------------------------------------------- |
| 0 Discovery                                   | survey repos; 4 product briefs                                                        | 4 researchers in parallel   | PROJECT_DISCOVERY.md, briefs                                            |
| 1 Contracts                                   | monorepo scaffold, tokens, registry, site pipeline (SSR + prerender), ARCHITECTURE.md | lead                        | 5 skeleton sites build; lint + types green                              |
| 1–2 Brand + Design system + Chrome + QA infra | Agents 1, 2, 8, 9                                                                     | in parallel, disjoint paths | BRAND_BOOK, DESIGN_SYSTEM, chrome wired in all apps, test infra running |
| 3–4 Websites                                  | Agent 3 (main) + Agents 4–7 (products) + writer                                       | 6 in parallel, one app each | all pages implemented from briefs                                       |
| 5 Integration                                 | merge, dependency fixes, cross-site links, consistency review                         | lead                        | `pnpm check` green                                                      |
| 6 Responsive & a11y                           | QA suites at 9 widths, axe in both themes                                             | QA + owners fix             | no overflow, no serious/critical axe issues                             |
| 7 Testing & optimisation                      | perf budgets, visual baselines, SEO                                                   | QA + owners fix             | budgets met                                                             |
| 8 Final gate                                  | TEST → ANALYZE → FIX → TEST loop until green                                          | all                         | every suite green                                                       |
| 9 Handover                                    | docs, final report                                                                    | lead + writer               | all required documents present                                          |

## Site content plan

**jafari.tech** — `/` (hero "Engineering what's next.", ecosystem with four distinct product cards, philosophy
"Technology with purpose.", ecosystem architecture incl. planned Account/Docs/Status, about, CTA), `/engineering`,
`/about`, `/docs` (documentation hub → real docs in each repository), `/privacy`, `/terms`, `/404`.

**charts.jafari.tech** — hero with a live chart, live showcase, gallery of the 20 real chart types, features,
performance (measured numbers with caveats), interactive playground (real library), developer experience,
integration examples, documentation links, CTA (`pnpm add @startupjafari/charts`).

**storage.jafari.tech** — hero, console interface preview (sidebar, bucket/object browser in list and grid
views, object inspector, usage), features, architecture, security (with stated caveats), sharing (presigned URLs,
bucket policies), API (S3 + SDK + AWS CLI examples), integrations (S3 clients, SDKs, KMS, backends), deploy CTA.

**nano.jafari.tech** — hero with an original compute-core visualisation, engine pipeline, cost ladder
(algorithms → specialists → knowledge → compact models), CPU/GPU (honest status), device classes, models,
runtime, measured results with caveats, CLI transcript, API (OpenAI-compatible), installation (from source),
documentation, CTA.

**terminal.jafari.tech** — hero with a faithful desktop interface preview, server management, terminal
environment, SFTP and tunnels, agentless metrics, snippets & broadcast, CLI, architecture & security model,
platform support (honest test status), documentation, CTA.

## Quality gates (Phase 8)

`pnpm lint` · `pnpm typecheck` · `pnpm test` (unit + component) · `pnpm build` (production links) ·
`pnpm build:local` + `pnpm test:e2e` (smoke, links, navigation, responsive at 9 widths, a11y, SEO, performance) ·
`pnpm test:visual` (1440 / 768 / 390) · manual screenshot review of every page in both themes.
