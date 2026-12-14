# Accessibility reference

The design system targets **WCAG 2.2 AA** in both themes. This page covers four things:

- the contrast rules and how they are enforced;
- the keyboard and screen-reader behaviour of each component;
- what the automated tests check;
- the known gaps.

## Contrast

`packages/design-tokens/src/tokens.test.ts` computes WCAG contrast ratios from the token values and fails
the build below these thresholds:

| Threshold          | Pairs                                                                                                       |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| **4.5:1** (text)   | `text`, `text-secondary`, `text-tertiary` on `bg`, `bg-subtle`, `surface`, `surface-elevated` (both themes) |
|                    | Status colours on `bg`; `<status>-text` on `bg` and on its own tint                                         |
|                    | `accent-fg` on `accent` and on `accent-hover`, for every accent                                             |
|                    | `accent-text` on `bg`, `bg-subtle`, `surface`, `surface-elevated`, for every accent                         |
|                    | `accent-soft-text` (`accentOnSoft`) on the accent tint composited over `bg`                                 |
|                    | Every syntax colour on `code-bg`                                                                            |
| **3:1** (non-text) | Every accent fill on `bg` (focus outlines, selected indicators, checkbox and switch fills)                  |
|                    | `control-border` on `bg` and `surface`                                                                      |

Tints are `color-mix()` values, so the tests composite them first with `mixHex(colour, bg, softMix[theme])`.
The exact ratios are listed in [tokens.md](tokens.md). The Foundations page of the docs app also shows a
ratio badge next to every colour.

### Using colour correctly

- Accent-coloured text on a page uses `text-accent-text`. In light themes the fill colour (`accent`) can be
  just under 4.5:1 as text.
- Text on a tinted background uses the matching `*-soft-text` or `<status>-text` token.
- Colour is never the only signal:
  - status badges carry a label;
  - errors carry an icon and text;
  - links inside paragraphs are underlined (`TextLink underline="always"`, and `prose-jf` does this by
    default).
- Disabled controls are exempt from contrast rules. They use 50 % opacity and `cursor-not-allowed`.

## Focus

- Every interactive element has a visible `:focus-visible` style: a 2 px outline in `accent` with a 2 px
  offset.
