# JAFARI ecosystem — design language and motion system

Status: v1 (foundation for the motion redesign) · Applies to `apps/ecosystem` only.

This file is the contract for everyone who changes the ecosystem site. It describes the visual
direction, the tokens, the motion principles, every motion primitive with its API, the
reduced-motion rules, who owns which file, and how to verify a change.

Product facts still come only from `documentation/products/*.md`, and the voice rules of
[`BRAND_BOOK.md`](../../BRAND_BOOK.md) §2 still apply. This document **extends §10 (Motion) of the
brand book for this app**: the redesign deliberately allows kinetic headlines, pointer highlights,
data beams and subtle scroll-linked depth, under the rules below.

---

## 1. Direction

**Engineering precision with depth.** A dark-first product site on the level of the best developer
tools, with its own identity: the J marks, the path-and-module idea, four product colours.

- **Precise grid, generous space.** A 1248 px content container (1360 px for the header),
  fluid gutters, sections separated by hairlines and space rather than boxes.
- **Large, tightly tracked display type.** Geist 600 at fluid sizes with negative tracking;
  Geist Mono for eyebrows, versions, commands and labels.
- **Layered depth, quietly.** A faint construction grid and one cool light at the top of every
  page, fine grain on the page background, glass for the header and menus, surfaces with a 1 px
  top highlight, per-product glows only behind small elements.
- **Hairlines that light up.** Borders are 1 px; on hover a spotlight follows the pointer and
  lights the hairline near it in the local accent.
- **The module as a motif.** The square module of the J is the bullet of the system: active
  navigation item, eyebrow marker, stage pill, code label.
- **One accent per view.** `--accent` follows the nearest `data-product`; the parent brand is
  monochrome with a blue module. The ecosystem overview may show all four colours, each on its own
  mark, and the four-colour hairline (`--ecosystem-gradient`) is the only multi-colour element.

## 2. Tokens (`src/styles/tokens.css`)

All values are CSS custom properties on `:root`, overridden for `[data-theme='light']`.
Text colours pass WCAG AA on `--bg`, `--bg-subtle` and `--surface` in both themes.

| Group     | Tokens                                                                                                                                                                      |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Surfaces  | `--bg` `--bg-subtle` `--surface` `--surface-2` `--surface-3` `--header` (glass) `--scrim` (dialog backdrop)                                                                 |
| Text      | `--text` (primary) `--muted` (secondary, body copy) `--subtle` (meta, captions)                                                                                             |
| Lines     | `--line` (hairline) `--line-strong` (controls, emphasis) `--line-soft` (on glass) `--grid-line` (grid texture)                                                              |
| Accents   | `--brand` `--charts` `--storage` `--nano` `--terminal`; local `--accent` (set by `[data-product]`), `--on-accent`                                                           |
| Derived   | `--accent-soft` (tinted fill) `--accent-glow` (shadows, glows) `--accent-edge` (accent hairline) `--accent-text` (accent as text) — recomputed on every `[data-product]`    |
| Gradient  | `--ecosystem-gradient` (four product colours, hairlines only)                                                                                                               |
| Elevation | `--edge-highlight` (1 px top light) `--shadow-sm` `--shadow-md` `--shadow-lg` `--noise-opacity`                                                                             |
| Type      | `--font-sans` `--font-mono`; `--text-display` `--text-h1` `--text-h2` `--text-h3` `--text-lead` `--text-body` `--text-small` `--text-caption` `--text-micro` (fluid clamps) |
|           | `--leading-display` `--leading-heading` `--leading-body`; `--tracking-display` `--tracking-heading` `--tracking-eyebrow`                                                    |
| Space     | `--space-1` … `--space-13` (4 8 12 16 20 24 32 40 48 64 80 96 128 px), `--gutter`, `--section-y`, `--container`, `--container-wide`, `--header-h`                           |
| Radii     | `--radius-xs` 4 · `--radius-sm` 6 · `--radius-md` 10 · `--radius-lg` 14 · `--radius-xl` 20 · `--radius-full`; `--radius` (= xl, legacy)                                     |
| Duration  | `--dur-instant` 80 · `--dur-fast` 150 · `--dur-base` 220 · `--dur-slow` 360 · `--dur-slower` 600 · `--dur-reveal` 760 · `--dur-kinetic` 900 (ms)                            |
| Easing    | `--ease-standard` `--ease-out` `--ease-out-expo` `--ease-in-out` `--ease-exit` `--ease-spring` `--ease-spring-soft` (springs are `linear()` where supported)                |
| Rhythm    | `--stagger` 60 ms (reveal children) · `--kinetic-step` 45 ms (headline words) · `--reveal-distance` 22 px                                                                   |

