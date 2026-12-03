# JAFARI Design System

The JAFARI design system is one set of tokens, one component library and one set of rules for every
jafari.tech website. It lives in two workspace packages and one internal docs app:

| Package / app                                       | What it contains                                                                                                   |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `@jafari/design-tokens` (`packages/design-tokens`)  | Design tokens: a TypeScript source of truth (`src/index.ts`) mirrored as CSS custom properties (`src/tokens.css`). |
| `@jafari/design-system` (`packages/design-system`)  | React components, helpers (`cn`, highlighter, clipboard), the global stylesheet and the site chrome.               |
| `@jafari/design-system-docs` (`apps/design-system`) | Living documentation: foundations, every component with its states, theme and accent switchers. Internal only.     |

Run the docs with `pnpm dev:design` and open <http://127.0.0.1:5310>. Use the header controls to switch the
theme (system, light, dark) and the product accent.

Deeper reference pages:

- [documentation/design-system/tokens.md](documentation/design-system/tokens.md): every token value in both
  themes, with contrast ratios.
- [documentation/design-system/theming.md](documentation/design-system/theming.md): how theme and accent
  resolve, nested themes, the boot script, SSR.
- [documentation/design-system/accessibility.md](documentation/design-system/accessibility.md): contrast
  rules, keyboard behaviour per component, what the tests check.
- [documentation/design-system/code-highlighting.md](documentation/design-system/code-highlighting.md): the
  built-in syntax highlighter, its languages and how to extend it.

The site chrome (header, product menu, mobile navigation, product sub-navigation, footer, theme toggle) is
also exported from `@jafari/design-system`, but it belongs to the navigation track. This document covers the
tokens, styles and components.

---

## 1. Principles

1. **Crisp, not bubbly.** Use a 4 px grid, small radii (4–12 px) and hairline borders. Depth comes from
   surface steps and borders. There is no glassmorphism or blur, and gradients are restrained.
2. **Dark first, light complete.** Dark is the default theme. The light theme is designed with the same care,
   not inverted. Every text and accent token is contrast-tested in both themes.
3. **Tokens are the only colours.** Tailwind's default palette is removed (`--color-*: initial`), so
   `bg-blue-500` does not exist. Components use semantic names (`bg-surface`, `text-fg-secondary`) and the
   current accent (`bg-accent`). Never hard-code a hex value in a component or page.
4. **One accent per product.** Each product site sets `data-accent` once. Everything else is shared, so the
   five sites read as one family.
5. **Honest by construction.**
   - Interface previews and sample data carry a visible label (`DemoLabel`, `WindowFrame label`, the `demo`
     callout).
   - Stats carry a caveat and a source.
   - `StatusBadge` states the real release stage from the product registry.
6. **Accessible by default.**
   - Radix primitives handle overlays.
   - Focus is visible on every control, and every control has a label.
   - All motion respects `prefers-reduced-motion`.
   - Markup is deterministic, so SSR and hydration match.

## 2. Getting started

Every site imports exactly one stylesheet. It loads Tailwind 4, the tokens, Geist Sans and Geist Mono
(self-hosted through Fontsource), the motion CSS, the Tailwind theme mapping and the base styles:

```css
/* apps/<site>/src/styles.css */
@import '@jafari/design-system/styles.css';
@source './';
```

Set the theme and accent on `<html>`. The site's Vite config injects the theme boot script from
`@jafari/shared-utils` into `<head>` before first paint, so there is no flash of the wrong theme:

```html
<html lang="en" data-theme="dark" data-accent="storage"></html>
```

```ts
// vite.config.ts
import { THEME_BOOT_SCRIPT } from '@jafari/shared-utils';
// transformIndexHtml: () => [{ tag: 'script', children: THEME_BOOT_SCRIPT, injectTo: 'head-prepend' }]
```

Import components and helpers from the package root:

```tsx
import { Button, Card, CardTitle, CodeBlock, Section, cn } from '@jafari/design-system';
```

