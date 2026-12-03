# JAFARI Brand Book

Status: v1.0 · Owner: Brand · Last updated 2026-12-03

This book defines how JAFARI looks, sounds and behaves on screen. It applies to jafari.tech, the four
product sites, the design system and anything else that carries the JAFARI name. The rules are concrete
on purpose: if two people follow this book, they should make the same decision.

Source of truth for every mark: [`packages/icons/src/geometry.ts`](packages/icons/src/geometry.ts).
Colours and type: [`packages/design-tokens`](packages/design-tokens/src/index.ts). Product facts:
[`documentation/products/*.md`](documentation/products). Supporting files:
[`documentation/brand/`](documentation/brand).

---

## Contents

1. [Brand idea](#1-brand-idea)
2. [Voice and tone](#2-voice-and-tone)
3. [Logo](#3-logo)
4. [Monogram and product marks](#4-monogram-and-product-marks)
5. [Colour](#5-colour)
6. [Typography](#6-typography)
7. [Layout and grid](#7-layout-and-grid)
8. [Iconography](#8-iconography)
9. [Imagery and illustration](#9-imagery-and-illustration)
10. [Motion](#10-motion)
11. [Product sites](#11-product-sites)
12. [Naming](#12-naming)
13. [Assets and code](#13-assets-and-code)
14. [Checklist](#14-checklist)

---

## 1. Brand idea

**Positioning:** _Engineering what's next._
**Philosophy:** JAFARI builds technology that makes complex things simple.

**The visual idea: a path and a module.** Every JAFARI mark is drawn from two parts: one continuous
path (a process, a flow, a route) and one square module (the unit of work: an object, a data point, a
compute core, a cursor). Complex systems are made of simple, exact units; the identity shows exactly
that and nothing more.

| Value                              | What it means on screen                                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Performance first**              | Small static pages, no decorative scripts, no video backgrounds, no animation library. If an effect costs frames, it goes.     |
| **Designed with purpose**          | Every element answers a question the reader has. No ornaments, no filler sections, no stock imagery.                           |
| **Built for the future**           | One token system, one geometry source, one registry. Nothing is hard-coded twice.                                              |
| **Simplicity without limitations** | Plain words and calm layouts that still carry real technical depth: real APIs, real commands, real numbers with their caveats. |
| **Reliability by design**          | We say what works, what does not, and what is not tested yet. Honesty is part of the product.                                  |

Visual direction: **modern engineering minimalism**. Dark first, precise, quiet. The quality bar is the
best developer-tool brands; the language is our own: the grid, the path and the module.

---

## 2. Voice and tone

JAFARI sounds like a senior engineer explaining their own work: precise, calm, specific, and candid
about limits. We write for people who will check our claims.

### Rules

1. **Specific over impressive.** Name the thing, the number and its source.
2. **Short sentences, active voice, plain verbs.** "Storage encrypts each block with AES-256-GCM."
3. **One idea per sentence.** If a sentence needs a semicolon, it is probably two sentences.
4. **No hype words:** revolutionary, game-changing, blazing, magic, seamless, next-gen, AI-powered,
   world-class, best-in-class, unleash, supercharge.
5. **No invented proof:** no customers, testimonials, logos, certifications, benchmarks or contact
   addresses that do not exist.
6. **Sentence case** for headings, buttons and navigation. JAFARI is the only word in capitals.
7. **Numbers carry their caveat** (machine, date, conditions), in the same view as the number.
8. **Positioning lines** are used verbatim; never paraphrase them into a new tagline.

### Do and don't

| Do                                                                                   | Don't                                                 |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| "A self-hosted, S3-compatible object storage engine written in Rust."                | "The next-generation cloud storage revolution."       |
| "Ceph s3-tests: 288 passed, 183 failed (2026-11-28)."                                | "Fully S3 compatible."                                |
| "Answers formal tasks such as arithmetic and dates exactly, without a model."        | "AI that thinks like you."                            |
| "Agentless server metrics in the status bar."                                        | "Full server monitoring."                             |
| "Pre-release · v0.1.0. Builds are unsigned; Windows and macOS are built in CI only." | "Download now for Windows, macOS and Linux."          |
| "Source-available, licence to be decided."                                           | "Open source." (for Nano or Terminal)                 |
| "View on GitHub" / "Build from source"                                               | "Get started in seconds" for software with no release |

### Writing honestly about unreleased products

- Always show the stage from the registry (`PRODUCTS[id].status`): _Released_, _Pre-release_ or _In
  development_, with the version. Never round a stage up.
- Unreleased products get **"View on GitHub"** or **"Build from source"**, never "Download", "Install"
  or "Try it now".
- Say what is verified and what is not, in the same paragraph as the claim:
  "Linux x86_64 is the verified path. GPU offload is implemented but untested on hardware."
- Name the hypothesis honestly when it is not confirmed: "The goal is 3× fewer CPU-seconds per correct
  answer. The current measured result is 1.26× (Standard) and 1.36× (Fast)."
- Interface previews of native or server software carry a visible **Interface preview** or **Demo
  data** label and never pretend to upload, connect or compute.
- Future work is described as _planned_, with no dates we cannot keep. Planned platform services
  (Account, Docs, Status) are never linked.

---

## 3. Logo

The primary logo is the **monogram + JAFARI wordmark** lockup. It is one drawing: the wordmark is
custom letterforms drawn as paths, not a typeface, so it renders identically everywhere.

![Logo construction](documentation/brand/construction.svg)

### Construction

- **Monogram height H = 20 units** (the artwork of the 24-unit grid). In code, `<JafariLogo height={h}>`
  draws a monogram exactly `h` px tall.
- **Wordmark cap height = 11.5 units (0.575 H)**, vertically centred on the monogram.
- **Gap between monogram and wordmark = 6.5 units.**
- **Wordmark:** cap height 100, stem 17, horizontal bars 15.5 (optically thinner), tracking 30 with
  optical kerning (JA −10, FA −14, AF −2, AR −2, RI +2). Bowls and hooks are circular; round forms
  overshoot the baseline by 1.5. The A has a flat apex; diagonals keep the stem width.
- The monogram is one step heavier (stroke 4) than the product marks (stroke 3.5) because it carries
  no colour of its own.

### Clear space and minimum size

![Clear space and minimum size](documentation/brand/clear-space.svg)

- **Clear space:** 2 modules on every side, where 1 module = 1/5 of the monogram height. At the
  standard header size (22 px) that is about 9 px. Nothing (text, edges, other logos) enters it.
- **Minimum sizes on screen:** logo lockup 16 px tall · monogram 16 px · product mark 16 px · wordmark
  alone cap height 8 px. **Print:** lockup 6 mm tall, monogram 5 mm.
- Standard sizes: header, footer and mobile navigation 22 px; social images 36 px.

### Colour of the logo

The parent brand is **monochrome**: `--jf-text` on the page background (`#F4F7FC` on dark, `#0B1220` on
light), or pure white on dark imagery. Products carry colour; the parent does not. The only exception is
the internal design-system site, whose favicon uses the brand accent to tell it apart from jafari.tech.

### Misuse

Do not:

1. Recolour the logo in a product accent, a gradient, or several colours.
2. Stretch, skew, rotate, outline, or add shadows, glows or bevels.
3. Re-type the wordmark in Geist or any other font, or change its letter-spacing.
4. Rearrange the parts (wordmark first, stacked versions, monogram inside the wordmark).
5. Join the module to the bar, enlarge it, or replace it with another shape (a dot, a star, a logo).
6. Place the logo on busy imagery or on backgrounds with less than 3:1 contrast.
7. Combine the JAFARI monogram with a product mark in one lockup; product lockups use the product
   mark (§4).
8. Use the logo as a word inside a sentence. In text, write JAFARI.

Construction drawings (such as the social images) may highlight the module in an accent colour. That is
an illustration of the system, not the logo.

---

## 4. Monogram and product marks

![Marks at sizes](documentation/brand/marks-at-sizes.png)

### The construction system

All five marks share one system, so they read as a family:

| Rule           | Value                                                                                  |
| -------------- | -------------------------------------------------------------------------------------- |
| Grid           | 24 × 24 units, 2-unit safe margin (artwork in 2–22)                                    |
| Parts          | exactly **one path + one module**                                                      |
| Stroke         | 3.5 units for product marks; 4 for the monogram                                        |
| Module         | square, 5 units, corner radius 1 (monogram: 4 units, equal to its stroke, radius 0.75) |
| Ends and turns | paths end flat (butt) and turn with sharp mitres                                       |
| Curves         | circular arcs only; the only rounded corners are on the module                         |
| Output         | filled outlines (no strokes), single colour, `fill-rule="evenodd"` for the path        |

Optical rules: the hexagon's vertices overshoot the margin by 0.5 so it looks as large as the others;
the Terminal cursor sits on the chevron's baseline.

### The marks

| Mark                | Path                                                  | Module                                                                    | Meaning                                                                         |
| ------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **JAFARI monogram** | bar, stem and semicircular hook of an uppercase J     | the detached first block of the top bar, aligned with the hook's terminal | the unit that starts every system; "what's next"                                |
| **Charts**          | a rising polyline (the series)                        | the latest data point, top right                                          | data, understood at a glance                                                    |
| **Storage**         | an open container (a bucket)                          | one object resting inside                                                 | your data in your space; not a cloud, not a cylinder                            |
| **Nano**            | a hexagon, the most compact cell that tiles the plane | the compute core at the centre                                            | small footprint, the most room for the least boundary; not a robot, not a brain |
| **Terminal**        | the prompt chevron `>`                                | a block cursor on the baseline                                            | one prompt, one control plane; the idea of the shipped `>_` icon                |

### Colour of the marks

- Product marks are drawn in their product accent, `var(--jf-<product>)`, which adapts to the theme
  (the light theme uses darker accents with at least 3:1 contrast).
- On an accent-filled surface, or in monochrome contexts (print, embossing, single-colour UI), draw the
  mark in `currentColor` (`tone="current"`).
- Never mix: one mark, one colour. Never put a product mark in another product's accent.

### App icons and favicons

- **Favicons** (`apps/*/public/favicon.svg`) are the bare mark, coloured for the browser's own theme
  with `prefers-color-scheme`: light UI gets the light-theme colour, dark UI the dark-theme colour.
- **App icons and touch icons** place the mark on a dark tile (`--jf-surface` → `--jf-bg` gradient,
  8% white hairline rim), the mark's artwork at about half the tile's width. Source files:
  `documentation/brand/svg/app-icons/`.

### Note on the Terminal app icon

The shipped JAFARI Terminal 0.1.0 app icon (`jafari-terminal/assets/brand/logo.svg`) is a `>_` prompt
with a **blue** cursor and a blue sweep on a dark glass tile. The ecosystem accent for Terminal is
**orange** (`#F39A4A`), and blue belongs to the parent brand and to Charts.

Recommendation for a future Terminal release (to be made in the Terminal repository, not here):

1. **Next release:** keep the shipped composition that users already know (dark glass tile, `>_`), and
   recolour the cursor and the sweep to the Terminal orange (`#F39A4A`, with `#F6AE6B` for the
   highlight end of the gradient). The halo follows the cursor colour.
2. **At 1.0:** move to the ecosystem app icon (`documentation/brand/svg/app-icons/terminal-app-icon.svg`):
   the same tile with the Terminal mark, so the dock, the website and the docs show one symbol.

Until then, the website uses the ecosystem Terminal mark as the product symbol, and any screenshot of
the real application shows the shipped blue icon unretouched. We do not edit product screenshots to
match the brand.

---

## 5. Colour

Colours come only from the design tokens (`--jf-*`; Tailwind's default palette is removed). The values
are fixed by the owner; this section explains how to use them.

### Theme

| Role              | Token                                                   | Dark                  | Light                 |
| ----------------- | ------------------------------------------------------- | --------------------- | --------------------- |
| Page              | `--jf-bg`                                               | `#080B12`             | `#FAFBFD`             |
| Alternate section | `--jf-bg-subtle`                                        | `#0D121C`             | `#F2F5F9`             |
| Card, panel       | `--jf-surface`                                          | `#131B29`             | `#FFFFFF`             |
| Menu, dialog      | `--jf-surface-elevated`                                 | `#192436`             | `#FFFFFF`             |
| Row hover         | `--jf-surface-hover`                                    | `#1E2A3E`             | `#EEF2F7`             |
| Text              | `--jf-text`                                             | `#F4F7FC`             | `#0B1220`             |
| Secondary text    | `--jf-text-secondary`                                   | `#8995A8`             | `#4B5667`             |
| Meta text (AA)    | `--jf-text-tertiary`                                    | `#7F8B9F`             | `#5B6577`             |
| Hairline          | `--jf-border` / `--jf-border-strong`                    | `#202B3A` / `#2C3A4E` | `#E2E7EF` / `#CDD5E1` |
| Status            | `--jf-success` `--jf-warning` `--jf-danger` `--jf-info` |                       |                       |

Dark is the default and the reference for every design. Every screen must also work in light.

### Accents

| Accent         | Token           | Dark (canonical) | Light     |
| -------------- | --------------- | ---------------- | --------- |
| JAFARI (brand) | `--jf-brand`    | `#6CA8FF`        | `#2563EB` |
| Charts         | `--jf-charts`   | `#438FFF`        | `#1A66D9` |
| Storage        | `--jf-storage`  | `#35C99A`        | `#0B7A5A` |
| Nano           | `--jf-nano`     | `#A77AFF`        | `#6E3FDB` |
| Terminal       | `--jf-terminal` | `#F39A4A`        | `#A8520F` |

Set `data-accent="brand|charts|storage|nano|terminal"` on an element and use the generic
`--jf-accent`, `--jf-accent-hover`, `--jf-accent-fg` (text on an accent fill), `--jf-accent-text`
(accent as text on the page) and `--jf-accent-soft` (tinted fill). Each site sets its own accent on
`<html>`.

### Rules

1. **Accents never fill large areas.** Accent is for primary buttons, links, focus rings, selected
   states, small indicators, chart series, marks and hairlines. No full-bleed accent sections, no
   accent hero backgrounds, no accent gradients behind text. A soft glow is allowed only behind one
   small element (as in the social images), at 20% strength or less.
2. **One accent per view.** A product site uses its own accent. The ecosystem overview is the
   exception: each product appears with its own mark and nothing else in its colour.
3. **Tinted fills use `--jf-accent-soft`** (14% dark / 10% light) and only on small components: badges,
   selected rows, icon tiles.
4. **Text in an accent colour uses `--jf-accent-text`,** which passes AA on the page background.
   Text on an accent fill uses `--jf-accent-fg`.
5. **Status colours mean status.** Green is success, never decoration. On the Storage site the accent
   equals the success green, so success states there must always carry an icon or a word too.
6. **Never rely on colour alone.** Status, series and selection also differ by label, icon, shape or
   position.
7. **Depth in dark comes from surfaces and hairlines,** not from shadows: raise with `--jf-surface` /
   `--jf-surface-elevated` and the 1 px top highlight (`--jf-edge-highlight`).

---

## 6. Typography

**Geist Sans** for everything people read; **Geist Mono** for everything machines read. Both are
bundled (`@fontsource-variable/geist`, `@fontsource-variable/geist-mono`) and loaded by the design
system's stylesheet. The JAFARI wordmark is not Geist; never type it.

### Scale (semantic utilities from the design system)

| Utility        | Size                                | Use                             |
| -------------- | ----------------------------------- | ------------------------------- |
| `text-display` | 40–64 px fluid, 600, −0.035em       | one per page, the hero line     |
| `text-h1`      | 34–48 px fluid, −0.03em             | page title                      |
| `text-h2`      | 28–38 px fluid                      | section title                   |
| `text-h3`      | 20–24 px fluid                      | card and sub-section title      |
| `text-lead`    | 17–20 px fluid                      | the paragraph under a title     |
| `text-body`    | 16 px                               | running text                    |
| `text-small`   | 14 px                               | UI, secondary text              |
| `text-caption` | 12 px                               | meta, footnotes, chart captions |
| `text-code`    | 13 px mono                          | code blocks, CLI transcripts    |
| `eyebrow`      | 12 px Geist Mono, 0.08em, uppercase | the label above a section title |

### Rules

1. **Weights:** 400 for reading, 500 for UI labels and product names, 600 for headings. 700 only for
   very small emphasis; never for display sizes.
2. **Tight display, normal body.** Negative tracking is for display and headings only. Body text is
   never tracked.
3. **Sentence case everywhere.** Uppercase only for `eyebrow` labels (mono) and for the word JAFARI.
4. **Measure:** paragraphs at most 68 characters (`max-w-prose`).
5. **Numbers:** tables, stats, versions, prices and anything that updates or aligns use tabular lining
   figures (`tnum` utility). Units are separated by a space: `1400 MB`, `16 ms`, `9000`.
6. **Geist Mono is for technical content:** code, commands, file paths, object keys, hashes,
   fingerprints, ports, versions in technical tables, environment variables, keyboard shortcuts and
   terminal output. Never for paragraphs or headings.
7. **Typographic punctuation in display copy:** ’ “ ” – — and `·` as a separator. Code keeps straight
   quotes.
8. Product names next to the wordmark (product lockups) are set in **Geist Sans Medium** with the cap
   height equal to the wordmark's cap height.

---

## 7. Layout and grid

1. **4 px base grid.** All spacing comes from the token scale (4, 8, 12, 16, 20, 24, 32, 40, 48, 64,
   80, 96, 128).
2. **Containers:** content 1200 px (`max-w-content`), showcases 1360 px (`max-w-wide`), text
   68ch (`max-w-prose`). 12 columns on desktop, 4 on mobile, gutters 24 px.
3. **Rhythm:** sections use the design system's vertical rhythm (`section-y-*`). One idea per section;
   one primary action per view.
4. **Alignment over decoration.** Left-aligned text by default; centre only short hero statements.
   Edges line up across sections.
5. **Crisp, small radii** (4–16 px): components feel engineered, not bubbly. Pills only for badges.
6. **Hairlines, not boxes.** Separate with 1 px `--jf-border` lines and space before adding cards.
   Cards are for things a reader can act on or compare.
7. **The grid may show.** A faint 1 px grid (≤ 5% white) is a legitimate background for hero areas and
   diagrams, faded out with a mask. It never sits behind body text.
8. **Header 64 px, product sub-navigation 48 px,** both from the shared chrome.

---

## 8. Iconography

UI icons come from **`@jafari/icons`** (curated Lucide 1.x set, `packages/icons/src/ui.ts`). Never
import `lucide-react` directly; add missing icons to the curated set instead.

1. **24-unit grid, outline style,** round caps and joins, `currentColor`.
2. **Stroke:** 2 at 16–20 px, 1.75 at 24 px, 1.5 at 32 px and above (`strokeWidth`). One weight per
   view.
3. **Sizes:** 16 px in text and small controls, 20 px in navigation and buttons, 24 px in feature
   lists. Icons align to the text's cap height or centre line, never to the baseline.
4. **Icons support words; they do not replace them** in body copy or navigation.
5. **Accessibility:** icons are decorative by default (`aria-hidden`). An icon-only control is named
   on the control (`aria-label`), not on the icon.
6. **No emoji,** anywhere: not in headings, buttons, lists or commit-style copy on the sites.
7. **No robots, no brains:** `Bot` and `Brain` are deliberately excluded from the set.
8. **Brand marks are not UI icons.** Use `ProductMark` for products and keep it out of icon rows.
9. **GitHub** uses the official GitHub mark (`Github` in the set), at the same size as neighbouring
   icons, in `currentColor`.

---

## 9. Imagery and illustration

**Allowed:** abstract engineering geometry built from the system: grids, keylines, construction
drawings, paths and modules, nodes and connections, layers and cells, real charts rendered by JAFARI
Charts, real CLI transcripts, faithful interface previews labelled as previews, and architecture
diagrams drawn from the product briefs.

**Forbidden:** robots, brains, glowing neural networks, humanoid AI, stock photos, people pointing at
screens, generic cloud clip-art, 3D blobs, emoji, fake dashboards, invented numbers, fake customer
logos, and mock-ups that show features a product does not have.

### Rules for illustration

1. Draw with the brand stroke logic: flat ends, mitred turns, circular arcs, one accent.
2. Line weight 1–1.5 px for construction lines; accents only on the one element that matters
   (usually a module).
3. Diagrams explain something real (data flow, architecture, a pipeline from the brief). If a diagram
   has no fact behind it, it does not ship.
4. Previews of native or server products are built from the documented UI, labelled **Interface
   preview** or **Demo data**, and contain sample data that is obviously sample data.
5. Social images (`og.png`) follow one template: lockup, the positioning line, category and platform
   from the registry, the domain in mono, and a construction drawing of the mark. No screenshots, no
   numbers.

---

## 10. Motion

Motion explains a change. It never decorates.

1. **Tokens only:** durations 80 / 150 / 220 / 360 / 600 ms (`instant`, `fast`, `base`, `slow`,
   `slower`), easings `standard`, `emphasized`, `exit` from the design tokens.
2. **Short and purposeful:** hover and press 80–150 ms; menus and dialogs 150–220 ms; section reveals
   220–360 ms with a 60 ms stagger; nothing over 600 ms.
3. **Reveal once.** Elements may fade and rise (8–16 px) the first time they enter the view. Nothing
   loops, bounces or follows the cursor. No parallax, no scroll-jacking, no auto-playing carousels.
4. **Reduced motion is respected everywhere:** under `prefers-reduced-motion: reduce` all durations are
   0 and `Reveal` renders content immediately. Never ship an animation without that path.
5. **The marks:** the logo never animates in navigation. In a hero, a mark may draw its path and then
   settle its module (one time, ≤ 600 ms). The Terminal block cursor may blink in a hero terminal
   preview (530 ms on / off, stops after a few cycles and under reduced motion). The module of each
   mark is addressable as `[data-part="module"]` for such effects.
6. **Never animate meaning away:** charts animate in, but the final state is readable without the
   animation, and data never moves while someone is reading it.

---

## 11. Product sites

Five sites, one family. The **chrome is shared**, the **interior is the product's own**.

### Shared (identical on every site)

- Header, products menu, mobile navigation, product sub-navigation, footer and theme toggle from
  `@jafari/design-system`.
- Tokens, type scale, spacing, components, icons, motion rules and voice.
- The JAFARI logo in the header links to jafari.tech. A product site shows its product mark and name
  in the sub-navigation.
- Honesty labels: stage badges, "Interface preview", caveats on numbers.

### Own (each product site's interior identity)

Each product gets a **motif** taken from its mark, a characteristic content form and its accent. These
keep the four sites from looking like recolours of one template.

| Site                     | Motif                           | Signature content                                                                                                                         | Texture and rhythm                                                                                      |
| ------------------------ | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **jafari.tech** (parent) | the grid and the module         | the four products side by side, each with its mark; engineering principles                                                                | monochrome with brand blue for interaction only; widest whitespace; construction drawings               |
| **JAFARI Charts**        | the series and the latest point | live charts from the published `@startupjafari/charts` package, code next to the result                                                   | fine baseline grids and axis hairlines; tabular figures; the "latest point" module highlights one value |
| **JAFARI Storage**       | the bucket and the object       | object keys as breadcrumbs (`studenthub / posts / 123 /`), S3 and SDK snippets, the labelled console preview                              | stacked shelves and layered panels; strict tables; hashes, ports and keys in mono                       |
| **JAFARI Nano**          | the cell and the core           | the cheapest-path pipeline (algorithms → specialists → knowledge → compact models) as nested cells; CLI transcripts; numbers with caveats | hexagonal cells and concentric tiers; restrained purple; no neural-net or brain imagery                 |
| **JAFARI Terminal**      | the prompt and the cursor       | real `jafari` CLI transcripts, keyboard shortcuts as keycaps, the labelled desktop preview                                                | monospace-led; block cursor as the one accent; status-bar chips; dense but calm                         |

Guidelines:

1. A product's motif appears in at most two places per page (for example the hero drawing and one
   section divider). It is a signature, not a pattern fill.
2. Product sites never use another product's accent, except in the shared products menu and footer.
3. Product facts come only from `documentation/products/*.md`; the stage comes from the registry.
4. Cross-links between sites use the shared registry (`siteUrl`), never hard-coded URLs.

---

## 12. Naming

1. **JAFARI** is always uppercase, in every context: text, titles, alt text, metadata.
   Not: Jafari, jafari, J.A.F.A.R.I.
2. **Products** in running text: _JAFARI Charts_, _JAFARI Storage_, _JAFARI Nano_, _JAFARI Terminal_
   on first mention; afterwards the short name (_Charts_) is fine where the context is clear.
3. Product names are proper nouns: no "the" in front (not "the JAFARI Storage"), no plural, no
   possessive on the brand ("JAFARI's" is avoided; write "the JAFARI ecosystem").
4. Never translate or abbreviate product names (not "JF Storage", "J-Charts").
5. Technical identifiers keep their exact form and are set in mono: `@startupjafari/charts`,
   `jafari-storage`, `jafari-nano`, `jafari` (the Terminal CLI), `x-jafari-intent`.
6. Domains are written in lowercase: jafari.tech, charts.jafari.tech.
7. The ecosystem is "the JAFARI ecosystem". Planned services are written as "JAFARI Account (planned)".

---

## 13. Assets and code

### Components (`@jafari/icons`)

```tsx
import { JafariLogo, JafariMark, JafariWordmark, ProductMark, ProductLockup, ArrowRight, Github } from '@jafari/icons';

<JafariLogo height={22} />                                  // named "JAFARI"; aria-hidden for decorative use
<JafariMark size={24} title="JAFARI" />                     // decorative without title
<ProductMark product="nano" size={20} />                    // accent colour, adapts to theme
<ProductMark product="nano" tone="current" />               // currentColor (on accent fills, monochrome)
<ProductLockup product="storage" height={24} />             // mark + JAFARI + "Storage", named "JAFARI Storage"
<ArrowRight size={16} aria-hidden />                        // curated UI icon
```

All components are SSR-safe and deterministic. Brand SVGs set `role="img"` and an accessible name when
`title` (or `aria-label`) is given, and `aria-hidden` otherwise. Mark parts carry `data-part="path"` and
`data-part="module"`.

### Files

| File                                                                            | What                                                                   |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `packages/icons/src/geometry.ts`                                                | the parametric construction of every mark, the wordmark and the lockup |
| `apps/<site>/public/favicon.svg`                                                | adaptive favicon (`main`: monogram; products: product mark)            |
| `apps/<site>/public/apple-touch-icon.png`                                       | 180 × 180 touch icon                                                   |
| `apps/<site>/public/og.png`                                                     | 1200 × 630 social preview                                              |
| `apps/design-system/public/favicon.svg`                                         | monogram in the brand accent (internal site)                           |
| `documentation/brand/svg/jafari-{logo,mark,wordmark}-on-{dark,light}.svg`       | vector logo files                                                      |
| `documentation/brand/svg/<product>-mark-on-{dark,light}.svg`                    | product marks in their theme accents                                   |
| `documentation/brand/svg/app-icons/<id>-app-icon.svg`                           | 1024 app icon tiles                                                    |
| `documentation/brand/construction.svg`, `clear-space.svg`, `marks-at-sizes.png` | reference drawings                                                     |

### Changing a mark

1. Edit `packages/icons/src/geometry.ts` (never paste path data by hand anywhere else).
2. Run `node scripts/brand/render-assets.mjs` to regenerate favicons, touch icons, social images and the
   files in `documentation/brand/` (Node ≥ 22.18; Playwright's Chromium). The output is deterministic.
3. Run `pnpm exec vitest run packages/icons` and check `documentation/brand/marks-at-sizes.png` at
   16 px before merging.

---

## 14. Checklist

Before anything ships, check:

**Brand**

- [ ] The logo comes from `@jafari/icons` (or `documentation/brand/svg`), is monochrome, has clear space
      and is at least 16 px tall.
- [ ] Product marks are in their own accent (or `currentColor`), never another product's colour.
- [ ] No re-typed wordmark, no stretched or effect-laden marks.

**Words**

- [ ] JAFARI is uppercase; products are named "JAFARI Charts" on first mention.
- [ ] Every product claim is in `documentation/products/*.md`; stage and version come from the registry.
- [ ] Unreleased products say "View on GitHub" / "Build from source"; nothing says "Download".
- [ ] Nano and Terminal are never called open source.
- [ ] Every number has its source caveat next to it.
- [ ] No hype words, no invented customers, testimonials or contact addresses.

**Visual**

- [ ] Colours come from tokens; accents do not fill large areas; one accent per view.
- [ ] Works in dark and light; text passes WCAG AA; non-text elements pass 3:1.
- [ ] Geist Sans for reading, Geist Mono for technical content, tabular figures for numbers.
- [ ] Icons from the curated set, consistent stroke, no emoji, no robots or brains.
- [ ] Previews are labelled "Interface preview" / "Demo data" and do nothing real.

**Motion and performance**

- [ ] Motion uses the tokens, explains a change, and is off under reduced motion.
- [ ] No animation library, no video backgrounds, no layout shift from late fonts or images.
- [ ] Social image (`og.png`) and favicons exist for the site and match this book.
