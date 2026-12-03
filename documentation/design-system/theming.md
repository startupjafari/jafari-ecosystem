# Theming: theme, accent and nesting

This page explains how a colour reaches an element. It covers the two theme attributes, the accent cascade,
nested themes, the boot script and server rendering. For the short version see
[DESIGN_SYSTEM.md § Theming](../../DESIGN_SYSTEM.md#4-theming).

## The two attributes

| Attribute     | Values                                           | Where                   | Default                    |
| ------------- | ------------------------------------------------ | ----------------------- | -------------------------- |
| `data-theme`  | `dark`, `light`                                  | `<html>` or any element | `dark` (the `:root` block) |
| `data-accent` | `brand`, `charts`, `storage`, `nano`, `terminal` | `<html>` or any element | `brand` (the `:root` rule) |

The two attributes work in different ways:

- Each theme block declares raw values: `--jf-bg`, `--jf-text`, the five accents' `--jf-<id>*` values, and
  status, syntax and component colours.
- Each accent rule only points the generic accent variables at one product, for example `--jf-accent:
var(--jf-storage)`.
- Derived values (`--jf-accent-soft`, the status tints, `--jf-code-bg`, the gradients) are computed from
  both.

```text
data-theme="light"          data-accent="storage"
  --jf-storage: #0B7A5A  ─┐   --jf-accent: var(--jf-storage) ─┐
  --jf-soft-mix: 10%      │                                    │
                          └──────────────► --jf-accent = #0B7A5A
                                           --jf-accent-soft = color-mix(#0B7A5A 10%, transparent)
```

## Why nested themes need extra selectors

A custom property that references another one, such as `--jf-accent: var(--jf-storage)`, is resolved on the
element that declares it. Descendants inherit the resolved value, not the `var()` reference.

Without extra rules, a `<div data-theme="light">` inside `<html data-theme="dark" data-accent="storage">`
would inherit `--jf-accent` already resolved to the dark storage green. Its own light `--jf-storage` would be
ignored.

`tokens.css` therefore re-declares the derived variables wherever the theme or accent can change:

```css
[data-accent='storage'],
:where([data-accent='storage'] [data-theme]) {
  --jf-accent: var(--jf-storage);
  /* … */
}

:root,
[data-theme],
[data-accent] {
  --jf-accent-soft: color-mix(in srgb, var(--jf-accent) var(--jf-soft-mix), transparent);
  /* status tints, code background, gradients */
}
```

- `:where()` keeps the descendant selector at zero specificity, so an explicit `data-accent` on the same
  element still wins.
- The base layer sets `color: var(--jf-text)` on every `[data-theme]` element. A forced-theme subtree
  therefore also gets the right text colour.

`WindowFrame theme="light" accent="terminal"` uses exactly this. Hand-written previews can do the same:

```html
<div data-theme="light" data-accent="nano" class="bg-bg text-fg">…</div>
```

**Limitation:** a forced-theme element with no `data-accent` of its own takes the accent of the nearest
`data-accent` ancestor. When several `data-accent` ancestors are nested, the `:where()` rules have equal
specificity and the rule that comes last in the file wins, not the nearest ancestor. Set `data-accent`
explicitly on forced-theme elements in that case.

## Theme variants in Tailwind

`styles.css` defines two custom variants:

```css
@custom-variant light (&:where([data-theme='light'], [data-theme='light'] *));
@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));
```

`light:bg-surface` therefore follows the nearest theme attribute, not `prefers-color-scheme`. Prefer tokens
over variants: a variant is for a real difference in treatment, for example inputs that sit on `surface` in
light and on `bg-subtle` in dark.

## Choosing and persisting the theme

`@jafari/shared-utils` owns the preference logic.

| API                              | Behaviour                                                                                                            |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `getThemePreference()`           | Returns `'system'`, `'light'` or `'dark'`. The shared cookie wins over localStorage. On the server it is `'system'`. |
| `setThemePreference(preference)` | See the list below. Returns the resolved theme.                                                                      |
| `resolveTheme(preference)`       | Resolves `'system'` with `prefers-color-scheme`. On the server it is `'dark'`.                                       |
| `THEME_BOOT_SCRIPT`              | Tiny inline script for `<head>`. It applies cookie, then localStorage, then the OS setting before first paint.       |

`setThemePreference(preference)` does three things:

- It stores the choice in localStorage (`jafari-theme`).
- It writes a first-party cookie with the same name. The cookie is scoped to `.jafari.tech` on the real
  domains, holds only `light` or `dark`, and expires after one year.
- It sets `data-theme` on `<html>`. `'system'` clears the stored choice.

Each site injects the boot script with a small Vite plugin (`transformIndexHtml`, `head-prepend`). Without a
`data-theme` attribute, `:root` falls back to the dark values. The script sets the attribute before first
paint.

## Server rendering

Theme and accent live entirely in CSS, so components never need to know the theme to render. The markup is
identical on the server and the client, and nothing reads `window` or `document` during render.

Components that need browser APIs do so only in event handlers or effects:

- `CopyButton` uses the clipboard.
- `Checkbox` sets the indeterminate property.
- `toast` uses a store subscribed with `useSyncExternalStore` and an empty server snapshot.

## The docs app

`apps/design-system` puts the theme control (a `SegmentedControl` using `getThemePreference` and
`setThemePreference`) and an accent `Select` in its header. The accent is stored in localStorage
(`jafari-ds-accent`) and written to `document.documentElement.dataset.accent`. The Foundations page renders
both themes side by side with forced `data-theme` panels.
