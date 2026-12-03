# Contributing

How to work on the JAFARI web platform. Read [ARCHITECTURE.md](ARCHITECTURE.md) first — it defines
the contracts and the honesty rules every page follows.

## 1. Workflow

- **Branches.** `main` is always releasable. Work on a short-lived branch named after the change —
  `feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `ci/<topic>`, `release/<version>` — and merge
  into `main` through a pull request once CI is green.
- **Commits** follow the Conventional Commits style already used in the product repositories:
  `type(scope): summary` in the imperative, lower case, no trailing period.
  Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`.
  Scopes are app or package names: `main`, `charts`, `storage`, `nano`, `terminal`,
  `design-system`, `tokens`, `icons`, `animations`, `shared-utils`, `shared-config`, `deploy`.
  Examples: `feat(charts): add the playground section`, `fix(tokens): raise border contrast`,
  `docs(deploy): describe the nginx option`.
- **Authorship.** Commits and pull requests are authored by the person responsible for them. Do
  not add AI attribution trailers or footers (`Co-Authored-By: …` for an assistant, "Generated
  with …" lines).
- **Before opening a PR** run what CI runs:

  ```bash
  pnpm format:check
  pnpm check                          # lint + typecheck + unit tests + production build
  pnpm build:local && pnpm test:e2e   # e2e against the built sites
  ```

  Visual baselines (`pnpm test:visual`) are platform-dependent; see [TESTING.md](TESTING.md).

- **Releases** bump the root `package.json` version, add a [CHANGELOG.md](CHANGELOG.md) entry and
  tag `vX.Y.Z` on `main`. Deployment is a separate, per-site step ([DEPLOYMENT.md](DEPLOYMENT.md)).
- **Dependencies** are added by the maintainer of the workspace (`pnpm add` changes the shared
  lockfile); propose them in the PR description.

## 2. Code style

Formatting and linting are automated — do not hand-format against them.

- **Prettier** ([`.prettierrc.json`](.prettierrc.json)): single quotes, semicolons, trailing
  commas everywhere, print width 100, parentheses around arrow parameters. `pnpm format` fixes
  everything (Markdown and YAML included).
- **ESLint** ([`eslint.config.js`](eslint.config.js)): `@eslint/js` + `typescript-eslint`
  recommended, React Hooks rules, `eslint-config-prettier`; additionally `no-explicit-any` is an
  error, unused variables are errors unless prefixed with `_`, and type imports use inline
  `import { type X }`. CI allows **zero warnings**.
- **TypeScript** ([`tsconfig.base.json`](tsconfig.base.json)): `strict`,
  `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `isolatedModules`.
- **EditorConfig**: UTF-8, LF, two-space indentation, final newline.
- **Styling**: Tailwind utilities built on the design tokens only — the default Tailwind palette is
  removed (ARCHITECTURE.md, A6). Product colour comes from `data-accent`, never from hex values.
- **Page code is SSR-safe and deterministic**: no `window`/`document` during render (use effects),
  no `Math.random()`/`Date.now()` in render output (hydration must match).

## 3. Adding a new product site (end to end)

Example: a new product `vault` at `vault.jafari.tech`. Steps marked _(owner)_ need external access.

1. **Facts first.** Write `documentation/products/vault.md` — verified facts with sources (version,
   stage, licence, what exists and what does not). No product claim may appear on a page without
   it (honesty rule 1).
2. **Design tokens** (`packages/design-tokens`), both files:
   - `src/index.ts`: add `'vault'` to `ProductId`, its colour to `productAccent`, and entries in
     `accents.dark`, `accents.light` (and every other per-accent map in the file, e.g. `accentOnSoft`).
   - `src/tokens.css`: `--jf-vault`, `--jf-vault-hover`, `--jf-vault-fg`, `--jf-vault-text` in the
     dark and the light theme blocks, plus a `[data-accent='vault']` rule mapping them to
     `--jf-accent*`. Check contrast in both themes (DESIGN_SYSTEM.md).
3. **Registry** (`packages/shared-utils`):
   - `src/products.ts`: add `'vault'` to `PRODUCT_IDS` and a `PRODUCTS.vault` entry (name, domain,
     category, tagline, summary, status, licence, repository, docs, platform) — status and licence
     exactly as in the brief.
   - `src/sites.ts`: `SITES.vault = { id: 'vault', domain: 'vault.jafari.tech', port: 5305 }` and
     append to `SITE_IDS`. Ports are sequential from 5300; 5310 belongs to the design-system docs.
4. **Product mark** in `packages/icons` (`ProductMark`/`ProductLockup`), designed by the brand
   track ([BRAND_BOOK.md](BRAND_BOOK.md)).
5. **The app.** Copy the closest existing product app (`apps/charts`, `apps/storage`, …) to
   `apps/vault`, then:
   - `package.json`: name `@jafari/site-vault`; `preview` → `node ../../scripts/serve.mjs vault`.
   - `vite.config.ts`: `defineSiteConfig({ site: 'vault', accent: 'vault' })`.
   - Replace `src/pages/`, `src/sections/` and `src/routes.tsx` with the new content (keep `/404`).
   - `public/`: `favicon.svg`, `apple-touch-icon.png`, `og.png` (1200×630) from the brand track.
6. **Workspace wiring.** Root `package.json`: a `dev:vault` script. `scripts/serve.mjs` and
   `scripts/csp-hash.mjs`: add `vault` to their site lists. Then the maintainer runs
   `pnpm install` so the new workspace package is linked.
7. **Tests.** Add the site to `tests/e2e/support/sites.ts` (the deliberate, independent site list).
   Pages need no test changes: every suite reads them from the built `sitemap.xml`, so all routes
   of the new site are covered automatically once it builds.
8. **Deployment** ([DEPLOYMENT.md](DEPLOYMENT.md)):
   - DNS record `vault.jafari.tech` and certificate coverage _(owner)_.
   - A server block in `deploy/caddy/Caddyfile` and `deploy/nginx/jafari.conf`, the host name in
     the nginx port-80 block, a site block in `deploy/docker/Caddyfile` and a `COPY` line in
     `deploy/docker/Dockerfile`.
   - CI: the new `dist` path in the artifact upload and the localhost guard of
     `.github/workflows/ci.yml`; `vault` in the matrix of `deploy.yml.example`.
   - For static hosts: a new project _(owner)_.
9. **Navigation and main site.** The shared chrome (products menu, mobile navigation, footer)
   reads `productList()`, so the product appears there once it is in the registry. Check the
   ecosystem sections of `jafari.tech` (`apps/main`) for hand-written product lists, review the
   copy, and update the ecosystem map in [README.md](README.md).
10. Run the full gate (`pnpm check`, `pnpm build:local && pnpm test:e2e`) and add a CHANGELOG entry.

## 4. Adding or changing a component

Components live in `packages/design-system/src/components` and are documented in the living docs
app (`pnpm dev:design`, port 5310). Follow [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for naming, props,
variants, tokens, accessibility and the test each component needs. A component that only one site
uses belongs in that site's `src/sections/` until a second site needs it.

## 5. Adding or changing a page

1. Add a route in `apps/<site>/src/routes.tsx`: `path` (lower-case, no trailing slash), `meta`
   (`PageMeta`: title, description, path, optional `ogImage`, `jsonLd`) and the page `component`.
2. Create the page in `src/pages/`; it renders **sections only** — `SiteShell` supplies the header,
   `<main id="main">` and the footer.
3. Links: internal pages with plain `<a href="/path">`; other sites with `siteUrl(site, path)`;
   external links to GitHub/npm with descriptive text. Never link `account`/`docs`/`status`.
4. Build (`pnpm --filter @jafari/site-<site> build`) — the prerenderer writes
   `dist/<path>/index.html` and adds the page to `sitemap.xml` (unless `noindex`). The e2e suites
   pick it up from the sitemap automatically.
5. Content must come from the product brief; mark interface previews and demo data visibly.

### SEO checklist (every page)

- [ ] Unique `<title>` in the form "Page — JAFARI Product" (≈ 50–60 characters).
- [ ] Unique meta description, 120–160 characters, stating what the page offers.
- [ ] `meta.path` equals the route path — it becomes the canonical URL and `og:url`.
- [ ] Exactly one `<h1>`; headings in order without skipped levels.
- [ ] Social image: the site's `og.png` (1200×630) or a page-specific one via `ogImage`.
- [ ] Structured data (`jsonLd`) only for facts that are true (e.g. `SoftwareApplication` with the
      real version and licence; no ratings, prices or reviews that do not exist).
- [ ] Descriptive link text (no "click here"); no links to `localhost` in a production build.
- [ ] `noindex: true` only for pages that must stay out of search (the 404 page).
- [ ] Page appears in `dist/sitemap.xml` after the build.

### Accessibility checklist (every page and component)

- [ ] Works with the keyboard alone: visible focus, logical order, no traps; the skip link reaches
      `#main`.
- [ ] Semantic elements first (`button`, `a`, `nav`, lists, tables); ARIA only where HTML has no
      equivalent.
- [ ] Text contrast at least 4.5:1 (3:1 for large text and UI boundaries) in **both** themes.
- [ ] Every image has meaningful `alt` text or is decorative (`alt=""` / `aria-hidden`); charts and
      previews have a text alternative or caption.
- [ ] Form controls and icon-only buttons have accessible names.
- [ ] Motion respects `prefers-reduced-motion` (use `@jafari/animations`); nothing flashes.
- [ ] No horizontal overflow from 320 px up; touch targets at least 24×24 px.
- [ ] `pnpm test:e2e` a11y suite (axe) reports no serious or critical issues in either theme.

## 6. Publishing the shared packages (later, not implemented)

Today every `@jafari/*` package is private and source-only: `exports` point at `.ts/.tsx`, and
each app compiles them (ARCHITECTURE.md, A5). If a product repository (e.g. the Charts docs site or
the Storage console) wants to consume the design system, publish deliberately:

1. **Add a build** per package: `tsc -p tsconfig.build.json` for plain TS packages
   (`design-tokens`, `shared-utils`) or Vite library mode (`build.lib`, React and React DOM as
   externals) for `design-system`, `icons`, `animations`; emit ESM `.js` + `.d.ts` into `dist/`
   and ship CSS files (`tokens.css`, `styles.css`, `motion.css`) as real files.
2. **Package metadata:** remove `"private": true`; point `exports`/`types` at `dist/`; add `files`,
   `sideEffects` (CSS files are side effects), `peerDependencies` (react, react-dom, tailwindcss
   where relevant) and `publishConfig` — `{ "access": "public" }` on npm, or
   `{ "registry": "https://npm.pkg.github.com" }` for GitHub Packages — under the owner's chosen
   scope. Choose and add a licence first; none is granted today.
3. **Semver.** Start at `0.x`; any change to tokens, component props or exported names is a breaking
   change for consumers. Keep a per-package changelog.
4. **Release tooling:** [Changesets](https://github.com/changesets/changesets) fits pnpm
   workspaces — contributors add a changeset per PR, a release PR bumps versions and changelogs, and
   a tag-triggered workflow publishes with an npm token or provenance (owner secret).
5. Keep the apps in this repository on `workspace:*` so the websites always use the current source.
