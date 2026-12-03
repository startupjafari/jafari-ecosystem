import {
  ACCENT_IDS,
  accentOnSoft,
  accents,
  breakpoints,
  colors,
  componentColors,
  contrastRatio,
  gutter,
  layout,
  mixHex,
  motion,
  radius,
  sectionSpace,
  softMix,
  space,
  statusText,
  syntaxColors,
  typeScale,
  zIndex,
  type ThemeColors,
  type ThemeName,
  type TypeStyleName,
} from '@jafari/design-tokens';
import {
  Badge,
  Button,
  Callout,
  CodeBlock,
  InlineCode,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from '@jafari/design-system';
import { useState, type ReactNode } from 'react';
import { DocSection, PageHeader, Ratio } from '../docs/doc';

const THEMES: ThemeName[] = ['dark', 'light'];

const COLOR_ROWS: {
  key: keyof ThemeColors;
  css: string;
  tw: string;
  role: string;
  text?: boolean;
}[] = [
  { key: 'bg', css: '--jf-bg', tw: 'bg-bg', role: 'Page background' },
  { key: 'bgSubtle', css: '--jf-bg-subtle', tw: 'bg-bg-subtle', role: 'Alternate sections, code' },
  { key: 'surface', css: '--jf-surface', tw: 'bg-surface', role: 'Cards, panels' },
  {
    key: 'surfaceElevated',
    css: '--jf-surface-elevated',
    tw: 'bg-surface-elevated',
    role: 'Menus, dialogs',
  },
  { key: 'surfaceHover', css: '--jf-surface-hover', tw: 'bg-surface-hover', role: 'Hovered rows' },
  { key: 'border', css: '--jf-border', tw: 'border-border', role: 'Hairlines' },
  {
    key: 'borderStrong',
    css: '--jf-border-strong',
    tw: 'border-border-strong',
    role: 'Control borders',
  },
  { key: 'text', css: '--jf-text', tw: 'text-fg', role: 'Primary text', text: true },
  {
    key: 'textSecondary',
    css: '--jf-text-secondary',
    tw: 'text-fg-secondary',
    role: 'Body, descriptions',
    text: true,
  },
  {
    key: 'textTertiary',
    css: '--jf-text-tertiary',
    tw: 'text-fg-tertiary',
    role: 'Meta, captions',
    text: true,
  },
];

const TYPE_CLASS: Record<TypeStyleName, string> = {
  display: 'text-display',
  h1: 'text-h1',
  h2: 'text-h2',
  h3: 'text-h3',
  h4: 'text-h4',
  lead: 'text-lead',
  body: 'text-body',
  small: 'text-small',
  caption: 'text-caption',
  code: 'text-code font-mono',
  eyebrow: 'eyebrow',
};

const TYPE_SAMPLE: Record<TypeStyleName, string> = {
  display: 'Data, beautifully understood.',
  h1: 'Your infrastructure. One control plane.',
  h2: 'Self-hosted object storage',
  h3: 'Encryption at rest',
  h4: 'Cluster membership',
  lead: 'A CPU-first local AI engine that answers each request by the cheapest path that is good enough.',
  body: 'Charts ships its own math core, SVG and Canvas renderers, and keyboard-accessible tooltips.',
  small: 'Measured on a single machine; see the benchmark notes for conditions.',
  caption: 'Updated 3 December 2026',
  code: 'pnpm add @startupjafari/charts',
  eyebrow: 'Object storage',
};

function Swatch({ cssVar, className }: { cssVar: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block size-8 shrink-0 rounded-sm border border-border', className)}
      style={{ background: `var(${cssVar})` }}
    />
  );
}

function ThemePanel({ theme, children }: { theme: ThemeName; children: ReactNode }) {
  return (
    <div
      data-theme={theme}
      className="min-w-0 overflow-hidden rounded-lg border border-border bg-bg"
    >
      <div className="flex items-center justify-between border-b border-border bg-bg-subtle px-4 py-2.5">
        <span className="eyebrow text-fg-secondary">{theme} theme</span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

function ColorList({ theme }: { theme: ThemeName }) {
  const c = colors[theme];
  return (
    <ul className="flex flex-col divide-y divide-border">
      {COLOR_ROWS.map((row) => (
        <li key={row.key} className="flex items-center gap-3 py-2.5">
          <Swatch cssVar={row.css} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-mono text-xs text-fg">{row.tw}</span>
            <span className="truncate text-caption text-fg-tertiary">{row.role}</span>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <span className="font-mono text-xs uppercase text-fg-secondary">{c[row.key]}</span>
            {row.text ? <Ratio value={contrastRatio(c[row.key], c.bg)} /> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

function TextContrastMatrix() {
  const surfaces = ['bg', 'bgSubtle', 'surface', 'surfaceElevated'] as const;
  return (
    <Table label="Text contrast on each surface">
      <TableHeader>
        <TableRow>
          <TableHead>Theme</TableHead>
          <TableHead>Text token</TableHead>
          {surfaces.map((s) => (
            <TableHead key={s}>on {s}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {THEMES.flatMap((theme) =>
          (['text', 'textSecondary', 'textTertiary'] as const).map((fg) => (
            <TableRow key={`${theme}-${fg}`}>
              <TableCell>{theme}</TableCell>
              <TableCell className="font-mono text-xs">{fg}</TableCell>
              {surfaces.map((s) => (
                <TableCell key={s}>
                  <Ratio value={contrastRatio(colors[theme][fg], colors[theme][s])} />
                </TableCell>
              ))}
            </TableRow>
          )),
        )}
      </TableBody>
    </Table>
  );
}

function AccentTable({ theme }: { theme: ThemeName }) {
  const c = colors[theme];
  return (
    <ul className="flex flex-col divide-y divide-border">
      {ACCENT_IDS.map((id) => {
        const a = accents[theme][id];
        return (
          <li
            key={id}
            data-accent={id}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"
          >
            <div className="flex w-28 items-center gap-2.5">
              <Swatch cssVar="--jf-accent" className="border-transparent" />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-fg">{id}</span>
                <span className="font-mono text-[11px] uppercase text-fg-tertiary">{a.accent}</span>
              </div>
            </div>
            <div className="flex flex-col items-start gap-1">
              <span className="inline-flex h-7 items-center rounded-sm bg-accent px-2.5 text-xs font-medium text-accent-fg">
                Button
              </span>
              <Ratio value={contrastRatio(a.accentFg, a.accent)} />
            </div>
            <div className="flex flex-col items-start gap-1">
              <span className="text-sm font-medium text-accent-text">Link text</span>
              <Ratio value={contrastRatio(a.accentText, c.bg)} />
            </div>
            <div className="flex flex-col items-start gap-1">
              <Badge variant="accent" size="sm">
                Soft
              </Badge>
              <Ratio
                value={contrastRatio(
                  accentOnSoft[theme][id],
                  mixHex(a.accent, c.bg, softMix[theme]),
                )}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function StatusList({ theme }: { theme: ThemeName }) {
  const c = colors[theme];
  return (
    <div className="flex flex-col gap-3">
      {(['success', 'warning', 'danger', 'info'] as const).map((s) => (
        <div key={s} className="flex flex-wrap items-center gap-3">
          <Swatch cssVar={`--jf-${s}`} className="border-transparent" />
          <span className="w-16 font-mono text-xs text-fg">{s}</span>
          <Badge variant={s} dot>
            {s}
          </Badge>
          <Ratio value={contrastRatio(statusText[theme][s], mixHex(c[s], c.bg, softMix[theme]))} />
        </div>
      ))}
      <div className="flex items-center gap-3 border-t border-border pt-3">
        <span
          aria-hidden="true"
          className="inline-block size-8 rounded-sm border border-control-border bg-bg-subtle"
        />
        <span className="font-mono text-xs text-fg">control-border</span>
        <Ratio value={contrastRatio(componentColors[theme].controlBorder, c.bg)} />
      </div>
    </div>
  );
}

function SyntaxList({ theme }: { theme: ThemeName }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
      {Object.entries(syntaxColors[theme]).map(([key, value]) => (
        <li key={key} className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-3 shrink-0 rounded-xs"
            style={{ background: value }}
          />
          <span className="font-mono text-xs" style={{ color: `var(--jf-syntax-${key})` }}>
            {key}
          </span>
          <span className="ml-auto font-mono text-[11px] text-fg-tertiary">
            {contrastRatio(value, colors[theme].bgSubtle).toFixed(1)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function MotionDemo() {
  const [on, setOn] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="secondary" onClick={() => setOn((v) => !v)} aria-pressed={on}>
          {on ? 'Reset' : 'Play'}
        </Button>
        <span className="text-small text-fg-tertiary">
          Durations collapse to 0ms when the system asks for reduced motion.
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {(['standard', 'emphasized', 'exit'] as const).map((ease) => (
          <div key={ease} className="flex items-center gap-3">
            <span className="w-24 shrink-0 font-mono text-xs text-fg-secondary">{ease}</span>
            <div className="relative h-6 flex-1 rounded-sm border border-border bg-bg-subtle">
              <span
                aria-hidden="true"
                className="absolute left-1 top-1 size-4 rounded-xs bg-accent"
                style={{
                  transform: on ? 'translateX(calc(min(60vw, 520px) - 1.5rem))' : 'none',
                  transitionProperty: 'transform',
                  transitionDuration: 'var(--jf-duration-slower)',
                  transitionTimingFunction: `var(--jf-ease-${ease})`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FoundationsPage() {
  return (
    <>
      <PageHeader page="foundations" eyebrow="Foundations" title="Tokens">
        Every value lives in <InlineCode>@jafari/design-tokens</InlineCode> (TypeScript) and is
        mirrored as <InlineCode>--jf-*</InlineCode> custom properties. A unit test keeps both in
        sync and checks WCAG contrast for every text/background pair shown here.
      </PageHeader>

      <DocSection
        id="colors"
        title="Theme colours"
        description="Semantic colours. Panels below force each theme, so you can compare them side by side whatever the page theme is."
      >
        <div className="grid gap-4 md:grid-cols-2">
          {THEMES.map((theme) => (
            <ThemePanel key={theme} theme={theme}>
              <ColorList theme={theme} />
            </ThemePanel>
          ))}
        </div>
        <TextContrastMatrix />
      </DocSection>

      <DocSection
        id="accents"
        title="Product accents"
        description="data-accent sets --jf-accent, -hover, -fg (text on the fill), -text (links on the page) and -soft (tints). Ratios: label on the fill, link on bg, label on the tint."
      >
        <div className="grid gap-4 xl:grid-cols-2">
          {THEMES.map((theme) => (
            <ThemePanel key={theme} theme={theme}>
              <AccentTable theme={theme} />
            </ThemePanel>
          ))}
        </div>
      </DocSection>

      <DocSection
        id="status"
        title="Status colours & tints"
        description="Status colours pass 4.5:1 as text on every surface. On their own tint they use the --jf-<status>-text variant. Small controls use control-border (≥ 3:1)."
      >
        <div className="grid gap-4 md:grid-cols-2">
          {THEMES.map((theme) => (
            <ThemePanel key={theme} theme={theme}>
              <StatusList theme={theme} />
            </ThemePanel>
          ))}
        </div>
      </DocSection>

      <DocSection
        id="syntax"
        title="Syntax colours"
        description="CodeBlock palette; each colour meets 4.5:1 on the code background (ratio shown)."
      >
        <div className="grid gap-4 md:grid-cols-2">
          {THEMES.map((theme) => (
            <ThemePanel key={theme} theme={theme}>
              <SyntaxList theme={theme} />
            </ThemePanel>
          ))}
        </div>
      </DocSection>

      <DocSection
        id="typography"
        title="Typography"
        description="Geist Sans and Geist Mono. Display and headings are fluid (clamp) between 390px and 1440px viewports."
      >
        <div className="flex flex-col divide-y divide-border rounded-lg border border-border">
          {(Object.keys(typeScale) as TypeStyleName[]).map((name) => {
            const t = typeScale[name];
            return (
              <div key={name} className="grid gap-3 p-5 md:grid-cols-[11rem_1fr] md:gap-6">
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-xs text-fg">{TYPE_CLASS[name]}</span>
                  <span className="font-mono text-[11px] leading-relaxed text-fg-tertiary">
                    {t.size.startsWith('clamp') ? 'fluid ' : ''}
                    {t.size
                      .replace(/^clamp\((.*)\)$/, '$1')
                      .split(', ')
                      .at(-1)}{' '}
                    · {t.lineHeight} · {t.weight}
                    {t.letterSpacing !== '0em' ? ` · ${t.letterSpacing}` : ''}
                  </span>
                </div>
                <p className={cn(TYPE_CLASS[name], 'min-w-0 break-words text-fg')}>
                  {TYPE_SAMPLE[name]}
                </p>
              </div>
            );
          })}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-border p-5">
            <p className="mb-2 font-mono text-xs text-fg-tertiary">tnum (tabular figures)</p>
            <p className="tnum font-mono text-sm text-fg">
              1,204.50
              <br />
              98,111.07
            </p>
          </div>
          <div className="rounded-lg border border-border p-5">
            <p className="mb-2 font-mono text-xs text-fg-tertiary">text-balance on headings</p>
            <p className="text-h4 text-fg">Headings wrap into balanced lines automatically</p>
          </div>
        </div>
      </DocSection>

      <DocSection
        id="spacing"
        title="Spacing"
        description="4px grid. Tailwind's spacing scale uses the same 0.25rem step (p-1 = 4px). Sections and the page gutter are fluid."
      >
        <div className="flex flex-col gap-1.5 rounded-lg border border-border p-5">
          {Object.entries(space)
            .filter(([k]) => k !== '0')
            .map(([key, value]) => (
              <div key={key} className="flex items-center gap-4">
                <span className="w-10 shrink-0 text-right font-mono text-xs text-fg-secondary">
                  {key}
                </span>
                <span
                  aria-hidden="true"
                  className="h-3 rounded-xs bg-accent"
                  style={{ width: value }}
                />
                <span className="font-mono text-[11px] text-fg-tertiary">
                  {value} · {Number.parseFloat(value) * 16}px
                </span>
              </div>
            ))}
        </div>
        <Table label="Fluid spacing">
          <TableHeader>
            <TableRow>
              <TableHead>Token</TableHead>
              <TableHead>Utility</TableHead>
              <TableHead>Value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Object.entries(sectionSpace).map(([key, value]) => (
              <TableRow key={key}>
                <TableCell className="font-mono text-xs">--jf-section-{key}</TableCell>
                <TableCell className="font-mono text-xs">section-y-{key}</TableCell>
                <TableCell className="font-mono text-xs">{value}</TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell className="font-mono text-xs">--jf-gutter</TableCell>
              <TableCell className="font-mono text-xs">px-gutter</TableCell>
              <TableCell className="font-mono text-xs">{gutter}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </DocSection>

      <DocSection
        id="radii"
        title="Radii"
        description="Small radii by design: components are crisp, not bubbly."
      >
        <div className="flex flex-wrap gap-4">
          {Object.entries(radius).map(([key, value]) => (
            <div key={key} className="flex flex-col items-center gap-2">
              <span
                aria-hidden="true"
                className="size-16 border border-border-strong bg-surface"
                style={{ borderRadius: value }}
              />
              <span className="font-mono text-xs text-fg">rounded-{key}</span>
              <span className="font-mono text-[11px] text-fg-tertiary">{value}</span>
            </div>
          ))}
        </div>
      </DocSection>

      <DocSection
        id="shadows"
        title="Shadows & gradients"
        description="Elevation is mostly surface + border; shadows are soft and used for floating layers. Gradients are restrained and opaque."
      >
        <div className="grid gap-4 md:grid-cols-2">
          {THEMES.map((theme) => (
            <ThemePanel key={theme} theme={theme}>
              <div className="grid grid-cols-2 gap-4 p-2">
                {(['shadow-sm', 'shadow-md', 'shadow-lg', 'shadow-edge'] as const).map((s) => (
                  <div
                    key={s}
                    className={cn(
                      'flex h-20 items-end rounded-md border border-border bg-surface p-3',
                      s,
                    )}
                  >
                    <span className="font-mono text-xs text-fg-secondary">{s}</span>
                  </div>
                ))}
              </div>
            </ThemePanel>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <div className="h-px w-full gradient-hairline" />
            <span className="font-mono text-xs text-fg-secondary">gradient-hairline</span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-px w-full gradient-accent-hairline" />
            <span className="font-mono text-xs text-fg-secondary">gradient-accent-hairline</span>
          </div>
          <div className="flex h-28 items-end rounded-lg border border-border bg-bg p-3 gradient-accent-glow">
            <span className="font-mono text-xs text-fg-secondary">gradient-accent-glow</span>
          </div>
          <div className="flex h-28 items-end rounded-lg border border-border p-3 gradient-surface">
            <span className="font-mono text-xs text-fg-secondary">gradient-surface</span>
          </div>
        </div>
      </DocSection>

      <DocSection
        id="motion"
        title="Motion"
        description="CSS only. Durations and easings are tokens; under prefers-reduced-motion durations become 0ms and component animations are switched off."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Table label="Durations">
            <TableHeader>
              <TableRow>
                <TableHead>Duration</TableHead>
                <TableHead numeric>ms</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(motion.duration).map(([key, value]) => (
                <TableRow key={key}>
                  <TableCell className="font-mono text-xs">--jf-duration-{key}</TableCell>
                  <TableCell numeric>{value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Table label="Easings">
            <TableHeader>
              <TableRow>
                <TableHead>Easing</TableHead>
                <TableHead>Curve</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(motion.easing).map(([key, value]) => (
                <TableRow key={key}>
                  <TableCell className="font-mono text-xs">ease-{key}</TableCell>
                  <TableCell className="font-mono text-xs">{value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <MotionDemo />
      </DocSection>

      <DocSection
        id="layout"
        title="Layout & layers"
        description="Container widths, breakpoints and the z-index ladder."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <Table label="Widths">
            <TableHeader>
              <TableRow>
                <TableHead>Layout</TableHead>
                <TableHead>Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(layout).map(([key, value]) => (
                <TableRow key={key}>
                  <TableCell className="font-mono text-xs">{key}</TableCell>
                  <TableCell className="font-mono text-xs">{value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Table label="Breakpoints">
            <TableHeader>
              <TableRow>
                <TableHead>Breakpoint</TableHead>
                <TableHead numeric>px</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(breakpoints).map(([key, value]) => (
                <TableRow key={key}>
                  <TableCell className="font-mono text-xs">{key}:</TableCell>
                  <TableCell numeric>{value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Table label="Z-index">
            <TableHeader>
              <TableRow>
                <TableHead>Layer</TableHead>
                <TableHead numeric>z</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(zIndex).map(([key, value]) => (
                <TableRow key={key}>
                  <TableCell className="font-mono text-xs">--jf-z-{key}</TableCell>
                  <TableCell numeric>{value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <Callout variant="note" title="Using tokens directly">
          Prefer Tailwind names (<InlineCode>bg-surface</InlineCode>,{' '}
          <InlineCode>max-w-content</InlineCode>, <InlineCode>z-(--jf-z-dialog)</InlineCode>). In
          plain CSS use the custom properties.
        </Callout>
        <CodeBlock
          language="ts"
          filename="any.ts"
          code={`import { accents, contrastRatio } from '@jafari/design-tokens';

contrastRatio(accents.light.storage.accentFg, accents.light.storage.accent); // 5.32`}
        />
      </DocSection>
    </>
  );
}