Product colour: put `data-product="charts|storage|nano|terminal"` on a container (the `Accent`
component in `src/layout/Accent.tsx` does it); everything inside uses `--accent` and the derived
tokens. Never hard-code a hex value in an area stylesheet.

## 3. Motion principles

1. **Motion explains a change or guides the eye.** Entrances establish reading order; hover
   confirms what is interactive; state changes show where something went. Nothing moves for its
   own sake, and nothing moves while someone is reading it.
2. **Fast in, never in the way.** Hover and press 80–150 ms; menus and dialogs 220–600 ms; section
   reveals ≤ 760 ms with a 60 ms stagger; kinetic headlines ≤ 900 ms plus stagger. Content is
   readable before the animation ends (most of the travel happens in the first third: expo-out).
3. **Choreograph, don't scatter.** One entrance per section: heading words, then the lead, then the
   content with a stagger. Avoid more than three simultaneous moving groups in a viewport.
4. **Cheap properties only.** Animate `transform` / `translate` / `scale` / `rotate`, `opacity`,
   `clip-path`, `filter` (small blur), `stroke-dashoffset`. Never animate layout (`width`, `top`,
   `margin`) on large elements. No scroll listeners that read layout; prefer CSS scroll timelines.
5. **Loops are rare, slow and paused off-screen.** Data beams and pulses only inside `data-loop`
   containers.
6. **Pointer effects are subtle.** Spotlight ≤ 10 % accent, magnetic ≤ 6 px, tilt ≤ 3°. Fine
   pointers only; never on touch.
7. **The page is complete without motion.** Server HTML, no-JS visits and reduced motion all show
   the final state.
8. **Never block LCP or shift layout.** The hero headline is in the first paint and its words
   only move with `transform` inside their masks; nothing that is LCP-sized starts from
   `opacity: 0`. Measured on the 404 page (kinetic `h1`): Chromium reports the lead paragraph as
   LCP at the first contentful paint (~75 ms locally), because the masked words are not counted
   while they rise; LCP therefore equals FCP. Layout shift is 0 (metric-matched Geist fallback,
   fonts preloaded, reveals use transform/opacity only).

## 4. Primitives

Everything is in `src/motion/` (import from `'../motion'`) and `src/styles/motion.css`. No
animation library: CSS, the Web Animations API, `IntersectionObserver`, CSS scroll-driven
animations behind `@supports`, and the View Transitions API.

### 4.1 Lifecycle classes on `<html>`

| Class              | Set by                                    | Meaning                                                                    |
| ------------------ | ----------------------------------------- | -------------------------------------------------------------------------- |
| `js`               | inline boot script in `index.html`        | JavaScript runs; CSS-only load animations (hero) may start at first paint. |
| `motion-ready`     | `MotionSetup` (client, after hydration)   | Hide-before-reveal is active for elements below the fold.                  |
| `theme-transition` | `transitionTheme()` during a theme switch | The circular theme reveal is running.                                      |

`<MotionSetup />` is mounted once in `App.tsx`; do not mount it again.

### 4.2 Reveal on scroll — `data-reveal`

One shared `IntersectionObserver` reveals elements once, when they enter the viewport.

```tsx
<article data-reveal>…</article>                       // fade-up (default)
<figure data-reveal="mask">…</figure>                  // fade | mask | scale | blur | left | right
<p data-reveal style={{ '--reveal-delay': '120ms' } as CSSProperties}>…</p>
<ul data-reveal-stagger>…</ul>                         // children one after another (--stagger)
<div data-reveal-stagger="scale" style={{ '--stagger': '80ms' } as CSSProperties}>…</div>
<svg data-reveal="draw"><path pathLength={1} d="…" /></svg>   // stroke draws itself
```

- Variables: `--reveal-delay`, `--reveal-distance`, `--dur-reveal`, `--stagger`; children of a
  stagger container get `--reveal-i` automatically (set your own to reorder). Draw paths use
  `--i` and `--dur-draw` (default 1.2 s).
- State: `data-revealed="in"` (animated in) or `data-revealed=""` (was already on screen at
  start, shown without animation). Style final states without depending on it.
- Elements rendered later (lazy demos, tabs) are picked up automatically. `revealNow(el)` reveals
  something immediately (for example when a tab shows it).
- Reveal animations use `animation-fill-mode: backwards`, so after the entrance your own
  `transform`/`transition` on the same element work normally.
- Load-time drawing without JS dependency: `<svg data-draw="load">` with `pathLength={1}` paths.

### 4.3 Kinetic headlines — `<SplitText>`

