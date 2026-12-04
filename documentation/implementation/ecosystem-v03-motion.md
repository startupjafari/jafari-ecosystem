# JAFARI ecosystem v0.3 — motion redesign

Branch `feat/motion-redesign`, December 2026. Applies to `apps/ecosystem` only (the 30 prerendered
pages: 10 pages × RU / KZ / EN, plus the 404s). The design and motion contract lives in
[`apps/ecosystem/MOTION.md`](../../apps/ecosystem/MOTION.md); this file records what changed, how it
was checked and what is still open.

## What changed

- **Structure.** The app was split into area modules with one stylesheet each: foundation
  (tokens, base, motion, layout, shell), home, product, demos and editorial
  (`src/styles/*.css`, `src/pages/*`, `src/copy/*`). New strings live in per-area copy files with
  all three locales.
- **Design language.** Dark-first engineering look with a light theme: a 1248 px grid, fluid
  display type in Geist / Geist Mono, a faint construction grid and one cool light per page, 1 px
  hairlines that light up near the pointer, glass header and menus, one accent per view
  (`data-product`), the four-colour hairline as the only multi-colour element.
- **Shell.** Glass header with a sliding pill navigation, language select, segmented System / Dark /
  Light picker and one call to action; a modal mobile sheet; a footer whose J construction drawing
  draws itself; a kinetic 404.
- **Home.** Kinetic hero, interactive ecosystem map (each product node opens a panel with its
  mini-graphic), count-up numbers, a 7/5 product bento with spotlight and tilt, principles,
  architecture tree, about band and a closing panel.
- **Product pages.** Hero with the drawn J, sticky in-page navigation with progress, the demo inside
  a window stage, a features bento with facts, workflow steps, spec sheet, get-started block and
  "continue" cards whose mark morphs into the next product's hero mark.
- **Editorial.** About, Engineering, Docs, Privacy and Terms with readable motion: scroll-spy tables
  of contents, evidence cards, a module diagram.
- **Demos.** Charts (the published library), Storage, Nano and Terminal rebuilt as app-like
  panels without their own outer frames; small looping mini-graphics for the cards.

## Motion system

No animation library. CSS, the Web Animations API, one shared `IntersectionObserver`
(`data-reveal`, `data-reveal-stagger`, draw-on-reveal SVG), `SplitText` kinetic headlines (pure
CSS under `html.js`, so the hero starts on first paint), delegated pointer effects
(`data-spotlight`, `data-magnetic`, `data-tilt`, fine pointers only), count-up and scroll-progress
hooks, CSS scroll timelines behind `@supports`, loops only inside `data-loop` containers that pause
off-screen, cross-document view transitions and a circular theme reveal. Durations and easings
are tokens (`--dur-*`, `--ease-*`, `--stagger` 60 ms, `--kinetic-step` 45 ms, `--reveal-distance`
22 px). Under `prefers-reduced-motion: reduce` every animation and transition is off, nothing is
hidden for a reveal, view transitions are not enabled and the JS effects do not run.

## Integration pass (this commit set)

Four area agents built home, product, editorial and demos in parallel; nobody had seen the combined
site. Fixed in the integration pass:

- **Cross-area CSS collision.** `.bento` and `.bento-card` were defined in both `home.css` and
  `product.css` (and `.bento-index` in product and editorial). All stylesheets ship on every page,
  so the product grid (three columns, padding, `h3` pushed to the bottom) overrode the home bento:
  the home cards rendered full-width with huge Storage blocks, and the home hover lift leaked into
  product feature cards. Home now uses `.home-bento`, product rules are under `.product-page`,
  editorial under `.editorial`. The home bento is the intended 7/5 grid again.
- **Font swap and layout shift.** Build now preloads the faces each locale renders above the
  fold: Geist and Geist Mono latin everywhere, + cyrillic for RU and KZ, + cyrillic-ext for KZ
  (Kazakh letters). The RU home hero eyebrow re-wrapped when Geist Mono arrived (CLS 0.014 at
  390 px); KZ Docs 0.0009. Separately, 19 `max-width: Nch` measures were converted to the
  equivalent `em`: `ch` is the width of "0", about 15 % narrower in the metric-matched fallback than
  in Geist, so those boxes rewrapped when the font arrived (with fonts delayed by 400 ms, CLS was
  0.21 on Engineering and 0.26 on Terms).
- **View transitions.** The `@view-transition` opt-in moved to the top level (reduced motion turns it
  off with `navigation: none`). When a page is left from further down, the off-screen hero is
  un-named on `pageswap`; before, the old home headline flashed over the product cards during the
  cross-fade.
- **Demos inside the product stage.** Removed the stage title-bar "Sample" pill: with the caption
  under the stage and the demos' own labels it was the third "sample" on Charts and sat directly on
  top of Storage's "Illustration" pill. The Nano demo uses two columns when its frame is at least
  860 px wide (it left the right half of the window empty at 1440 px). Terminal tabs at 768 px,
  Charts lazy-swap height and padding were checked and needed no change.
