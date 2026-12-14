# Contributing

How to work on the JAFARI web platform. Read [ARCHITECTURE.md](ARCHITECTURE.md) first — it defines
the contracts and the honesty rules every page follows.

## 1. Workflow

- **Branches.** Work on a short-lived branch named after the change — `feat/<topic>`,
  `fix/<topic>`, `docs/<topic>`, `ci/<topic>`, `release/<version>` — started from `develop` and
  merged into `develop` through a pull request once CI is green; see [Branches and releases](#1a-branches-and-releases).
- **Commits** follow the Conventional Commits style already used in the product repositories:
  `type(scope): summary` in the imperative, lower case, no trailing period.
  Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`.
  Scopes are app or package names: `ecosystem`, `design-system`, `tokens`, `icons`, `animations`,
  `shared-utils`, `deploy`.
  Examples: `feat(charts): add the playground section`, `fix(tokens): raise border contrast`,
  `docs(deploy): describe the nginx option`.
- **Authorship.** Commits and pull requests are authored by the person responsible for them. Do
  not add AI attribution trailers or footers (`Co-Authored-By: …` for an assistant, "Generated
  with …" lines).
- **Before opening a PR** run what CI runs:

  ```bash
  ./deploy.sh test     # lint, format, types, unit tests, build, page/link/CSP checks, shellcheck
  ```

  See [TESTING.md](TESTING.md).

- **Releases** bump the root `package.json` version, add a [CHANGELOG.md](CHANGELOG.md) entry and
  tag `vX.Y.Z` on `main` after `develop` is merged into it. Deployment is a separate step: `./deploy.sh server update vX.Y.Z`
  ([DEPLOYMENT.md](DEPLOYMENT.md)).
- **Dependencies** are added by the maintainer of the workspace (`pnpm add` changes the shared
  lockfile); propose them in the PR description.

## 1a. Branches and releases

| Branch or tag | What it holds               | How it changes                                                                                                                         |
| ------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `develop`     | work under test             | pull requests from short-lived branches (`feat/…`, `fix/…`, `docs/…`, `ci/…`, `chore/…`); CI runs on every pull request and every push |
| `main`        | tested code                 | only pull requests from `develop`, merged when every required CI check is green                                                        |
| tag `vX.Y.Z`  | a release, the final result | tagged on `main`; the GitHub Release is created from the tag; deployment is `./deploy.sh server update vX.Y.Z`                         |

- `develop` and `main` cannot be deleted or force-pushed, and `main` accepts changes only
  through a pull request with green CI (GitHub rulesets of the repository).
- Release tags never move and are never deleted: a fix for a release goes through `develop`
  and `main` again and ships as a new patch version.
- Start every change from `develop` and open the pull request into `develop`.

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

## 3. Adding a product to the website

Example: a new product `vault`. The website is one app, `apps/ecosystem`; every product has a page
per locale (`/ru/products/vault/`, `/kz/…`, `/en/…`).

1. **Facts first.** Write `documentation/products/vault.md` — verified facts with sources (version,
   stage, licence, what exists and what does not). No product claim may appear on a page without
   it (honesty rule 1).
2. **Route.** Add `'vault'` to `ids` in `apps/ecosystem/src/routing.ts`; `pages` derives
   `products/vault` from it, so the prerenderer, the sitemap and `scripts/check-ecosystem.mjs`
   (add the page to its list) pick it up.
3. **Copy** in all three locales: `apps/ecosystem/src/content.ts` and `src/copy/product.ts`
   (RU, KZ, EN; KZ content needs native review before launch).
4. **Product mark** in `packages/icons/src/geometry.ts`, designed by the brand track
   ([BRAND_BOOK.md](BRAND_BOOK.md)); social images with `node scripts/brand/render-social.mjs`.
5. **Demo** (optional) in `src/demos.tsx`: labelled as an illustration, sample values only, fully
   fictional (names, hosts on `*.example`, IPs from documentation ranges).
6. Run `./deploy.sh test`, check the page with `./deploy.sh up`, add a CHANGELOG entry.

## 4. Adding or changing a component

The website's components live in `apps/ecosystem/src` (`components.tsx`, `layout/`, `pages/`).
The shared component library `packages/design-system` follows [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)
for naming, props, variants, tokens, accessibility and the test each component needs.

## 5. Adding or changing a page

1. Add the page id to `pages` in `apps/ecosystem/src/routing.ts` and render it in `src/App.tsx`.
2. Write its copy in `src/copy/` for RU, KZ and EN.
3. Links: internal pages with `href(locale, page)`; external links to GitHub/npm with descriptive
   text. Never link `account`/`docs`/`status`.
4. `./deploy.sh build` prerenders `dist/<locale>/<page>/index.html` and adds the page to
   `sitemap.xml`; add it to the page list in `scripts/check-ecosystem.mjs`. A new inline script or
   page path changes the CSP hashes: update `deploy/docker/Caddyfile` with
   `node scripts/csp-hash.mjs` (the check fails until you do).
5. Content must come from the product brief; mark interface previews and demo data visibly.

### SEO checklist (every page)

- [ ] Unique `<title>` in the form "Page — JAFARI Product" (≈ 50–60 characters).
- [ ] Unique meta description, 120–160 characters, stating what the page offers.
- [ ] Exactly one `<h1>`; headings in order without skipped levels.
- [ ] Social image: `public/social/<locale>-<product|main>.png` (1200×630).
- [ ] Structured data only for facts that are true (e.g. `SoftwareApplication` with the
      real version and licence; no ratings, prices or reviews that do not exist).
- [ ] Descriptive link text (no "click here"); no links to `localhost` in a production build.
- [ ] `noindex` only for pages that must stay out of search (the 404 pages).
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
- [ ] An axe check (browser extension or Playwright + axe-core) reports no serious or critical
      issues in either theme.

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