```tsx
<SplitText as="h1" text={t.home.headline[0]} />                       // on load (hero)
<SplitText as="h1" lines={[a, b]} lineClassName={[undefined, 'muted']} delay="120ms" />
<SplitText as="h2" text={title} trigger="reveal" />                   // when scrolled in
```

- Each word rises out of its own mask (`.kinetic-word > span`), `--kinetic-step` apart.
- Screen readers get the full text once (`.sr-only`); the animated words are `aria-hidden`.
- Splits on ordinary spaces only: words, hyphenated words and no-break-space groups are never
  broken; Cyrillic and Kazakh diacritics have room inside the mask.
- `trigger="load"` is pure CSS under `html.js`, so it starts on the first paint and does not wait
  for hydration. Only one load-triggered headline per page (the LCP element).
- Classes for styling: `.kinetic`, `.kinetic-line` (block per line), `.kinetic-word`.
- `Section` (in `components.tsx`) already renders its `h2` with `trigger="reveal"`.

### 4.4 Pointer — `data-spotlight`, `data-magnetic`, `data-tilt`

One delegated `pointermove` listener, one `requestAnimationFrame` per move, fine pointers only,
off under reduced motion. While hovered the element has `data-pointer`.

| Attribute               | Writes                  | CSS you get                                                                                                   |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| `data-spotlight`        | `--mx`, `--my` (px)     | `::before` soft light + `::after` lit hairline border (needs both pseudo-elements; sets `position: relative`) |
| `data-spotlight="vars"` | `--mx`, `--my`          | nothing: paint your own effect with the variables                                                             |
| `data-magnetic`         | `--magnetic-x/y` (−1…1) | `translate` toward the pointer, `--magnetic-pull` (6 px); springs back                                        |
| `data-tilt`             | `--tilt-x/y` (−1…1)     | `transform: perspective() rotateX/Y`, `--tilt-max` (3 deg) — don't use your own `transform`                   |

`--spotlight-size` (420 px) sets the light radius. Spotlight colours follow `--accent`.

### 4.5 Numbers and scroll

```tsx
const ref = useCountUp<HTMLSpanElement>(4, {
  format: (n) => String(Math.round(n)).padStart(2, '0'),
});
<strong ref={ref}>04</strong>; // server HTML shows the final value; tweens when scrolled in

const ref = useScrollProgress<HTMLDivElement>(); // writes --progress 0…1 on the element
<div ref={ref} style={{ opacity: 'calc(0.4 + var(--progress, 1) * 0.6)' }} />;

const ref = useRef<HTMLDivElement>(null);
const visible = useInView(ref, { once: false }); // e.g. to pause a canvas loop
const reduced = useReducedMotion(); // live prefers-reduced-motion
```

CSS-only, where `animation-timeline` is supported (static elsewhere):

- `data-parallax` with `--parallax: 40px` — the element drifts by ±`--parallax` while it crosses
  the viewport. Use on decorative layers only.
- `.scroll-progress` — `scaleX` 0 → 1 with the page scroll (reading progress bar).

### 4.6 Loops — `.beam`, `.pulse`, `data-loop`

```tsx
<svg data-loop viewBox="0 0 500 350">
  <path d={d} className="map-line" />
  <path
    d={d}
    className="beam"
    pathLength={100}
    style={{ '--beam-delay': '0.4s' } as CSSProperties}
  />
</svg>
```

`.beam` is a short dash travelling along the path (`--beam-duration` 2.8 s, `--beam-delay`),
stroked in `--accent`. `.pulse` breathes a small dot. Everything inside a `data-loop` container is
paused while it is off-screen (`data-inview` is toggled by an observer). Both stop under reduced
motion (the beam is hidden, the static path remains).

### 4.7 Page and theme transitions

- Cross-document view transitions are on (`@view-transition { navigation: auto }`) for same-origin
  navigations: the page cross-fades with a short rise, the header (`view-transition-name:
site-header`) stays put.
- Put `data-vt="hero"` on **one** hero element per page (the hero heading block) to give it its
  own entrance during navigation (`page-hero`). Never on two elements of one page.
- The opt-in is a top-level `@view-transition` rule (switched off by a reduced-motion
  `@view-transition { navigation: none }`), not nested in a media block. When a page is left from
  further down, `MotionSetup` removes the name from an off-screen hero on `pageswap`, so its
  snapshot does not flash over the visible content.
- Known limit (Chromium 156, measured 2026-12-04): the incoming page often reports "opt-in
  disabled" when the app bundle evaluates before `DOMContentLoaded`, and the browser then skips
  the transition and navigates normally. Navigation is never blocked; see
  `documentation/implementation/ecosystem-v03-motion.md`.
