# Design tokens reference

This page lists every value in `@jafari/design-tokens`.

- **Source of truth:** `packages/design-tokens/src/index.ts`.
- **CSS mirror:** `packages/design-tokens/src/tokens.css`.
- **Sync and contrast:** `packages/design-tokens/src/tokens.test.ts` keeps the two files in sync and checks
  the contrast pairs.

For usage rules and Tailwind names see [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md#3-tokens).

All ratios on this page use the WCAG 2.x relative-luminance formula.

## Theme colours

`colors.dark` and `colors.light` in TypeScript become `--jf-*` in the `:root, [data-theme='dark']` and
`[data-theme='light']` blocks. The Tailwind name works with any colour utility (`bg-`, `text-`, `border-`,
`ring-`, `fill-`, …).

| Token (TS)                        | CSS variable            | Tailwind name      | Dark                        | Light                     |
| --------------------------------- | ----------------------- | ------------------ | --------------------------- | ------------------------- |
| `colors.*.bg`                     | `--jf-bg`               | `bg`               | `#080B12`                   | `#FAFBFD`                 |
| `colors.*.bgSubtle`               | `--jf-bg-subtle`        | `bg-subtle`        | `#0D121C`                   | `#F2F5F9`                 |
| `colors.*.surface`                | `--jf-surface`          | `surface`          | `#131B29`                   | `#FFFFFF`                 |
| `colors.*.surfaceElevated`        | `--jf-surface-elevated` | `surface-elevated` | `#192436`                   | `#FFFFFF`                 |
| `colors.*.surfaceHover`           | `--jf-surface-hover`    | `surface-hover`    | `#1E2A3E`                   | `#EEF2F7`                 |
| `colors.*.text`                   | `--jf-text`             | `fg`               | `#F4F7FC`                   | `#0B1220`                 |
| `colors.*.textSecondary`          | `--jf-text-secondary`   | `fg-secondary`     | `#8995A8`                   | `#4B5667`                 |
| `colors.*.textTertiary`           | `--jf-text-tertiary`    | `fg-tertiary`      | `#7F8B9F`                   | `#5B6577`                 |
| `colors.*.border`                 | `--jf-border`           | `border`           | `#202B3A`                   | `#E2E7EF`                 |
| `colors.*.borderStrong`           | `--jf-border-strong`    | `border-strong`    | `#2C3A4E`                   | `#CDD5E1`                 |
| `colors.*.focusRing`              | `--jf-focus-ring`       | `focus-ring`       | `rgba(108, 168, 255, 0.35)` | `rgba(37, 99, 235, 0.28)` |
| `colors.*.success`                | `--jf-success`          | `success`          | `#35C99A`                   | `#0B7A5A`                 |
| `colors.*.warning`                | `--jf-warning`          | `warning`          | `#F2B84B`                   | `#9A5B00`                 |
| `colors.*.danger`                 | `--jf-danger`           | `danger`           | `#FF6B6B`                   | `#C42B2B`                 |
| `colors.*.info`                   | `--jf-info`             | `info`             | `#6CA8FF`                   | `#1A66D9`                 |
| `componentColors.*.overlay`       | `--jf-overlay`          | `overlay`          | `rgba(3, 5, 9, 0.72)`       | `rgba(11, 18, 32, 0.36)`  |
| `componentColors.*.controlBorder` | `--jf-control-border`   | `control-border`   | `#66748A`                   | `#7D879A`                 |
| `statusText.*.success`            | `--jf-success-text`     | `success-text`     | `#35C99A`                   | `#096A4E`                 |
| `statusText.*.warning`            | `--jf-warning-text`     | `warning-text`     | `#F2B84B`                   | `#8A5100`                 |
| `statusText.*.danger`             | `--jf-danger-text`      | `danger-text`      | `#FF6B6B`                   | `#B02424`                 |
| `statusText.*.info`               | `--jf-info-text`        | `info-text`        | `#6CA8FF`                   | `#1658BE`                 |

### Text contrast matrix

| Theme | Text token      | on bg | on bgSubtle | on surface | on surfaceElevated |
| ----- | --------------- | ----- | ----------- | ---------- | ------------------ |
| dark  | `text`          | 18.33 | 17.45       | 16.08      | 14.52              |
| dark  | `textSecondary` | 6.49  | 6.18        | 5.70       | 5.14               |
| dark  | `textTertiary`  | 5.71  | 5.44        | 5.01       | 4.53               |
| light | `text`          | 18.08 | 17.12       | 18.72      | 18.72              |
| light | `textSecondary` | 7.18  | 6.80        | 7.43       | 7.43               |
| light | `textTertiary`  | 5.68  | 5.38        | 5.88       | 5.88               |

The text threshold is 4.5:1. Tertiary text is the lowest pair, at 4.53:1 on the dark elevated surface.

### Control border

`control-border` is the one border colour that must be seen: checkbox and switch outlines, and the hover
border of text fields. The non-text threshold is 3:1.

| Theme | control-border | on bg | on surface |
| ----- | -------------- | ----- | ---------- |
| dark  | `#66748A`      | 4.15  | 3.64       |
| light | `#7D879A`      | 3.49  | 3.62       |

The resting border of text fields, buttons and cards is `border-strong`, a decorative hairline below 3:1. Text
fields are identified by their visible label and filled background.

## Status colours

- `colors.*.<status>`: the status colour itself, for icons, dots and borders.
- `statusText.*.<status>`: the status colour as text.
- `--jf-<status>-soft`: the tint, `color-mix()` of the status colour at `--jf-soft-mix` (14 % dark, 10 %
  light) over transparent.

The tests composite the tint over `bg` with `mixHex` before measuring.

| Status    | Theme | colour    | text      | text on bg | text on soft tint |
| --------- | ----- | --------- | --------- | ---------- | ----------------- |
| `success` | dark  | `#35C99A` | `#35C99A` | 9.35       | 7.54              |
| `success` | light | `#0B7A5A` | `#096A4E` | 6.37       | 5.56              |
| `warning` | dark  | `#F2B84B` | `#F2B84B` | 11.00      | 8.69              |
| `warning` | light | `#9A5B00` | `#8A5100` | 6.23       | 5.44              |
| `danger`  | dark  | `#FF6B6B` | `#FF6B6B` | 7.09       | 6.04              |
| `danger`  | light | `#C42B2B` | `#B02424` | 6.49       | 5.56              |
| `info`    | dark  | `#6CA8FF` | `#6CA8FF` | 8.14       | 6.68              |
| `info`    | light | `#1A66D9` | `#1658BE` | 6.39       | 5.57              |

## Product accents

- `accents.<theme>.<id>` gives the fill colours. `accentOnSoft.<theme>.<id>` is the text on the accent tint.
- In CSS each accent is `--jf-<id>`, `--jf-<id>-hover`, `--jf-<id>-fg`, `--jf-<id>-text` and
  `--jf-<id>-soft-text`, declared per theme.
- `data-accent` maps the accent onto `--jf-accent*`.
- `productAccent` keeps the four product colours of the dark theme for non-CSS uses, such as Open Graph
  images.

| Accent     | Theme | accent    | accentHover | accentFg  | accentText | accentOnSoft | fg on accent | text on bg | soft-text on tint |
| ---------- | ----- | --------- | ----------- | --------- | ---------- | ------------ | ------------ | ---------- | ----------------- |
| `brand`    | dark  | `#6CA8FF` | `#8ABBFF`   | `#080B12` | `#6CA8FF`  | `#6CA8FF`    | 8.14         | 8.14       | 6.68              |
| `brand`    | light | `#2563EB` | `#1D4FC4`   | `#FFFFFF` | `#1A66D9`  | `#1D4FC4`    | 5.17         | 5.14       | 5.97              |
| `charts`   | dark  | `#438FFF` | `#64A3FF`   | `#080B12` | `#6CA8FF`  | `#6CA8FF`    | 6.20         | 8.14       | 6.97              |
| `charts`   | light | `#1A66D9` | `#1554B5`   | `#FFFFFF` | `#1A66D9`  | `#1554B5`    | 5.32         | 5.14       | 5.95              |
| `storage`  | dark  | `#35C99A` | `#52D6AC`   | `#080B12` | `#35C99A`  | `#35C99A`    | 9.35         | 9.35       | 7.54              |
| `storage`  | light | `#0B7A5A` | `#09664B`   | `#FFFFFF` | `#0B7A5A`  | `#09664B`    | 5.32         | 5.14       | 5.87              |
| `nano`     | dark  | `#A77AFF` | `#B994FF`   | `#080B12` | `#B48EFF`  | `#B48EFF`    | 6.44         | 7.74       | 6.55              |
| `nano`     | light | `#6E3FDB` | `#5B30C0`   | `#FFFFFF` | `#6E3FDB`  | `#5B30C0`    | 6.18         | 5.97       | 6.65              |
| `terminal` | dark  | `#F39A4A` | `#F6AE6B`   | `#080B12` | `#F39A4A`  | `#F39A4A`    | 8.93         | 8.93       | 7.30              |
| `terminal` | light | `#A8520F` | `#8C440C`   | `#FFFFFF` | `#A8520F`  | `#8C440C`    | 5.41         | 5.23       | 6.00              |

The columns are measured against these thresholds:

- "fg on accent": label on a primary button, ≥ 4.5.
- "text on bg": link text on the page, ≥ 4.5.
- "soft-text on tint": label on a tinted badge or selected item, ≥ 4.5.

The accent fill itself is also tested at ≥ 3:1 against `bg` (non-text).

## Component colours

| Token (TS)                  | CSS variable       | Tailwind name | Dark                  | Light                    |
| --------------------------- | ------------------ | ------------- | --------------------- | ------------------------ |
| `componentColors.*.overlay` | `--jf-overlay`     | `overlay`     | `rgba(3, 5, 9, 0.72)` | `rgba(11, 18, 32, 0.36)` |
| —                           | `--jf-code-bg`     | `code-bg`     | = `bg-subtle`         | = `bg-subtle`            |
| —                           | `--jf-accent-soft` | `accent-soft` | accent at 14 %        | accent at 10 %           |

## Syntax colours

`syntaxColors.<theme>` is used by `CodeBlock`. It is exposed as `--jf-syntax-*` and applied through
`.jf-code .tok-<type>` classes. Some token types share a colour:

- `constant` uses the `number` colour.
- `prompt` (the `$ ` of console samples) uses the `comment` colour and is not selectable.
- `heading` (the HTTP status line) uses the `keyword` colour at weight 600.

Ratios are measured on `code-bg` (`bg-subtle`).

| Token         | CSS variable / class                           | Dark      | ratio | Light     | ratio |
| ------------- | ---------------------------------------------- | --------- | ----- | --------- | ----- |
| `plain`       | `--jf-syntax-plain` / `.tok-plain`             | `#DCE3EE` | 14.52 | `#182233` | 14.60 |
| `comment`     | `--jf-syntax-comment` / `.tok-comment`         | `#7F8B9F` | 5.44  | `#5B6577` | 5.38  |
| `keyword`     | `--jf-syntax-keyword` / `.tok-keyword`         | `#FF8CBF` | 8.71  | `#B4235F` | 5.74  |
| `string`      | `--jf-syntax-string` / `.tok-string`           | `#7EDDB0` | 11.47 | `#0A7150` | 5.50  |
| `number`      | `--jf-syntax-number` / `.tok-number`           | `#F5B86A` | 10.66 | `#975900` | 5.13  |
| `function`    | `--jf-syntax-function` / `.tok-function`       | `#8DB8FF` | 9.31  | `#1A5FCC` | 5.41  |
| `type`        | `--jf-syntax-type` / `.tok-type`               | `#6CD0E6` | 10.53 | `#0B6A85` | 5.62  |
| `property`    | `--jf-syntax-property` / `.tok-property`       | `#B9C6DA` | 10.85 | `#364256` | 9.28  |
| `punctuation` | `--jf-syntax-punctuation` / `.tok-punctuation` | `#8995A8` | 6.18  | `#4B5667` | 6.80  |
| `operator`    | `--jf-syntax-operator` / `.tok-operator`       | `#A7B3C6` | 8.84  | `#4B5667` | 6.80  |
| `tag`         | `--jf-syntax-tag` / `.tok-tag`                 | `#6CD0E6` | 10.53 | `#0B6A85` | 5.62  |
| `attr`        | `--jf-syntax-attr` / `.tok-attr`               | `#C3A6FF` | 9.12  | `#6E3FDB` | 5.65  |
| `variable`    | `--jf-syntax-variable` / `.tok-variable`       | `#C3A6FF` | 9.12  | `#6E3FDB` | 5.65  |

## Typography

The type scale lives in `typeScale` in TypeScript. In CSS the variables are `--jf-text-<name>`,
`--jf-leading-<name>`, `--jf-tracking-<name>` and `--jf-weight-<name>`.

| Style   | Tailwind       | Size                                       | Line height | Tracking | Weight | Family           |
| ------- | -------------- | ------------------------------------------ | ----------- | -------- | ------ | ---------------- |
| display | `text-display` | `clamp(2.5rem, 1.75rem + 3.2vw, 4rem)`     | 1.04        | -0.035em | 600    | sans             |
| h1      | `text-h1`      | `clamp(2.125rem, 1.6rem + 2.2vw, 3rem)`    | 1.08        | -0.03em  | 600    | sans             |
| h2      | `text-h2`      | `clamp(1.75rem, 1.4rem + 1.4vw, 2.375rem)` | 1.14        | -0.025em | 600    | sans             |
| h3      | `text-h3`      | `clamp(1.25rem, 1.15rem + 0.45vw, 1.5rem)` | 1.3         | -0.015em | 600    | sans             |
| h4      | `text-h4`      | `1.125rem`                                 | 1.4         | -0.01em  | 600    | sans             |
| lead    | `text-lead`    | `clamp(1.0625rem, 1rem + 0.3vw, 1.25rem)`  | 1.6         | -0.005em | 400    | sans             |
| body    | `text-body`    | `1rem`                                     | 1.65        | 0em      | 400    | sans             |
| small   | `text-small`   | `0.875rem`                                 | 1.55        | 0em      | 400    | sans             |
| caption | `text-caption` | `0.75rem`                                  | 1.45        | 0.005em  | 400    | sans             |
| code    | `text-code`    | `0.8125rem`                                | 1.7         | 0em      | 400    | mono             |
| eyebrow | `eyebrow`      | `0.75rem`                                  | 1.3         | 0.08em   | 500    | mono (uppercase) |

The font families are:

- `--jf-font-sans`: Geist Variable, then `Geist Fallback`, then system UI fonts.
- `--jf-font-mono`: Geist Mono Variable, then system monospace fonts.

Both are loaded from `@fontsource-variable/*`, so no third-party font requests are made.

Font loading is tuned against layout shift (CLS):

- Every built page preloads the Latin subsets of Geist Sans and Geist Mono
  (`jafariFontPreload` in `packages/shared-config/src/vite.ts`), so on a normal connection the
  first paint already uses Geist.
- `Geist Fallback` (`packages/design-system/src/styles.css`) is local Arial (or a
  metric-compatible clone: Liberation Sans, Arimo, Helvetica, Nimbus Sans) scaled with
  `size-adjust` and `ascent/descent-override` to Geist's metrics, so text set in the fallback
  takes the same room when the web font is late.
- Rows of buttons or badges that sit right on their wrap point at phone widths must not depend on
  the font: stack them below `sm` instead (see the main and Nano heroes).

`fontSize` (`xs` 0.75rem … `display` 4rem) and `fontWeight` (400, 500, 600, 700) remain for raw values.

## Space and layout

| Token          | Value                                                                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `space`        | 0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 10 rem (keys 0–40 on the 4 px grid)    |
| `gutter`       | `--jf-gutter`: `clamp(1.25rem, 0.75rem + 2vw, 2rem)`, used by `px-gutter`                                                                |
| `sectionSpace` | `--jf-section-sm` `clamp(3rem, 2.25rem + 3vw, 5rem)`, `-md` `clamp(4rem, 2.75rem + 5vw, 7rem)`, `-lg` `clamp(5rem, 3.25rem + 7vw, 9rem)` |
| `layout`       | `--jf-container` 1200px, `--jf-container-wide` 1360px, `--jf-prose` 68ch, `--jf-header-height` 64px, `--jf-subnav-height` 48px           |
| `breakpoints`  | sm 640, md 768, lg 1024, xl 1280, 2xl 1440 (design width)                                                                                |

## Radii

| Token  | Value  | Tailwind       | Typical use                 |
| ------ | ------ | -------------- | --------------------------- |
| `xs`   | 4px    | `rounded-xs`   | Badges, kbd, checkboxes     |
| `sm`   | 6px    | `rounded-sm`   | Menu items, small controls  |
| `md`   | 8px    | `rounded-md`   | Buttons, inputs             |
| `lg`   | 12px   | `rounded-lg`   | Cards, code blocks, dialogs |
| `xl`   | 16px   | `rounded-xl`   | Large marketing panels only |
| `full` | 9999px | `rounded-full` | Dots, avatars, switches     |

## Shadows and gradients

| Token  | Dark                                      | Light                                      | Tailwind                              |
| ------ | ----------------------------------------- | ------------------------------------------ | ------------------------------------- |
| `sm`   | `0 1px 2px rgba(0, 0, 0, 0.4)`            | `0 1px 2px rgba(11, 18, 32, 0.06)`         | `shadow-sm`                           |
| `md`   | `0 8px 24px -8px rgba(0, 0, 0, 0.6)`      | `0 8px 24px -8px rgba(11, 18, 32, 0.12)`   | `shadow-md`                           |
| `lg`   | `0 24px 64px -16px rgba(0, 0, 0, 0.7)`    | `0 24px 64px -16px rgba(11, 18, 32, 0.18)` | `shadow-lg`                           |
| `edge` | `inset 0 1px 0 rgba(255, 255, 255, 0.04)` | `inset 0 0 0 transparent`                  | `shadow-edge` (`--jf-edge-highlight`) |

| Gradient         | CSS variable                    | Utility                    | Definition                                                     |
| ---------------- | ------------------------------- | -------------------------- | -------------------------------------------------------------- |
| `hairline`       | `--jf-gradient-hairline`        | `gradient-hairline`        | transparent → `border-strong` (20–80 %) → transparent, 90°     |
| `accentHairline` | `--jf-gradient-accent-hairline` | `gradient-accent-hairline` | transparent → accent → transparent, 90°                        |
| `accentGlow`     | `--jf-gradient-accent-glow`     | `gradient-accent-glow`     | radial 60 % × 50 % at top centre, accent at 12 % → transparent |
| `surface`        | `--jf-gradient-surface`         | `gradient-surface`         | `surface` → `bg-subtle`, top to bottom                         |

## Motion

| Token               | Value                          | CSS                     |
| ------------------- | ------------------------------ | ----------------------- |
| `duration.instant`  | 80 ms                          | `--jf-duration-instant` |
| `duration.fast`     | 150 ms                         | `--jf-duration-fast`    |
| `duration.base`     | 220 ms                         | `--jf-duration-base`    |
| `duration.slow`     | 360 ms                         | `--jf-duration-slow`    |
| `duration.slower`   | 600 ms                         | `--jf-duration-slower`  |
| `easing.standard`   | `cubic-bezier(0.2, 0, 0, 1)`   | `--jf-ease-standard`    |
| `easing.emphasized` | `cubic-bezier(0.3, 0, 0, 1.2)` | `--jf-ease-emphasized`  |
| `easing.exit`       | `cubic-bezier(0.4, 0, 1, 1)`   | `--jf-ease-exit`        |

Under `prefers-reduced-motion: reduce` every `--jf-duration-*` becomes 0ms.

## Z-index

| Token     | Value | CSS              |
| --------- | ----- | ---------------- |
| `base`    | 0     | —                |
| `sticky`  | 40    | `--jf-z-sticky`  |
| `header`  | 50    | `--jf-z-header`  |
| `overlay` | 60    | `--jf-z-overlay` |
| `dialog`  | 70    | `--jf-z-dialog`  |
| `toast`   | 80    | `--jf-z-toast`   |
| `tooltip` | 90    | `--jf-z-tooltip` |

Use them as `z-(--jf-z-dialog)`.

## Helpers exported from the tokens package

- `ACCENT_IDS` and the `AccentId` type list the accents.
- `mixHex(top, bottom, alpha)` composites a colour over another, for example a tint over `bg`, so contrast
  can be measured.
- `softMix` holds the tint strength per theme: 0.14 in dark and 0.1 in light. It mirrors `--jf-soft-mix`.