The packages are TypeScript source. There is no build step, and the consuming app's Vite and TypeScript
compile them (see [Versioning](#9-versioning)).

## 3. Tokens

`packages/design-tokens/src/index.ts` is the source of truth. `tokens.css` mirrors it as `--jf-*` custom
properties.

`tokens.test.ts` (71 tests) fails if the two files drift apart. It also fails if any pair listed in
[Accessibility](#7-accessibility-baseline) drops below its WCAG threshold.

`styles.css` maps the custom properties to Tailwind theme names, which are the names used in markup.

### 3.1 Colour

| Role              | Tailwind name                                           | CSS variable            | Use                                                  |
| ----------------- | ------------------------------------------------------- | ----------------------- | ---------------------------------------------------- |
| Page background   | `bg`                                                    | `--jf-bg`               | `<body>`, full-bleed sections                        |
| Subtle background | `bg-subtle`                                             | `--jf-bg-subtle`        | Alternating sections, inputs, code                   |
| Surface           | `surface`                                               | `--jf-surface`          | Cards, menus, table headers                          |
| Elevated surface  | `surface-elevated`                                      | `--jf-surface-elevated` | Dialogs, popovers, toasts                            |
| Hover surface     | `surface-hover`                                         | `--jf-surface-hover`    | Hover and selected rows, ghost buttons               |
| Primary text      | `fg`                                                    | `--jf-text`             | Headings, body copy on surfaces                      |
| Secondary text    | `fg-secondary`                                          | `--jf-text-secondary`   | Descriptions, body text in long pages                |
| Tertiary text     | `fg-tertiary`                                           | `--jf-text-tertiary`    | Meta, captions, placeholders (still ≥ 4.5:1)         |
| Hairline          | `border`                                                | `--jf-border`           | Default borders and dividers (decorative)            |
| Strong hairline   | `border-strong`                                         | `--jf-border-strong`    | Control outlines, emphasised dividers                |
| Control border    | `control-border`                                        | `--jf-control-border`   | Borders that must be seen: checkbox, switch, hover   |
| Focus ring        | `focus-ring`                                            | `--jf-focus-ring`       | Halo around focused text fields                      |
| Overlay           | `overlay`                                               | `--jf-overlay`          | Dialog backdrop                                      |
| Code background   | `code-bg`                                               | `--jf-code-bg`          | `CodeBlock`, inline code                             |
| Status            | `success` `warning` `danger` `info`                     | `--jf-success` …        | Icons, dots, borders                                 |
| Status text       | `success-text` `warning-text` `danger-text` `info-text` | `--jf-success-text` …   | Status-coloured text (≥ 4.5:1 on bg and on the tint) |
| Status tint       | `success-soft` `warning-soft` `danger-soft` `info-soft` | `--jf-success-soft` …   | Badge and callout fills                              |

Use them with any colour utility, for example `bg-surface`, `text-fg-secondary`, `border-border`,
`ring-focus-ring` or `bg-danger/25`. `white`, `black`, `transparent` and `current` also exist.

### 3.2 Accent

| Tailwind name      | CSS variable            | Use                                                                 |
| ------------------ | ----------------------- | ------------------------------------------------------------------- |
| `accent`           | `--jf-accent`           | Primary buttons, focus outlines, active indicators, selected states |
| `accent-hover`     | `--jf-accent-hover`     | Hover state of accent fills                                         |
| `accent-fg`        | `--jf-accent-fg`        | Text and icons on an accent fill                                    |
| `accent-text`      | `--jf-accent-text`      | Accent-coloured text on page backgrounds (links, eyebrows)          |
| `accent-soft`      | `--jf-accent-soft`      | Tinted fill (selected nav item, highlighted code line, badges)      |
| `accent-soft-text` | `--jf-accent-soft-text` | Text on `accent-soft`                                               |

The accent follows `data-accent`, which takes one of `brand`, `charts`, `storage`, `nano` or `terminal`. Fixed
product colours also exist for cross-product UI, such as a products menu:

- `brand`, `charts`, `storage`, `nano`, `terminal`
- `charts-text`, `storage-text`, `nano-text`, `terminal-text`

### 3.3 Typography

Geist Sans is used for UI and text, and Geist Mono for code, data and labels (`font-sans`, `font-mono`). The
semantic type scale sets size, line height, tracking and weight in one class. Display and heading sizes are
fluid between 390 px and 1440 px viewports.

| Class          | Size                       | Line height | Tracking | Weight | Use                                      |
| -------------- | -------------------------- | ----------- | -------- | ------ | ---------------------------------------- |
| `text-display` | clamp(2.5rem … 4rem)       | 1.04        | −0.035em | 600    | Home hero                                |
| `text-h1`      | clamp(2.125rem … 3rem)     | 1.08        | −0.03em  | 600    | Page title                               |
| `text-h2`      | clamp(1.75rem … 2.375rem)  | 1.14        | −0.025em | 600    | Section title                            |
| `text-h3`      | clamp(1.25rem … 1.5rem)    | 1.3         | −0.015em | 600    | Sub-section, card title on feature pages |
| `text-h4`      | 1.125rem                   | 1.4         | −0.01em  | 600    | Card and group titles                    |
| `text-lead`    | clamp(1.0625rem … 1.25rem) | 1.6         | −0.005em | 400    | Intro paragraph under a title            |
| `text-body`    | 1rem                       | 1.65        | 0        | 400    | Running text                             |
| `text-small`   | 0.875rem                   | 1.55        | 0        | 400    | UI text, descriptions, tables            |
| `text-caption` | 0.75rem                    | 1.45        | 0.005em  | 400    | Captions, footnotes, sources             |
| `text-code`    | 0.8125rem                  | 1.7         | 0        | 400    | Code blocks (with `font-mono`)           |
| `eyebrow`      | 0.75rem, mono, uppercase   | 1.3         | 0.08em   | 500    | Kicker above a title                     |

Tailwind's plain size utilities (`text-xs` … `text-5xl`) still work for UI details. Use the semantic classes
for content.

Text utilities and base styles:

- `tnum`: tabular, lining figures for numbers in tables, stats and prices.
- Headings get `text-wrap: balance` and paragraphs `text-wrap: pretty` from the base layer.
- `prose-jf`: long-form text (legal pages, release notes). It styles headings, paragraphs, lists, links,
  inline and block code, blockquotes, tables and `hr` at a 68ch measure. Its child selectors use `:where()`,
  so utilities on individual elements still win.

### 3.4 Space, layout and shape

- **Spacing:** Tailwind's 4 px scale (`p-1` = 4 px, `gap-6` = 24 px). `space` in `index.ts` documents the
  steps in use: 0.5, 1, 1.5, 2, 2.5, 3–10, 12, 14, 16, 20, 24, 28, 32, 40.
- **Section rhythm:** `section-y-sm`, `section-y-md` and `section-y-lg` add fluid vertical padding
  (`--jf-section-*`, 3–5 rem, 4–7 rem, 5–9 rem). `px-gutter` applies the fluid page gutter (`--jf-gutter`,
  1.25–2 rem).
- **Containers:** `max-w-content` (1200 px), `max-w-wide` (1360 px) and `max-w-prose` (68ch). Prefer the
  `Container` component.
- **Radii:** `rounded-xs` 4 px (badges, kbd), `rounded-sm` 6 px (small controls, menu items), `rounded-md`
  8 px (buttons, inputs), `rounded-lg` 12 px (cards, code blocks, dialogs), `rounded-xl` 16 px (large
  marketing panels only) and `rounded-full`.
- **Shadows:** `shadow-sm`, `shadow-md` and `shadow-lg` are used only for floating layers. `shadow-edge` adds
  a 1 px top highlight on dark surfaces and nothing in light.
- **Gradients:**
  - `gradient-hairline`: fading divider.
  - `gradient-accent-hairline`: accent rule.
  - `gradient-accent-glow`: soft radial glow behind a hero.
  - `gradient-surface`: vertical surface fade.
- **Layers:** `z-(--jf-z-sticky)` 40, `header` 50, `overlay` 60, `dialog` 70, `toast` 80, `tooltip` 90.
- **Breakpoints:** Tailwind defaults (`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536). `breakpoints` in
  `index.ts` lists 1440 as the design width for large screens.

### 3.5 Motion

- **Durations:** `--jf-duration-instant` 80 ms, `-fast` 150 ms, `-base` 220 ms, `-slow` 360 ms and `-slower`
  600 ms.
- **Easings:** `ease-standard`, `ease-emphasized` and `ease-exit` (Tailwind names for `--jf-ease-*`).
- **Transitions:** `transition-jf` transitions colours, borders, shadows, opacity and transforms with the base
  duration and standard easing.
- **Animations:** overlay enter and exit animations are Tailwind animations:
  - `animate-jf-fade-in` / `-out`
  - `animate-jf-dialog-in` / `-out`
  - `animate-jf-pop-in` / `-out`
  - `animate-jf-toast-in` / `-out` / `-swipe-out`
  - `animate-jf-shimmer` (skeletons)
  - `animate-jf-spin` (spinner)
- **Reduced motion:** under `prefers-reduced-motion: reduce` every duration token collapses to 0 ms.
  Components also use `motion-reduce:animate-none`, so nothing slides or spins.

## 4. Theming

**Theme.** `data-theme="dark|light"` on `<html>` selects the theme, and dark is the default.

- Use `setThemePreference('system' | 'light' | 'dark')` and `getThemePreference()` from
  `@jafari/shared-utils` to change or read the user's choice. They store it in a first-party cookie or
  localStorage and update `<html>`.
- `THEME_BOOT_SCRIPT` applies the stored choice before first paint.

**Nested themes.** `data-theme` works on any element, not only `<html>`. Every token, the accent and the text
colour re-resolve for that subtree. Example: a light `WindowFrame` preview on a dark page.

**Theme variants.** For the rare theme-specific tweak use the `light:` and `dark:` variants, for example
`light:bg-surface`. These follow the nearest `data-theme`, not the OS setting.

**Accent.** `data-accent` on `<html>` or any element selects the accent for that subtree. A nested
`data-theme` element inside a `data-accent` subtree gets the accent values for its own theme. Set
`data-accent` on the same element to override.

**Rules:**

- Use `accent` only for one primary action per view, focus, selection and small highlights. Large areas stay
  neutral.
- Accent-coloured text on a page uses `text-accent-text`, never `text-accent`. In light themes the fill
  colour is not always 4.5:1 as text.
- Text on accent tints uses `text-accent-soft-text`. Status text uses `text-<status>-text`.
- Do not pair two product accents in one component. Use the fixed product colours only to identify products
  in cross-product UI.

See [theming.md](documentation/design-system/theming.md) for the cascade details.

## 5. Components

All components:

- are typed function components that accept `className` (merged with `cn`) and pass the remaining native
  props through;
- take `ref` as a prop (React 19);
- render deterministic markup that is safe for SSR;
- read colours only from tokens.

Interactive overlays build on Radix. In the tables, **bold** props are required.

### Actions

#### Button

Primary, secondary, ghost and link actions.

| Prop      | Type                                            | Default     | Notes                                                              |
| --------- | ----------------------------------------------- | ----------- | ------------------------------------------------------------------ |
| `variant` | `'primary' \| 'secondary' \| 'ghost' \| 'link'` | `'primary'` | One primary per view.                                              |
| `size`    | `'sm' \| 'md' \| 'lg'`                          | `'md'`      | 32 / 40 / 48 px.                                                   |
| `loading` | `boolean`                                       | `false`     | Shows a spinner, sets `aria-busy`, blocks clicks; the label stays. |
| `asChild` | `boolean`                                       | `false`     | Render the child element (for example `<a>`) with button styles.   |

`buttonClasses(variant?, size?, className?)` returns the same classes for elements that cannot use the
component.

```tsx
<Button loading={saving} onClick={save}>Save</Button>
<Button asChild variant="secondary"><a href="https://github.com/startupjafari/jafari-storage">Build from source</a></Button>
<a className={buttonClasses('primary', 'lg')} href="/docs">Docs</a>
```

**Accessibility:**

- Native `<button type="button">` by default.
- With `asChild` and `loading`, the link gets `aria-disabled`.
- Icons inside are decorative.

#### IconButton

Square icon-only button.

| Prop                 | Type                                  | Default   | Notes                                                 |
| -------------------- | ------------------------------------- | --------- | ----------------------------------------------------- |
| **`aria-label`**     | `string`                              | —         | Required by the type: the accessible name.            |
| `variant`            | `'ghost' \| 'secondary' \| 'primary'` | `'ghost'` |                                                       |
| `size`               | `'sm' \| 'md' \| 'lg'`                | `'md'`    | 32 / 40 / 48 px; the hit area never goes below 32 px. |
| `loading`, `asChild` | `boolean`                             | `false`   | As on `Button`.                                       |

`iconButtonClasses(variant?, size?, className?)` is also exported.

```tsx
<Tooltip content="Settings">
  <IconButton aria-label="Settings">
    <Settings />
  </IconButton>
</Tooltip>
```

#### TextLink

Inline or standalone link with optional external and arrow treatment.

| Prop          | Type                                | Default                  | Notes                                                      |
| ------------- | ----------------------------------- | ------------------------ | ---------------------------------------------------------- |
| **`href`**    | `string`                            | —                        |                                                            |
| `external`    | `boolean`                           | `false`                  | New tab, `rel="noopener noreferrer"`, ↗ icon, hidden text. |
| `arrow`       | `boolean`                           | `false`                  | Trailing → that nudges on hover.                           |
| `variant`     | `'accent' \| 'subtle' \| 'inherit'` | `'accent'`               |                                                            |
| `underline`   | `'hover' \| 'always'`               | `'hover'`                | Use `always` inside paragraphs.                            |
| `newTabLabel` | `string`                            | `'(opens in a new tab)'` | Screen-reader text for external links.                     |

```tsx
<TextLink href="https://github.com/startupjafari/charts" external>
  GitHub
</TextLink>
```

#### CopyButton

Copies text with visual and screen-reader feedback.

| Prop                                   | Type                     | Default    | Notes                                     |
| -------------------------------------- | ------------------------ | ---------- | ----------------------------------------- |
| **`value`**                            | `string \| () => string` | —          | Evaluated on click.                       |
| `label` / `copiedLabel` / `errorLabel` | `string`                 | `'Copy'` … | Accessible name before and after copying. |
| `showLabel`                            | `boolean`                | `false`    | Show the label next to the icon.          |
| `size`                                 | `'sm' \| 'md'`           | `'sm'`     |                                           |
| `feedbackDuration`                     | `number`                 | `2000`     | Milliseconds the copied state stays.      |
| `onCopied` / `onCopyError`             | callbacks                | —          |                                           |

The Clipboard API is used when available, with a `document.execCommand('copy')` fallback. A polite live
region announces "Copied to clipboard" or the failure.

```tsx
<CopyButton value="pnpm add @startupjafari/charts" />
```

#### SegmentedControl

A small set of mutually exclusive options (view mode, period, theme), built on native radio inputs.

| Prop                                       | Type                   | Default | Notes                                                |
| ------------------------------------------ | ---------------------- | ------- | ---------------------------------------------------- |
| **`options`**                              | `SegmentedOption<T>[]` | —       | `{ value, label, icon?, disabled?, 'aria-label'? }`. |
| `value` / `defaultValue` / `onValueChange` | `T`                    | —       | Controlled or uncontrolled.                          |
| `aria-label` / `aria-labelledby`           | `string`               | —       | Names the radiogroup.                                |
| `size`                                     | `'sm' \| 'md'`         | `'md'`  |                                                      |
| `fullWidth`, `disabled`, `name`            |                        |         |                                                      |

**Accessibility:**

- It is a `radiogroup`. Arrow keys move the selection and Tab enters the group once.
- Icon-only options need `'aria-label'`.
- To switch panels, use `Tabs`.

### Forms

#### Field

Label, hint and error wiring for one control.

| Prop           | Type                  | Default   | Notes                                                               |
| -------------- | --------------------- | --------- | ------------------------------------------------------------------- |
| **`label`**    | `ReactNode`           | —         | A real `<label for>`.                                               |
| `hint`         | `ReactNode`           | —         | Linked with `aria-describedby`.                                     |
| `error`        | `ReactNode`           | —         | Shown with an icon, linked, and sets `aria-invalid` on the control. |
| `required`     | `boolean`             | `false`   | Visual `*` (aria-hidden) plus native `required`.                    |
| `showOptional` | `boolean`             | `false`   | Shows "Optional" for optional fields.                               |
| `disabled`     | `boolean`             | `false`   | Passed to the control.                                              |
| `labelHidden`  | `boolean`             | `false`   | Keeps the label for screen readers only.                            |
| `layout`       | `'stack' \| 'inline'` | `'stack'` | `inline` puts the control on the right (switches).                  |
| `id`           | `string`              | `useId()` | Id of the control.                                                  |

`useFieldContext()` and `useFieldControlProps(props, invalid)` let custom controls join a `Field`.

#### Input, Textarea, Select

Text-like controls with one shared look (`controlClasses(size, className)`).

| Component  | Extra props                                                 | Notes                                              |
| ---------- | ----------------------------------------------------------- | -------------------------------------------------- |
| `Input`    | `size?: 'sm' \| 'md' \| 'lg'` (32 / 40 / 48 px), `invalid?` | Native `<input>`; default `type="text"`.           |
| `Textarea` | `invalid?`, `resizable?` (default `true`, vertical only)    | Native `<textarea>`.                               |
| `Select`   | `size?`, `invalid?`, `containerClassName?`                  | Native `<select>` with a chevron; no custom popup. |

```tsx
<Field label="Endpoint" hint="Including the port." error={error}>
  <Input placeholder="http://localhost:9000" />
</Field>
```

#### Checkbox

Native checkbox with label, description and indeterminate state.

| Prop            | Type        | Notes                                                 |
| --------------- | ----------- | ----------------------------------------------------- |
| `label`         | `ReactNode` | Clickable label.                                      |
| `description`   | `ReactNode` | Linked with `aria-describedby`, not part of the name. |
| `indeterminate` | `boolean`   | Sets the DOM property; announced as "mixed".          |
| `invalid`       | `boolean`   | Danger border and `aria-invalid`.                     |

#### Switch

On/off toggle (Radix Switch) for settings that apply immediately.

| Prop                                             | Type           | Default |
| ------------------------------------------------ | -------------- | ------- |
| `checked` / `defaultChecked` / `onCheckedChange` | `boolean`      | —       |
| `size`                                           | `'sm' \| 'md'` | `'md'`  |

```tsx
<Field label="Encryption at rest" hint="Applies to new objects." layout="inline">
  <Switch checked={on} onCheckedChange={setOn} />
</Field>
```

**Accessibility:**

- `role="switch"` with `aria-checked`; Space and Enter toggle it.
- Name it with a `Field`, `aria-label` or `aria-labelledby`.

### Display

#### Badge and StatusBadge

`Badge` is a short label for status, category or version.

| Prop      | Type                                                                                 | Default     |
| --------- | ------------------------------------------------------------------------------------ | ----------- |
| `variant` | `'neutral' \| 'accent' \| 'success' \| 'warning' \| 'danger' \| 'info' \| 'outline'` | `'neutral'` |
| `size`    | `'sm' \| 'md'` (20 / 24 px)                                                          | `'md'`      |
| `dot`     | `boolean`, a leading status dot                                                      | `false`     |
| `mono`    | `boolean`, Geist Mono (versions, hashes)                                             | `false`     |

`badgeClasses(variant?, size?, className?)` is also exported.

`StatusBadge` states a product's release stage from the registry in `@jafari/shared-utils`.

| Prop        | Type                                              | Default                     |
| ----------- | ------------------------------------------------- | --------------------------- |
| **`stage`** | `'released' \| 'pre-release' \| 'in-development'` | —                           |
| `label`     | `string`                                          | Stage name                  |
| `version`   | `string`                                          | Appended after a middle dot |

```tsx
<StatusBadge stage={PRODUCTS.nano.status.stage} label={PRODUCTS.nano.status.label} />
```

Colour is never the only signal, because the label always states the status.

#### Card

Surface for grouped content, built from `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`
and `CardFooter`.

| Prop          | Type                                               | Default     | Notes                                       |
| ------------- | -------------------------------------------------- | ----------- | ------------------------------------------- |
| `variant`     | `'default' \| 'subtle' \| 'elevated' \| 'outline'` | `'default'` |                                             |
| `padding`     | `'none' \| 'sm' \| 'md' \| 'lg'`                   | `'md'`      |                                             |
| `interactive` | `boolean`                                          | `false`     | Hover and focus styles; use with `asChild`. |
| `asChild`     | `boolean`                                          | `false`     | Render as the child (for example `<a>`).    |

`CardTitle` takes `as?: 'h2' | 'h3' | 'h4' | 'p'` (default `h3`). `cardClasses(...)` is also exported.

```tsx
<Card interactive asChild>
  <a href="https://charts.jafari.tech">…</a>
</Card>
```

#### FeatureCard

Icon, title, short text and an optional link. With `href` the whole card is clickable through a stretched
link, and it stays one tab stop.

| Prop                              | Type                          | Default                    |
| --------------------------------- | ----------------------------- | -------------------------- |
| **`title`**                       | `ReactNode`                   | —                          |
| `icon`                            | `ReactNode` (decorative)      | —                          |
| `description` / children          | `ReactNode`                   | —                          |
| `href` / `linkLabel` / `external` | `string`, `string`, `boolean` | —, `'Learn more'`, `false` |
| `headingLevel`                    | `'h2' \| 'h3' \| 'h4'`        | `'h3'`                     |

#### Stat

A number with its context, rendered as a `<dl>` (screen readers hear "label: value").

| Prop                      | Type           | Notes                                                         |
| ------------------------- | -------------- | ------------------------------------------------------------- |
| **`value`** / **`label`** | `ReactNode`    | The value is shown first visually and uses `tnum`.            |
| `unit`                    | `ReactNode`    | Smaller unit after the value.                                 |
| `caveat` / `source`       | `ReactNode`    | Required in practice for any benchmark or third-party number. |
| `size`                    | `'md' \| 'lg'` |                                                               |

#### Callout, Notice and DemoLabel

Inline notices with `role="note"`, which are not announced as alerts. Use `toast` for live feedback.
`Notice` is an alias of `Callout`.

| Prop      | Type                                                               | Default      |
| --------- | ------------------------------------------------------------------ | ------------ |
| `variant` | `'note' \| 'info' \| 'success' \| 'warning' \| 'danger' \| 'demo'` | `'note'`     |
| `title`   | `ReactNode`                                                        | —            |
| `icon`    | `ReactNode \| false` (replace or hide the icon)                    | variant icon |
| `compact` | `boolean`, a single-line pill                                      | `false`      |

`DemoLabel` is the standard label for interface previews and sample data. Its default text is "Interface
preview · sample data", in the current accent.

#### Table

Semantic table in a horizontally scrolling wrapper. It is built from `Table`, `TableHeader`, `TableBody`,
`TableFooter`, `TableRow`, `TableHead`, `TableCell` and `TableCaption`.

| Prop                                      | Type      | Notes                                                                 |
| ----------------------------------------- | --------- | --------------------------------------------------------------------- |
| `Table.label`                             | `string`  | Makes the wrapper a focusable, named `region` for keyboard scrolling. |
| `Table.bordered`                          | `boolean` | Default `true`: rounded hairline frame.                               |
| `Table.containerClassName`                | `string`  | Classes for the scroll wrapper.                                       |
| `TableHead.numeric` / `TableCell.numeric` | `boolean` | Right-aligned tabular figures.                                        |

`TableHead` renders `<th scope="col">`.

#### EmptyState, Skeleton, Spinner

| Component    | Props                                                                   | Notes                                                    |
| ------------ | ----------------------------------------------------------------------- | -------------------------------------------------------- |
| `EmptyState` | **`title`**, `icon?`, `description?`, `action?`, `headingLevel?` (`h3`) | Centered panel for "nothing here yet".                   |
| `Skeleton`   | `shape?: 'block' \| 'text' \| 'circle'` (`block`)                       | Decorative (aria-hidden). Mark the region `aria-busy`.   |
| `Spinner`    | `label?`, `size?` (px, 16)                                              | With `label` it is `role="status"`; without, decorative. |

#### Divider

Hairline separator.

| Prop          | Type                                    | Default        |
| ------------- | --------------------------------------- | -------------- |
| `orientation` | `'horizontal' \| 'vertical'`            | `'horizontal'` |
| `variant`     | `'solid' \| 'fade'`                     | `'solid'`      |
| `label`       | `ReactNode` (centred, for example "or") | —              |
| `decorative`  | `boolean`                               | `true`         |

Decorative dividers have `role="none"`. Pass `decorative={false}` for a semantic separator.

#### VisuallyHidden

Text for screen readers only. `focusable` reveals it on focus (skip links). `asChild` is supported.

### Code and previews

#### CodeBlock

Code with a filename/language header, copy button, horizontal scroll, optional line numbers and highlighted
lines. Highlighting is deterministic and dependency-free (see
[code-highlighting.md](documentation/design-system/code-highlighting.md)).

| Prop              | Type       | Default  | Notes                                                                                                                  |
| ----------------- | ---------- | -------- | ---------------------------------------------------------------------------------------------------------------------- |
| **`code`**        | `string`   | —        | One leading and trailing newline is trimmed (`trim`).                                                                  |
| `language`        | `string`   | —        | ts, tsx, js, jsx, json, bash/sh/zsh, shell/console, rust, python, http, toml and aliases; anything else is plain text. |
| `filename`        | `string`   | —        | Header label.                                                                                                          |
| `languageLabel`   | `string`   | language | Header badge; pass `""` to hide the header and float the copy button.                                                  |
| `showLineNumbers` | `boolean`  | `false`  | Numbers are aria-hidden, not selectable and not copied.                                                                |
| `highlightLines`  | `number[]` | —        | 1-based lines to emphasise.                                                                                            |
| `copyable`        | `boolean`  | `true`   |                                                                                                                        |
| `wrap`            | `boolean`  | `false`  | Wrap long lines instead of scrolling.                                                                                  |
| `preClassName`    | `string`   | —        |                                                                                                                        |

```tsx
<CodeBlock
  filename="Revenue.tsx"
  language="tsx"
  showLineNumbers
  highlightLines={[4, 5]}
  code={source}
/>
```

**Accessibility:**

- The `<pre>` is focusable (`tabIndex=0`), so keyboard users can scroll it.
- Every syntax colour meets 4.5:1 on `code-bg` in both themes.

#### InlineCode and Kbd

`InlineCode` is for identifiers and commands in running text. `Kbd` is a keyboard key. Write
`<Kbd>⌘</Kbd> <Kbd>K</Kbd>`.

#### WindowFrame

App-window frame for interface previews of Storage, Nano and Terminal. It renders a `<figure>` named by its
title.

| Prop                                | Type                             | Default     | Notes                                                 |
| ----------------------------------- | -------------------------------- | ----------- | ----------------------------------------------------- |
| **`title`**                         | `ReactNode`                      | —           | Title bar text; names the figure.                     |
| `label`                             | `ReactNode \| true`              | —           | Demo label in the title bar (`true` = standard text). |
| `theme`                             | `'inherit' \| 'dark' \| 'light'` | `'inherit'` | Forces a theme inside the frame.                      |
| `accent`                            | `AccentId`                       | —           | Forces a product accent.                              |
| `toolbar` / `statusBar` / `caption` | `ReactNode`                      | —           | Title bar actions, footer, visible `<figcaption>`.    |
| `controls`                          | `'dots' \| 'none'`               | `'dots'`    | Neutral window controls (decorative).                 |
| `bodyClassName`                     | `string`                         | —           |                                                       |

Controls inside a preview must be inert or clearly labelled. A preview must never fake an upload, a
connection or a live result.

### Layout

#### Container

Centres content with the fluid gutter. `size?: 'content' | 'wide' | 'prose' | 'full'` (default `content`).
`containerClasses(size, className)` is also exported.

#### Section

Page section with vertical rhythm and an optional header (eyebrow, title, description, actions). When it has
a `title`, the section is labelled by its heading.

| Prop                                            | Type                                                          | Default      |
| ----------------------------------------------- | ------------------------------------------------------------- | ------------ |
| `id`                                            | `string` (title gets `${id}-title`; otherwise a generated id) | —            |
| `eyebrow` / `title` / `description` / `actions` | `ReactNode`                                                   | —            |
| `as`                                            | `'h1' \| 'h2' \| 'h3'`                                        | `'h2'`       |
| `titleSize`                                     | `'display' \| 'h1' \| 'h2' \| 'h3'`                           | matches `as` |
| `align`                                         | `'start' \| 'center'`                                         | `'start'`    |
| `spacing`                                       | `'none' \| 'sm' \| 'md' \| 'lg'`                              | `'md'`       |
| `tone`                                          | `'default' \| 'subtle' \| 'glow'`                             | `'default'`  |
| `container`                                     | `'content' \| 'wide' \| 'prose' \| 'full' \| 'none'`          | `'content'`  |
| `headerClassName`                               | `string`                                                      | —            |

```tsx
<Section id="features" eyebrow="Features" title="Built for operators" spacing="md">
  <Grid cols={3}>…</Grid>
</Section>
```

Keep one `h1` per page by using `as="h1"` on the hero section.

#### Grid

Responsive grid that collapses 3 and 4 columns to 2, then 1.

- `cols?: 1 | 2 | 3 | 4` (default 3)
- `gap?: 'sm' | 'md' | 'lg'` (default `md`)
- `as?: ElementType`, for example `ul` for card lists

### Overlays and navigation

#### Tabs

`Tabs`, `TabsList`, `TabsTrigger` and `TabsContent` wrap Radix Tabs. `variant?: 'underline' | 'segmented'`
on `Tabs` (default `underline`) styles the whole set.

```tsx
<Tabs defaultValue="npm" variant="underline">
  <TabsList aria-label="Install with">
    <TabsTrigger value="npm">npm</TabsTrigger>
    <TabsTrigger value="pnpm">pnpm</TabsTrigger>
  </TabsList>
  <TabsContent value="npm">…</TabsContent>
  <TabsContent value="pnpm">…</TabsContent>
</Tabs>
```

**Accessibility:**

- tablist, tab and tabpanel roles.
- ←/→ move and activate, and Home/End jump.
- Name the list when there is no visible heading.

#### Dialog

Modal dialog built from `Dialog`, `DialogTrigger`, `DialogClose` and `DialogContent`. Title and description
are required props, so every dialog has an accessible name and description.

| Prop (`DialogContent`)     | Type                   | Default             | Notes                                              |
| -------------------------- | ---------------------- | ------------------- | -------------------------------------------------- |
| **`title`**                | `ReactNode`            | —                   | Heading and accessible name.                       |
| **`description`**          | `ReactNode`            | —                   | Accessible description.                            |
| `hideDescription`          | `boolean`              | `false`             | Keep the description for screen readers only.      |
| `size`                     | `'sm' \| 'md' \| 'lg'` | `'md'`              | Max width 384 / 512 / 672 px.                      |
| `footer`                   | `ReactNode`            | —                   | Action row; primary action last. Stacks on mobile. |
| `hideClose` / `closeLabel` | `boolean` / `string`   | `false` / `'Close'` | Corner close button.                               |

```tsx
<Dialog>
  <DialogTrigger asChild>
    <Button variant="secondary">Delete bucket</Button>
  </DialogTrigger>
  <DialogContent
    title="Delete bucket?"
    description="This removes the bucket and every object in it."
    footer={
      <>
        <DialogClose asChild>
          <Button variant="secondary">Cancel</Button>
        </DialogClose>
        <Button>Delete</Button>
      </>
    }
  />
</Dialog>
```

**Accessibility:**

- Focus moves into the dialog, is trapped, and returns to the trigger.
- Escape and the overlay close it.
- The page behind is inert and scroll-locked.

#### DropdownMenu

A menu of actions on a trigger (Radix). It is built from `DropdownMenu`, `DropdownMenuTrigger`,
`DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`,
`DropdownMenuRadioItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuShortcut`,
`DropdownMenuGroup`, `DropdownMenuSub`, `DropdownMenuSubTrigger` and `DropdownMenuSubContent`.

`DropdownMenuItem` takes these props:

- `icon?`: decorative.
- `shortcut?`: a visual hint only (aria-hidden).
- `destructive?`: danger colour.
- `inset?`: aligns the item with icon items.

Use `Select` for form values and links for navigation.

#### Tooltip

A short hint on hover and focus. Use it only for supplementary information.

```tsx
<TooltipProvider>
  {/* once, near the root; Tooltip adds one if missing */}
  <Tooltip content="Copy URL" side="top">
    <IconButton aria-label="Copy URL">
      <Copy />
    </IconButton>
  </Tooltip>
</TooltipProvider>
```

| Prop (`Tooltip`)                                          | Type                                                                      | Default              |
| --------------------------------------------------------- | ------------------------------------------------------------------------- | -------------------- |
| **`content`**                                             | `ReactNode`                                                               | —                    |
| **`children`**                                            | one focusable element                                                     | —                    |
| `side` / `align`                                          | `'top' \| 'right' \| 'bottom' \| 'left'` / `'start' \| 'center' \| 'end'` | `'top'` / `'center'` |
| `open` / `defaultOpen` / `onOpenChange` / `delayDuration` | Radix root props                                                          | —                    |

`TooltipRoot`, `TooltipTrigger` and `TooltipContent` are exported for custom compositions. The tooltip text
becomes the trigger's accessible description.

#### Toast

Transient feedback (Radix Toast). Mount `<Toaster />` once, then call `toast()` from event handlers.

```tsx
toast({ title: 'Settings saved', description: 'Theme set to dark.' });
toast.success('Copied to clipboard');
toast.error('Upload failed', { description: 'This is a preview: nothing was uploaded.' });
toast({
  title: 'Object deleted',
  action: { label: 'Undo', altText: 'Undo delete', onClick: undo },
});
```

- `toast(options | string)` returns the id.
- Options: **`title`**, `description`, `variant` (`default`, `success`, `info`, `warning`, `danger`),
  `duration`, `action: { label, altText, onClick }`, and `id`. Reusing an id replaces that toast.
- Shortcuts: `toast.success`, `toast.info`, `toast.warning`, `toast.error` and `toast.dismiss(id?)`.
  `dismissToast` and `useToast()` are also exported.
- `Toaster` props: `duration?` (default 5000), `label?` (region name), `className?`.
- At most three toasts show at once, bottom right (full width on mobile).

**Accessibility:**

- Toasts are announced politely. `danger` toasts are assertive.
- F8 focuses the notifications region.
- Hover and focus pause the timer, and a swipe or the × button dismisses a toast.
- Actions need `altText` that says how to do the action without the toast.

### Helpers

| Export                           | Purpose                                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------- |
| `cn(...inputs)`                  | `clsx` plus `tailwind-merge`, extended with the custom theme (`text-h1` is a size, not a colour). |
| `highlight(code, language)`      | Token list (`{ type, value }[]`) for a language; lossless.                                        |
| `highlightLines(code, language)` | The same tokens split into lines (always at least one line).                                      |
| `normalizeLanguage(name)`        | Maps a name or alias to a supported `Language`, otherwise `'text'`.                               |
| `copyToClipboard(text)`          | Promise-based copy with the `execCommand` fallback.                                               |

## 6. Composition rules

- **Spacing:** use 8 px steps between related items (`gap-2`, `gap-4`, `gap-6`) and section rhythm
  utilities between sections. Avoid one-off pixel values.
- **Emphasis:** emphasis comes from weight and colour steps (`fg` → `fg-secondary` → `fg-tertiary`), not
  from extra sizes.
- **Buttons:** at most one primary button per view. Secondary and ghost buttons handle the rest.
- **Floating layers:** dialogs, menus, tooltips and toasts use `surface-elevated`, a hairline border and
  `shadow-lg`. Cards on the page use `surface` and no shadow.
- **Previews:** interface previews always use `WindowFrame` with a label or caption. Sample data says so.
- **Icons:** sites use icons from `@jafari/icons`. Inside the design-system package, components import their
  few internal icons from `lucide-react` directly.

## 7. Accessibility baseline

**Contrast thresholds** (WCAG 2.2), enforced by `packages/design-tokens/src/tokens.test.ts`:

- **Text 4.5:1** for:
  - `text`, `text-secondary` and `text-tertiary` on `bg`, `bg-subtle`, `surface` and `surface-elevated`, in
    both themes;
  - status colours on `bg`;
  - status text on `bg` and on its tint;
  - `accent-fg` on `accent` and on `accent-hover`;
  - `accent-text` on every surface;
  - `accent-soft-text` on the accent tint;
  - every syntax colour on `code-bg`.
- **Non-text 3:1** for:
  - accent fills on `bg` (focus outlines, selected indicators, switch and checkbox fills);
  - `control-border` on `bg` and `surface`.

**Focus:** every interactive element shows a 2 px accent outline on `:focus-visible`. Text fields
use an accent border plus a 3 px `focus-ring` halo.

**Keyboard:** all components work with the keyboard alone (see the matrix in
[accessibility.md](documentation/design-system/accessibility.md)).

**Names:**

- `IconButton` requires `aria-label`, and `DialogContent` requires a title and description.
- A `Field` wires the label, hint and error.
- `TextLink external` announces the new tab.

**Motion:** all animation is off under `prefers-reduced-motion`.

**SSR:** components render the same markup on the server and the client. They do not read `window` or
`document` during render, and ids come from `useId`.

## 8. How to …

### Add a component

1. Create `packages/design-system/src/components/<name>.tsx`:
   - A function component with an exported `<Name>Props` interface that extends the native element's props.
   - Accept `className` and merge it with `cn` last.
   - Use only token-based classes (no hex values, no Tailwind palette names).
   - For interactive patterns with complex keyboard behaviour (menus, dialogs, popovers), build on the Radix
     primitive already in the package. Do not add a dependency without asking for it.
2. Export it from `components/index.ts` in the right group.
3. If it is interactive, add `<name>.test.tsx` next to it. Test roles and names, keyboard behaviour and
   states with Testing Library, and SSR output with `renderToString` when the markup is computed.
4. Document it in the docs app:
   - add a `<NameDocs />` section in `apps/design-system/src/pages/components/<group>.tsx`;
   - render it in `ComponentsPage.tsx`;
   - add the anchor to `apps/design-system/src/docs/nav.ts`;
   - show every state (default, hover, focus, disabled, loading, error), a props table and accessibility
     notes.
5. Add it to the catalogue in this file.
6. Check the result:
   - `pnpm typecheck`, `pnpm lint`, `pnpm exec vitest run packages/design-system`;
   - review the docs page in dark and light at 1440 px and 390 px.

### Add a product accent

1. In `packages/design-tokens/src/index.ts`:
   - add the id to `ACCENT_IDS` (this also extends `AccentId`);
   - add `accents.dark.<id>` and `accents.light.<id>` (`accent`, `accentHover`, `accentFg`, `accentText`);
   - add `accentOnSoft.dark.<id>` and `accentOnSoft.light.<id>`;
   - add `productAccent.<id>` if it is a product.
2. In `tokens.css`:
   - add `--jf-<id>`, `--jf-<id>-hover`, `--jf-<id>-fg`, `--jf-<id>-text` and `--jf-<id>-soft-text` to both
     theme blocks;
   - add an accent rule with both selectors:

     ```css
     [data-accent='<id>'],
     :where([data-accent='<id>'] [data-theme]) {
       --jf-accent: var(--jf-<id>);
       --jf-accent-hover: var(--jf-<id>-hover);
       --jf-accent-fg: var(--jf-<id>-fg);
       --jf-accent-text: var(--jf-<id>-text);
       --jf-accent-soft-text: var(--jf-<id>-soft-text);
     }
     ```

3. If cross-product UI needs the fixed colour, add `--color-<id>` and `--color-<id>-text` to the
   `@theme inline` block in `packages/design-system/src/styles.css`.
4. Run `pnpm exec vitest run packages/design-tokens`. The tests check the sync and every contrast pair for the
   new accent. If a ratio fails, adjust the colour rather than the threshold.
5. The docs app picks the accent up automatically: the header switcher and the Foundations accent table read
   `ACCENT_IDS`. Review both themes.

### Change a theme value

1. Change the value in `index.ts` and in the matching `tokens.css` block. Keep the existing token names,
   because other packages and sites depend on them. Adding new tokens is fine.
2. Run `pnpm exec vitest run packages/design-tokens`. Sync and contrast must stay green.
3. Review the Foundations page (colour lists with ratios, contrast matrix) and the Components page in both
   themes.
4. Note the change in `CHANGELOG.md` when it is visible to users.

## 9. Versioning

`@jafari/design-tokens` and `@jafari/design-system` are private, **source-only workspace packages** (version
0.1.0):

- They are not published and have no build step.
- Their `exports` point at TypeScript and CSS source.
- Every app compiles them with its own Vite and TypeScript setup, so a change is picked up by every site on
  the next build.

**Change rules:**

- Treat the token names, the component names and props, `cn`, `Button` and `buttonClasses` as a public API.
- Additive changes (a new token, a new optional prop, a new component) are safe.
- A rename or removal is a breaking change. Update every consumer in the same change, run `pnpm check`, and
  record it in `CHANGELOG.md`.
- If the packages are ever published, they would start at 1.0.0 and follow semver from there.

## 10. Verification

From the repository root:

```bash
pnpm typecheck
pnpm lint
pnpm exec vitest run packages/design-system packages/design-tokens
pnpm build:design   # the docs app; root `pnpm build` builds only the five sites
```