- Theme switch: `transitionTheme(apply, originElement)` reveals the new theme as a circle growing
  from the toggle; `apply` must set `document.documentElement.dataset.theme` synchronously. The
  theme picker already uses it.

### 4.8 Utility classes

`.grid-texture` (masked construction grid for hero/diagram areas, never behind body text),
`.ecosystem-hairline` (four-colour 1 px line), `.beam`, `.pulse`, `.scroll-progress`.

### 4.8b Labels: eyebrow, number badge, quiet label

One label system for every page (in `base.css`); do not restyle it per area:

- `.eyebrow`: a glass pill above a heading. Sentence case (write copy in sentence case, never
  ALL CAPS), sans 13 px, a glowing accent dot, a hairline border running from the accent into the
  line colour, a light sheen that crosses once as it scrolls into view. No `■`, no mono, no
  letter-spacing.
- `.num-badge`: numbers of cards, steps and principles (`01`, `02`…), a mono numeral in a small
  chip tinted with the nearest `--accent`.
- `.label`: quiet group titles and captions (sentence case, sans, muted).

### 4.9 The shell (what areas get for free)

- **Header** (`src/layout/Header.tsx`): a floating glass island (max 1180 px, 54 px, 10 px from
  the top) over a transparent sticky strip of `--header-h` (74 px). The strip has a negative
  bottom margin, so the first section of every page runs under it: first sections add
  `var(--header-h)` to their top padding. After 8 px of scroll the island keeps its size and only gets denser glass, a
  deeper shadow and the four-colour hairline. Nothing in the header moves under the pointer
  (no magnetic pull, lift, scale or arrow nudge): hover changes colour and light only. The island carries `view-transition-name:
site-header` (not the strip: a transition name makes an element a backdrop root and kills the
  blur). Inside: brand (and `| ◼ Product` on product pages), plain nav links with a sliding hover
  pill, "Products" opens a mega menu (four product cards with accent, stage, category and
  version; hover intent for a mouse, click, Escape returns focus, outside click closes; without
  JS it stays a link to `#products`), a globe + locale code button opening Preferences
  (language links to the same page, labelled System / Dark / Light picker), and one call to
  action (product accent on product pages). Below 1000 px: brand + menu button.
  Write only unprefixed `backdrop-filter`: with both forms, the minifier keeps just the
  `-webkit-` one, which Chromium ignores.
- **Mobile menu**: a modal `<dialog>` sheet from the right (`@starting-style` entry, exit with
  `allow-discrete`), items stagger in (`.mobile-item`, `--i`), products with stage, language and
  appearance under "Preferences". Escape, the close button and the backdrop close it.
- **Footer**: brand + manifesto, products (mark, version), JAFARI pages + GitHub, the current
  page in every language, legal links, and a construction drawing of the J that draws itself.
- **404** (`src/layout/NotFound.tsx`): kinetic headline, back button, product chips.
- **Components** (`src/components.tsx`): `Section` (eyebrow with module, kinetic `h2`, lead —
  all revealed in sequence), `Accordion` (height animates via `::details-content` where
  supported; the icon turns into a ×), `Code` (line numbers for multi-line code, spotlight,
  copy state with icon swap).
- Shell strings that are not in `content.ts` live in `src/copy/shell.ts`.

## 5. Reduced motion

Under `prefers-reduced-motion: reduce`:

- every CSS animation and transition is off (`animation: none; transition: none`, `!important`),
  smooth scrolling is off, view transitions are not enabled, beams are hidden;
- `MotionSetup` does not set `motion-ready`, so nothing is ever hidden for a reveal;
- pointer effects, count-up, scroll progress and the circular theme reveal do not run (JS checks
  `prefersReducedMotion()`); `useReducedMotion()` is available for components.

Therefore every component must look complete in its resting state. Never put content in a state
that only an animation can undo.

## 6. File ownership (redesign phase)

| Owner      | Files                                                                                                                                                                                                                                                                |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Foundation | `src/styles/tokens.css`, `base.css`, `motion.css`, `layout.css`, `src/styles/index.css`, `src/motion/**`, `src/layout/**`, `src/copy/shell.ts`, `src/components.tsx`, `src/App.tsx`, `src/client.tsx`, `src/server.tsx`, `index.html`, `scripts/build-ecosystem.mjs` |
| Home       | `src/pages/Home.tsx`, `src/styles/home.css`, `src/copy/home.ts`                                                                                                                                                                                                      |
| Product    | `src/pages/Product.tsx`, `src/styles/product.css`, `src/copy/product.ts`                                                                                                                                                                                             |
| Demos      | `src/demos.tsx`, `src/ChartDemo.tsx`, `src/styles/demos.css`, `src/copy/demos.ts`                                                                                                                                                                                    |
| Editorial  | `src/pages/Editorial.tsx`, `src/styles/editorial.css`, `src/copy/editorial.ts`                                                                                                                                                                                       |