- Text fields switch to an accent border plus a 3 px `focus-ring` halo.
- Overlays (dialog, menu) move focus into themselves and return it to the trigger on close.
- Scrollable regions (`CodeBlock`'s `<pre>`, `Table` with `label`) are focusable, so keyboard users can
  scroll them.
- Sticky headers must not cover anchor targets. Headings inside `prose-jf` get `scroll-margin-top`
  automatically. Give other anchored elements a `scroll-mt-*` utility.

## Keyboard and screen readers

| Component                       | Keyboard                                                                                   | Semantics                                                                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `Button`                        | Enter and Space activate. Disabled and loading buttons are skipped or inert.               | Native `<button type="button">`; `aria-busy` while loading. `asChild` + `loading` → `aria-disabled`.                      |
| `IconButton`                    | As `Button`.                                                                               | `aria-label` is required by the type.                                                                                     |
| `TextLink`                      | Enter follows the link.                                                                    | External: `target="_blank"`, `rel="noopener noreferrer"`, visually hidden "(opens in a new tab)"; arrows are aria-hidden. |
| `CopyButton`                    | Enter and Space copy.                                                                      | Name changes to "Copied"; a sibling `role="status"` live region announces success or failure.                             |
| `SegmentedControl`              | Tab enters the group; ←/→/↑/↓ move the selection.                                          | `role="radiogroup"` with native radios; icon-only options need `aria-label`.                                              |
| `Field`                         | Clicking the label focuses the control.                                                    | `<label for>`; hint and error in `aria-describedby`; `aria-invalid` on error; `required` passed through.                  |
| `Input` / `Textarea` / `Select` | Native behaviour.                                                                          | Native elements; `Select` keeps the native popup, so it works with any input method.                                      |
| `Checkbox`                      | Space toggles.                                                                             | Native checkbox; description linked with `aria-describedby`; indeterminate is announced as "mixed".                       |
| `Switch`                        | Space and Enter toggle.                                                                    | `role="switch"`, `aria-checked`; named by a `Field`, `aria-label` or `aria-labelledby`.                                   |
| `Tabs`                          | ←/→ move and activate; Home/End jump; disabled tabs are skipped; Tab moves into the panel. | `tablist` / `tab` / `tabpanel` with `aria-controls` and `aria-selected`.                                                  |
| `Dialog`                        | Escape closes; Tab is trapped; focus returns to the trigger.                               | `role="dialog"`, `aria-modal`, named by the title, described by the description; the page behind is inert.                |
| `DropdownMenu`                  | Enter, Space or ↓ opens; arrows move; typeahead; Escape closes and refocuses the trigger.  | `menu`, `menuitem`, `menuitemcheckbox`, `menuitemradio`; shortcuts are aria-hidden hints.                                 |
| `Tooltip`                       | Opens on focus, Escape closes.                                                             | `role="tooltip"`; the text becomes the trigger's accessible description.                                                  |
| `Toast`                         | F8 focuses the region; Tab reaches actions and the close button; Escape dismisses.         | Polite announcements; `danger` toasts are assertive (`type="foreground"`); actions need `altText`.                        |
| `Table`                         | The wrapper is focusable when `label` is set (scroll with arrows).                         | Native table; `<th scope="col">`; `region` named by `label`.                                                              |
| `CodeBlock`                     | `<pre>` is focusable for scrolling; the copy button is a normal button.                    | Line numbers are aria-hidden and excluded from copying.                                                                   |
| `WindowFrame`                   | —                                                                                          | `<figure>` named by its title; `caption` is a `<figcaption>`; window dots are decorative.                                 |
| `Stat`                          | —                                                                                          | `<dl>`: "label: value"; the visual order is reversed with CSS only.                                                       |
| `Callout`                       | —                                                                                          | `role="note"`, icons are decorative.                                                                                      |
| `Spinner`                       | —                                                                                          | With `label` it is `role="status"`; otherwise aria-hidden.                                                                |
| `Skeleton`                      | —                                                                                          | aria-hidden; mark the loading region with `aria-busy`.                                                                    |
| `Divider`                       | —                                                                                          | `role="none"` by default; `decorative={false}` gives `role="separator"` with orientation.                                 |
| `Section`                       | —                                                                                          | A `<section>` labelled by its title; use `as="h1"` once per page.                                                         |

## Motion

- Every duration token is 0 ms under `prefers-reduced-motion: reduce`.
- Components also use `motion-reduce:animate-none`, so spinners, shimmer and overlay transitions stop
  completely.
- Nothing auto-plays or loops except loading indicators.

## Automated checks

| File                                                   | Checks                                                                                                    |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `packages/design-tokens/src/tokens.test.ts` (71 tests) | TS ↔ CSS sync for every token group, plus all contrast pairs above.                                       |
| `button.test.tsx`, `icon-button.test.tsx`              | Native semantics, keyboard activation, disabled and loading behaviour, `asChild` naming.                  |
| `text-link.test.tsx`                                   | Internal and external links, new-tab text, `rel`.                                                         |
| `copy-button.test.tsx`                                 | Visual and live-region feedback, function values, the fallback path, failure.                             |
| `segmented-control.test.tsx`                           | Named radiogroup, click and arrow keys.                                                                   |
| `field.test.tsx`                                       | Label, hint and error wiring for Input, Textarea, Select and Checkbox; invalid and disabled.              |
| `switch.test.tsx`                                      | Switch role, click and Space, controlled state, naming through `Field`.                                   |
| `tabs.test.tsx`                                        | Roles, click, arrow keys, disabled tabs, variants.                                                        |
| `dialog.test.tsx`                                      | Name and description, focus trap and return, close button, hidden description.                            |
| `dropdown-menu.test.tsx`                               | Keyboard open, roles, actions and focus return, disabled items, checkbox items.                           |
| `toast.test.tsx`                                       | Region, variants and assertiveness, dismiss, actions, id replacement, the three-toast limit.              |
| `code-block.test.tsx`                                  | Highlighter is lossless and deterministic per language, SSR markup is stable, copy excludes line numbers. |

Run them with `pnpm exec vitest run packages/design-system packages/design-tokens`. Manual checks go
through a consumer page (the website: `./deploy.sh up`): keyboard-only navigation, both themes, 390 px and
1440 px widths, and 200 % zoom.

## Known gaps

- **Text-field outlines.** The resting border of text fields is the `border-strong` hairline, which is below
  3:1. Fields are identified by their visible label and filled background, and the hover and focus borders
  meet 3:1. If an audit requires 3:1 resting borders, switch `controlClasses` to `border-control-border`.
  That is a visual change for every form.
- **No `Radio` component.** Use `SegmentedControl` for short option sets, or native radios inside a
  `fieldset` with `legend`.
- **Select uses the native popup.** This is deliberate for accessibility. A custom listbox would need a
  combobox implementation.
