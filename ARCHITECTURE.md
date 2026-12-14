# JAFARI Ecosystem — Architecture

Status: v0.1.0 · Owner: Lead Architect · Last updated 2026-12-03

This repository is the **web layer** of the JAFARI ecosystem: the brand, one shared design system and five
websites. The products themselves live in their own repositories and are **not** modified from here
(see [PROJECT_DISCOVERY.md](PROJECT_DISCOVERY.md)).

> **Update (Unreleased, December 2026).** The five separate-domain apps (`apps/main`, `apps/charts`,
> `apps/storage`, `apps/nano`, `apps/terminal`), the design-system docs app and `packages/shared-config`
> were removed. The live website is the single app `apps/ecosystem` (RU/KZ/EN under one origin); it is
> run and deployed with `./deploy.sh` ([DEPLOYMENT.md](DEPLOYMENT.md)). Sections 2–3 describe the current
> layout; decisions A8/A9 and the remaining sections about per-site subdomains are kept as history.

## 1. Decisions

| #   | Decision                                                                                                                                                                                                                                                                                                        | Why                                                                                                                                                                                                                                             |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1  | New pnpm monorepo `jafari-ecosystem` next to the product repos                                                                                                                                                                                                                                                  | The four products are independent repos with their own release cycles. Their websites and the shared brand need one place; the products must not be rewritten for a marketing refresh.                                                          |
| A2  | Same toolchain as the product repos: pnpm 12, Node 24, React 19, Vite 8, Tailwind CSS 4, TypeScript 5.9, Vitest 5, Playwright 1.64, ESLint 10                                                                                                                                                                   | Do not impose a new framework; anyone who works on Charts or Terminal already knows this stack.                                                                                                                                                 |
| A3  | Each site is a **multi-page static site**: Vite client build + SSR build + a prerender step that writes real HTML for every route                                                                                                                                                                               | Marketing sites need full HTML for SEO and fast first paint; static files deploy anywhere (one bucket/CDN per domain); no server runtime to operate. React hydrates the page for interactivity. No client router: pages are separate documents. |
| A4  | Five independent deployment targets, one per domain                                                                                                                                                                                                                                                             | Each subdomain can be deployed, cached and rolled back on its own (DEPLOYMENT.md). Apps never share a runtime.                                                                                                                                  |
| A5  | Internal workspace packages are **source-only** (`exports` point at `.ts/.tsx`)                                                                                                                                                                                                                                 | No build step for packages; Vite compiles them inside each app; types flow without declaration builds. If a package must be consumed outside this repo later, add a build and publish it (see CONTRIBUTING.md).                                 |
| A6  | Tokens are the only colour source: Tailwind's default palette is removed                                                                                                                                                                                                                                        | Prevents ad-hoc colours; product identity comes from `data-accent`.                                                                                                                                                                             |
| A7  | Product demos use the **real** products where they can run in a browser (Charts → `@startupjafari/charts@0.1.0` from npm). Products that are native/server software (Storage, Nano, Terminal) get **faithful, clearly labelled interface previews** built from their documented UI and real CLI/API transcripts | The brief forbids fake functionality; nothing claims to upload, connect or compute.                                                                                                                                                             |
| A8  | Cross-site links resolve through one registry (`@jafari/shared-utils`) with two modes: `production` (https://\*.jafari.tech) and `local` (localhost ports)                                                                                                                                                      | One build flag (`JAFARI_LINKS=local`) lets the five sites link to each other on one machine and in e2e tests; canonical URLs are always production.                                                                                             |
| A9  | Theme preference shared across subdomains via a first-party cookie on `.jafari.tech` (plus localStorage)                                                                                                                                                                                                        | Switching theme on jafari.tech carries over to charts.jafari.tech. The cookie stores only `light`/`dark`.                                                                                                                                       |
| A10 | Motion without an animation library (CSS + IntersectionObserver)                                                                                                                                                                                                                                                | Small bundles; `prefers-reduced-motion` respected centrally.                                                                                                                                                                                    |

## 2. Layout

```
jafari-ecosystem/
├── deploy.sh            the single entry point: run, build, test, switch, server (see README)
├── apps/
│   └── ecosystem/       the website: /ru/, /kz/, /en/ — 30 prerendered pages
├── packages/
│   ├── design-tokens/   TS tokens + tokens.css (--jf-*)
│   ├── design-system/   React component library, site chrome, styles.css (not used by the website)
│   ├── icons/           JAFARI logo, monogram, product marks (geometry used by the website)
│   ├── animations/      motion tokens, Reveal, reduced-motion hooks, motion.css
│   └── shared-utils/    product registry, SEO head, theme, route matching
├── documentation/
│   ├── brand/  architecture/  design-system/  implementation/
│   └── products/        verified product briefs — the only source of product claims
├── tests/unit/          unit tests of the packages (vitest); app tests live next to the code
├── scripts/             build-ecosystem.mjs (prerender), serve-ecosystem.mjs (static preview),
│                        check-ecosystem.mjs (pages/links), csp-hash.mjs, brand/ asset generators
└── deploy/docker/       the server form: Dockerfile, compose.yaml, Caddyfile
```

Dependency direction (no cycles): `design-tokens ← shared-utils ← icons ← animations ← design-system`.
The website imports only `packages/icons/src/geometry.ts`.

## 3. Website anatomy (`apps/ecosystem`)

```
apps/ecosystem/
├── index.html            <!--seo--> and <!--app--> placeholders, theme boot script
├── vite.config.ts        dev server address from DEPLOY_HOST_BIND / DEPLOY_PORT_SITE
├── public/               favicon.svg, apple-touch-icon.png, social/<locale>-<page>.png
└── src/
    ├── client.tsx        hydration
    ├── server.tsx        exports locales, pages, render(locale, page), seo(locale, page)
    ├── routing.ts        locales, page ids, href(), ORIGIN
    ├── App.tsx           shell + page switch
    ├── content.ts, copy/ all copy, RU/KZ/EN
    ├── pages/, layout/   pages, header/footer
    ├── demos.tsx         labelled browser illustrations (sample values only)
    └── motion/, styles/  motion system (MOTION.md), CSS
```

Build: `vite build` → `vite build --ssr src/server.tsx --outDir ../../work/ecosystem-ssr` →
`scripts/build-ecosystem.mjs` writes `dist/<locale>/<page>/index.html`, per-locale `404.html`, language
entry redirects, `sitemap.xml`, `robots.txt`. Output is plain static files in the root `dist/`.

Rules for page code:

- **SSR-safe**: no `window`/`document` during render; browser-only work goes in effects.
- **Deterministic render**: no `Math.random()`/`Date.now()` in render output (hydration must match).
- Internal links between pages are plain `<a href>` built with `href(locale, page)`; external links are absolute.

## 4. Contracts

### 4.1 Tokens (`@jafari/design-tokens`)

- CSS custom properties `--jf-*` (see `tokens.css`): `bg, bg-subtle, surface, surface-elevated, surface-hover,
text, text-secondary, text-tertiary, border, border-strong, success, warning, danger, info`, product colours
  `--jf-<brand|charts|storage|nano|terminal>[-hover|-fg|-text]`, radii, motion, z-index, layout widths.
- `<html data-theme="dark|light">` switches theme; `data-accent="brand|charts|storage|nano|terminal"` on any
  element sets `--jf-accent`, `--jf-accent-hover`, `--jf-accent-fg`, `--jf-accent-text`, `--jf-accent-soft`.
- Tailwind names (from `design-system/styles.css`): `bg-bg`, `bg-bg-subtle`, `bg-surface`, `bg-surface-elevated`,
  `bg-surface-hover`, `text-fg`, `text-fg-secondary`, `text-fg-tertiary`, `border-border`, `border-border-strong`,
  `bg-accent`, `text-accent-fg`, `text-accent-text`, `bg-accent-soft`, `text-charts|storage|nano|terminal`,
  `font-sans`, `font-mono`, `rounded-xs…xl`, `shadow-sm|md|lg`, `ease-standard|emphasized|exit`,
  `max-w-content` (1200px), `max-w-wide` (1360px), `max-w-prose`. Variants `light:` / `dark:`.

### 4.2 Registry (`@jafari/shared-utils`)

- `PRODUCTS`, `productList()`, `PRODUCT_IDS`, `PLATFORM_SERVICES` (Account, Docs, Status — **planned, never linked**).
- `SITES`, `siteUrl(site, path)`, `canonicalUrl(site, path)`, `linkMode()`.
- `PageMeta`, `renderHead(meta, { site, siteName })`.
- `getThemePreference`, `setThemePreference`, `resolveTheme`, `THEME_BOOT_SCRIPT`.
- `matchRoute`, `normalizePath`, `RouteDef`.

### 4.3 Design system (`@jafari/design-system`)

- `cn()`, `Button` / `buttonClasses(variant, size)` (`primary | secondary | ghost | link`, `sm | md | lg`, `asChild`).
- Components (see DESIGN_SYSTEM.md for the full list and props).
- Chrome: `SiteShell({ site, subnav?, children })` = skip link + `SiteHeader` + optional `ProductSubnav` +
  `<main id="main">` + `SiteFooter`. Pages render **sections only** (no `<main>` of their own).

### 4.4 Icons (`@jafari/icons`)

`JafariLogo`, `JafariMark`, `ProductMark({ product })`, `ProductLockup({ product })`, plus the UI icon set.

### 4.5 Motion (`@jafari/animations`)

`Reveal`, `useReducedMotion`, `useInView`, motion tokens; `motion.css` utilities. Everything is a no-op under
`prefers-reduced-motion: reduce`.

## 5. Ownership while building (parallel tracks)

| Track                                           | Owns (may write)                                                                                                                                                              |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lead / integration                              | root configs, `packages/shared-utils`, `packages/shared-config`, `scripts/serve.mjs`, `ARCHITECTURE.md`, `PROJECT_DISCOVERY.md`, `IMPLEMENTATION_PLAN.md`, git                |
| Brand                                           | `BRAND_BOOK.md`, `documentation/brand/**`, `packages/icons/**`, `apps/*/public/**` brand assets, `scripts/brand/**`                                                           |
| Design system                                   | `packages/design-tokens/**`, `packages/design-system/src/{components,lib,styles.css,index.ts}`, `apps/design-system/**`, `DESIGN_SYSTEM.md`, `documentation/design-system/**` |
| Navigation & motion                             | `packages/animations/**`, `packages/design-system/src/chrome/**`                                                                                                              |
| Site: main / charts / storage / nano / terminal | `apps/<site>/src/**` only                                                                                                                                                     |
| QA                                              | `tests/**`, `playwright.config.ts`, `TESTING.md`                                                                                                                              |
| Docs & delivery                                 | `DEPLOYMENT.md`, `deploy/**`, `.github/**`, `README.md`, `CONTRIBUTING.md`, `CHANGELOG.md`                                                                                    |

Shared rules: no `pnpm add/install` by tracks (the lead installs dependencies); no git commands except
read-only ones; never edit another track's files — report the need instead.

## 6. Honesty rules (apply to every page)

1. Product facts come only from `documentation/products/*.md`.
2. Show versions and release stages as they are (`PRODUCTS[id].status`). Unreleased products get
   "View on GitHub" / "Build from source", never "Download".
3. Interface previews of native/server products carry a visible "Interface preview" / "Demo data" label and
   do nothing that pretends to be real (no fake upload, connect, run).
4. Numbers are quoted only with their source caveat (machine, date) from the briefs; no invented benchmarks.
5. No made-up contact addresses, customers, testimonials, certifications or security guarantees.
6. Licences: Charts MIT, Storage Apache-2.0; Nano and Terminal have **no licence yet** (source-available, all
   rights reserved) — never call them open source.
7. Account / Docs / Status are shown as _planned_ and are never linked.