After the foundation phase nobody edits foundation files except for tiny additive exports
(a new token, a new export from `src/motion/index.ts`); say so in the commit message.
`content.ts`, `routing.ts` and `Logo.tsx` are shared: read them freely, do not restructure them.

### Stylesheet map

`src/styles/index.css` imports, in this order: `tokens` → `base` → `motion` → `layout` → `home` →
`product` → `demos` → `editorial`. Each area file contains only rules for its own area, including
its own `@media` blocks, so it can be rewritten without touching any other file.

Shared classes defined in `layout.css` that areas use: `.container`, `.button` (`.secondary`),
`.text-link`, `.text-button`, `.icon-button`, `.product-label`, `.stage-pill`, `.sample-label`,
`.closing-products` (product chips), `.hero-copy`, `.hero-lead`, `.hero-actions`, `.section`,
`.section-heading`, `.accordion`, `.code-block`. In `base.css`: `.eyebrow`, `.lead`, `.mono`,
`.fine`, `.subtle`, `.narrow`, `.sr-only`, `.tiny-square`. Change their look for your area only
under your own root class (for example `.home-hero .hero-lead { … }`), or use your own class.

## 7. Rules for area agents

1. **Stay in your files** (table above). If you need something from the foundation, use what is
   there; if it is truly missing, add a small, additive export and mention it.
2. **New strings** go in your area's copy file, `src/copy/<area>.ts`, exporting one object per
   locale, typed once:

   ```ts
   import type { Locale } from '../routing';
   export interface HomeCopy {
     beamsLabel: string;
   }
   export const home: Record<Locale, HomeCopy> = {
     en: { beamsLabel: '…' },
     ru: { beamsLabel: '…' },
     kz: { beamsLabel: '…' }, // Kazakh, not Russian
   };
   ```

   Every string exists in all three locales. Do not add keys to `content.ts` (merge conflicts).

3. **Facts only from `documentation/products/*.md`.** No invented features, metrics, customers,
   testimonials or dates. Nano and Terminal have no licence: never call them open source.
4. **Use the tokens.** No raw hex colours, durations or easings in area CSS; no new animation
   library; no new runtime dependency without a strong reason.
5. **Motion through the primitives.** `data-reveal*`, `SplitText`, `data-spotlight` etc. If you
   write a custom animation, use the duration/easing tokens, cheap properties, and make it inert
   under reduced motion (the global reduce block already stops CSS animations/transitions; check JS).
6. **Hero and LCP.** One `SplitText trigger="load"` per page at most; never fade the LCP element in
   from `opacity: 0`; no layout shift (reserve space for anything that loads late).
7. **Accessibility.** Keyboard reachable, visible focus (the global `:focus-visible` ring), real
   buttons and links, `aria-pressed`/`aria-current` for state, text alternatives, AA contrast
   in both themes, nothing that only works on hover.
8. **Long strings.** Kazakh and Russian are 15–40 % longer than English. Test every layout in
   `kz` at 390 px.
9. **Measures in `em`, not `ch`.** `ch` is the width of "0", which is about 15 % narrower in the
   metric-matched fallback than in Geist, so a `max-width: 17ch` box rewraps when the web font
   arrives (measured CLS up to 0.26 with slow fonts). Geist's `1ch` is 0.66 em at 400, 0.67 em
   at 500 and 0.68 em at 600; write the em value and note the character count in a comment.
10. **Scope generic class names to your area root.** `.bento` / `.bento-card` existed in both the
    home and the product stylesheet and leaked into each other (all four stylesheets ship on every
    page). Home now uses `.home-bento`, product rules sit under `.product-page`, editorial under
    `.editorial`.

### How to verify

```bash
export PATH=$HOME/.nvm/versions/node/v24.21.0/bin:$PATH
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test
pnpm --filter @jafari/ecosystem build && node scripts/check-ecosystem.mjs
node scripts/serve-ecosystem.mjs --port 4173   # then open http://localhost:4173/en/
```

Check in a real browser (Playwright is installed): `ru`, `kz` and `en`; dark and light; 1440, 768
and 390 px; keyboard only (Tab through the page, open the menu with Enter, close with Escape);
`reducedMotion: 'reduce'` (everything visible, nothing moves); JavaScript disabled (all content
visible). Watch the console for errors and the performance panel for long tasks and layout shift.