- **Terminal honesty** (`documentation/products/terminal.md`): the metrics step no longer types
  `cat /proc/loadavg`; it says "agentless server metrics in the status bar", explains that they are
  read over a separate channel of the open SSH session with shell history untouched, and shows the
  chips in the status bar. The demo note says the labels are translated for the preview and the
  app interface is Russian today (EN, KZ; RU says the labels are simplified). The product step copy
  uses the same wording, and "Linux is tested" became "Linux has automated tests" (packages and a
  live window were not tested upstream).
- **Home mini-graphics.** In the hero panel the five Nano stages touched each other (44 px nodes in
  a 160 px-wide zoomed panel); they now span the panel at 34 px with the track visible. The panel
  and bento graphic windows share one rule.
- **Consistency.** Product titles use the same `--text-h1` scale as the editorial page titles
  (were 67 px vs 72 px at 1440).
- **Locale prop.** `App` passes `locale` to `Engineering` and `Legal`; the copy-matching inference
  is gone.
- **Language picker focus.** Verified, no change needed: the ring is drawn on the pill through
  `:has(select:focus-visible)` in both themes, in the header and in the mobile sheet.
- `.gitignore` ignores `.claude/worktrees/`.

## Validation (2026-12-04, Chromium 156 via Playwright 1.64, local static server)

- `pnpm lint`, `pnpm format:check`, `pnpm typecheck`: pass. `pnpm test`: 363 tests in 36 files pass.
- `pnpm build` + `node scripts/check-ecosystem.mjs`: 30 pages checked, 0 errors. `pnpm build:legacy`,
  the production localhost-link check and the CI CSP hash check pass.
- E2E job (`pnpm build:local`, `pnpm test:e2e`, Chromium only as in CI): 557 passed, 62 skipped,
  0 failed. These suites cover the retained standalone sites, which this branch does not change.
- **axe-core** (WCAG 2.0/2.1/2.2 A + AA tags) on every page incl. 404, EN and KZ, dark and light,
  1440 and 390 px, reduced motion: 88 runs, 0 violations. Demo end states (Terminal metrics and
  SFTP, Nano answered, Storage written) in both themes at 1440 and 390: 0 violations. The open
  mobile sheet: 0 violations.
- **Layout shift / LCP / console**, all 30 pages at 1440 and 390 (60 loads): CLS 0 on every load
  (before: up to 0.014); LCP equals FCP on every load; no console errors or warnings, no page
  errors, so no hydration errors. With web fonts artificially delayed by 400 ms the worst page is
  0.036 (KZ Engineering at 1440; was 0.26 before the `ch` fix). That remainder is the per-glyph
  width difference between Geist and the Arial-based fallback (±2 %, and it differs between upper
  and lower case, so no `size-adjust` per script removes it) on lines that fit within 2 % of their
  measure. All values are under the 0.1 "good" threshold.
- **Overflow**: every page at 360, 390, 768 and 1440 px in all three locales — no horizontal page
  overflow, no clipped text, no text outside the viewport.
- **No JS and reduced motion**: all 30 pages at 390 px — no text left at opacity 0 or hidden, no
  running animation under reduced motion.
- **Keyboard**: skip link → brand → navigation → language → theme → CTA in the header; the mobile
  sheet opens with Enter, every item has a visible ring, Escape closes it and focus returns to the
  menu button.
- **Bundles** (gzip -9, versus `main`): main JS 100.8 kB → 118.1 kB (+17.3 kB), main CSS 9.9 kB →
  25.8 kB (+15.9 kB); the lazily loaded Charts demo 38.9 kB → 38.1 kB JS and 2.6 kB CSS (unchanged).
  Fonts are unchanged; per locale 2 (EN), 4 (RU) or 6 (KZ) of them are now preloaded.
- Screenshots of every page at 1440 and 390 in both themes were reviewed (viewport by viewport, not
  full-page) together with video frames of the page and theme transitions.

## Limits

- **Cross-document view transitions are often skipped in Chromium 156.** In 36 scripted navigations
  between page types 16 animated and 20 were skipped; the incoming page reports "ViewTransition
  opt-in disabled" when the app bundle evaluates before `DOMContentLoaded` (with the bundle
  replaced by an empty module, or loaded by a dynamic import, every transition ran). The cause was
  not isolated further. A skipped transition is an ordinary navigation: nothing breaks, nothing
  blocks.
- Firefox and Safari were not tested; scroll timelines, `base-select` and cross-document view
  transitions are Chromium features with static fallbacks.
- The ecosystem's inline boot script changed (`html.js`), so its CSP hash differs from `main`. The
  CI CSP check covers only the retained standalone sites; a strict `script-src` for the ecosystem
  host needs the new hash (`node scripts/csp-hash.mjs dist`).
- CSS grew 2.6× (25.8 kB gzip). It is one cached file for all 30 pages, but every page downloads
  every area stylesheet.
- Slow-font CLS cannot reach exactly 0 with `font-display: swap`; `optional` would trade it for the
  fallback face on slow first visits. Not changed.
- Kazakh copy written for this redesign still needs a native editor.
- Mouse-only effects (spotlight, magnetic, tilt) and the circular theme reveal were checked in
  headless Chromium only.
