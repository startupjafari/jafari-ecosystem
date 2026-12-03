# @jafari/animations

The JAFARI motion system: tokens, two SSR-safe hooks, a scroll-reveal primitive and a small
CSS utility set. No animation library (ARCHITECTURE.md, decision A10).

```ts
import { Reveal, stagger, useInView, useReducedMotion, transition } from '@jafari/animations';
```

`motion.css` is loaded for every site by `@jafari/design-system/styles.css`; do not import it again.

## Principles

1. **Content is never hidden by default.** The server HTML is always the final, visible state.
   Without JavaScript, before hydration, in print and under reduced motion everything simply shows.
2. **Only `opacity` and `transform` move.** No animated layout properties, so no layout shift and
   no paint storms.
3. **Tokens only.** Durations and easings come from `@jafari/design-tokens`
   (`--jf-duration-*`, `--jf-ease-*`). Under `prefers-reduced-motion: reduce` the duration
   variables collapse to `0ms` and every utility below switches to `animation: none`.
4. **Motion explains, it does not decorate.** Entrances are short (150–600 ms) and travel a few
   pixels (`--jf-motion-distance`, default 12–16px). No parallax, no infinite loops except the
   skeleton shimmer.

## Tokens

| Token                                        | Value                          | Use                     |
| -------------------------------------------- | ------------------------------ | ----------------------- |
| `duration.instant` / `--jf-duration-instant` | 80 ms                          | exit of tiny popovers   |
| `duration.fast` / `--jf-duration-fast`       | 150 ms                         | hover, menus opening    |
| `duration.base` / `--jf-duration-base`       | 220 ms                         | sheets, dialogs         |
| `duration.slow` / `--jf-duration-slow`       | 360 ms                         | `jf-fade-up` entrances  |
| `duration.slower` / `--jf-duration-slower`   | 600 ms                         | `<Reveal>`              |
| `easing.standard`                            | `cubic-bezier(0.2, 0, 0, 1)`   | almost everything       |
| `easing.emphasized`                          | `cubic-bezier(0.3, 0, 0, 1.2)` | rare, playful overshoot |
| `easing.exit`                                | `cubic-bezier(0.4, 0, 1, 1)`   | leaving the screen      |

`motion`, `duration`, `easing` are the raw values (ms / strings) for JS. `durationVar`,
`easingVar` and `transition(props, speed?, curve?)` produce CSS that respects reduced motion:

```tsx
<div style={{ transition: transition(['opacity', 'transform'], 'fast') }} />
```

`stagger(index, step = 60, maxItems = 8)` returns a delay in ms, capped so long lists never wait.

## Hooks

### `useReducedMotion(): boolean`

Live `prefers-reduced-motion: reduce`. On the server and during hydration it returns **`true`**:
motion is opt-in, so an effect that starts a JS animation never runs a frame for someone who asked
for less. `prefersReducedMotion()` is the non-reactive version for effects and handlers.

### `useInView(ref, { once?, rootMargin?, threshold?, initial? }): boolean`

IntersectionObserver in an effect. Returns `initial` (default `false`) on the server, before the
first report and where IntersectionObserver does not exist. Use it to _enhance_ (start a counter,
play a chart animation), never to hide content.

## `<Reveal>`

```tsx
<Reveal as="section" variant="fade-up" delay={stagger(i)} className="…">
  …
</Reveal>
```

| Prop      | Default   |                                                   |
| --------- | --------- | ------------------------------------------------- |
| `as`      | `div`     | intrinsic tag, or a component that forwards `ref` |
| `variant` | `fade-up` | `fade-up` · `fade-in` · `scale-in`                |
| `delay`   | `0`       | ms (`--jf-reveal-delay`)                          |

How it works:

1. Server HTML: `<div class="jf-reveal" data-reveal-variant="fade-up">` — fully visible.
2. After hydration, an effect measures the element. **Only if it is still below the fold** does it
   get `data-reveal="pending"` (opacity 0, shifted down). The visitor cannot see it, so nothing
   visible ever disappears. Elements on or above the screen are left alone.
3. When it enters the viewport it switches to `data-reveal="in"` and transitions in once.
4. Reduced motion, no IntersectionObserver, unmount, or print → it stays/returns to visible.

Zero-JS alternative for static markup: add the class `jf-scroll-reveal`. In browsers that support
scroll-driven animations (`@supports (animation-timeline: view())`) it fades up as it enters;
elsewhere it is simply visible.

## CSS utilities (`motion.css`)

Tailwind utilities, so variants work (`data-[state=open]:jf-scale-in`, `lg:jf-fade-up`).

| Utility                                    | Keyframes                     | Duration / easing                                                       |
| ------------------------------------------ | ----------------------------- | ----------------------------------------------------------------------- |
| `jf-fade-in` / `jf-fade-out`               | opacity                       | base / fast · exit                                                      |
| `jf-fade-up`                               | opacity + translateY          | slow · standard                                                         |
| `jf-scale-in` / `jf-scale-out`             | opacity + scale(0.98)         | fast / instant                                                          |
| `jf-slide-in-right` / `jf-slide-out-right` | translateX(100%)              | base / fast (mobile sheet)                                              |
| `jf-shimmer`                               | moving highlight on `::after` | 1.6 s loop (skeletons)                                                  |
| `jf-stagger`                               | —                             | children get `--jf-delay` = index × `--jf-stagger-step` (60 ms), 12 max |

Entrance utilities read `--jf-delay` (default `0ms`):

```html
<ul class="jf-stagger">
  <li class="jf-fade-up">…</li>
  <li class="jf-fade-up">…</li>
</ul>
```

`jf-fade-up` & co. start from opacity 0, so use them for things that appear **after** an
interaction (menus, sheets, toasts) or with `<Reveal>`-style care — not on server-rendered
above-the-fold content, which must be readable before any CSS animation runs.

Radix primitives: Presence waits for `animationend`, so pair an `open` and a `closed` utility,
e.g. `data-[state=open]:jf-fade-in data-[state=closed]:jf-fade-out`. Under reduced motion both are
`animation: none` and Radix unmounts immediately.

## Where it is used

- Header products panel: `jf-scale-in` (150 ms) from the trigger.
- Mobile navigation sheet: `jf-slide-in-right` / `jf-slide-out-right`, overlay `jf-fade-in/out`.
- Product sub-navigation: active-section bar scales in (`transform`, 200 ms).
- Sites: `<Reveal>` for section entrances; `useInView` for in-view enhancements.

## Tests

`src/reveal.test.tsx` (server output contains the content and nothing that hides it; client
behaviour above/below the fold, reduced motion, unmount) and `src/hooks.test.tsx`
(`useReducedMotion` SSR/live, `useInView`, tokens).
