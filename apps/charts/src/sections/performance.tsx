import { Section, Stat, TextLink } from '@jafari/design-system';
import { HorizontalBarChart } from '@startupjafari/charts';
import type { ReactNode } from 'react';
import { BENCH_CONDITIONS, BUNDLE_SIZES, LINKS } from '../data/facts';

const kb = (value: number) => `${value.toFixed(1)} KB`;

function Ref({ n, target }: { n: number; target: string }) {
  return (
    <sup className="ml-0.5">
      <a
        href={`#${target}`}
        className="rounded-xs font-mono text-[10px] text-accent-text no-underline hover:underline"
        aria-label={`Note ${n}`}
      >
        [{n}]
      </a>
    </sup>
  );
}

interface Figure {
  value: string;
  unit: string;
  label: string;
  caveat: ReactNode;
}

const SIZE_FIGURES: readonly Figure[] = [
  { value: '71.0', unit: 'KB', label: 'All 20 charts', caveat: 'Everything from the package' },
  {
    value: '37.6',
    unit: 'KB',
    label: 'An app with LineChart',
    caveat: 'React layer, the math it uses and CSS',
  },
  { value: '1.7', unit: 'KB', label: 'Canvas renderer', caveat: 'Lazy chunk, loaded on first use' },
];

const RUNTIME_FIGURES: readonly Figure[] = [
  {
    value: '116.5',
    unit: 'ms',
    label: 'Mount: line chart, 1,000,000 points, SVG',
    caveat: 'About 75 DOM nodes after LTTB downsampling',
  },
  {
    value: '22.7',
    unit: 'ms',
    label: 'Hover p95 on the same chart',
    caveat: '2 long tasks were recorded during the hover run',
  },
  {
    value: '49.8',
    unit: 'ms',
    label: 'Mount: scatter, 100,000 points, Canvas',
    caveat: 'Hover p95 20.5 ms. SVG at 100,000 points: 334 ms mount, p95 458 ms',
  },
  {
    value: '147.2',
    unit: 'ms',
    label: 'Mount: 50 charts × 365 points',
    caveat: 'Switching a filter on all 50: 45.7 ms',
  },
  {
    value: '0.17',
    unit: 'MB',
    label: 'Heap growth over 3,500 mounts',
    caveat: '0 DOM nodes left behind',
  },
  {
    value: '4.69',
    unit: 'ms',
    label: 'LTTB: 1,000,000 → 2,000 points',
    caveat: 'Line hit test at 1,000,000 points: about 0.3 µs',
  },
];

function FigureTile({ figure, note }: { figure: Figure; note: { n: number; target: string } }) {
  return (
    <Stat
      className="rounded-lg border border-border bg-surface p-5 shadow-edge light:shadow-sm"
      value={figure.value}
      unit={figure.unit}
      label={figure.label}
      caveat={
        <>
          {figure.caveat}
          <Ref n={note.n} target={note.target} />
        </>
      }
    />
  );
}

export function Performance() {
  return (
    <Section
      id="performance"
      eyebrow="Performance"
      title="Measured, with the conditions attached"
      description="Bundle sizes come from the size benchmark, runtime numbers from the benchmark report in the repository. Absolute numbers depend on the machine. No comparison with other libraries is claimed."
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="flex flex-col gap-4">
          <h3 className="text-h4 text-fg">Bundle size, min + gzip</h3>
          {SIZE_FIGURES.map((figure) => (
            <FigureTile key={figure.label} figure={figure} note={{ n: 1, target: 'note-size' }} />
          ))}
        </div>
        <div className="chart-surface flex min-w-0 flex-col rounded-lg border border-border bg-surface p-4 shadow-edge sm:p-5 light:shadow-sm lg:mt-10">
          <p className="text-sm font-semibold text-fg">By import</p>
          <p className="mt-1 text-caption text-fg-secondary">
            Measured data, charted with <span className="font-mono">HorizontalBarChart</span>
            <Ref n={1} target="note-size" />
          </p>
          {/*
           * The library sizes the label column from an estimate of the text width;
           * with this site's font the longest label can run a few pixels past it.
           * Let the labels draw into the card's padding instead of being clipped.
           */}
          <div className="chart-slot -mx-2 mt-3 flex-1 px-2 [&_svg]:overflow-visible">
            <HorizontalBarChart
              data={BUNDLE_SIZES}
              xKey="scenario"
              yKey="kb"
              label="min + gzip"
              valueFormatter={kb}
              yAxis={{ format: (v) => `${v} KB`, tickCount: 4 }}
              xAxis={{ maxLabelWidth: 170 }}
              height={300}
              initialWidth={630}
              animation={false}
              title="Bundle size by import in kilobytes, minified and gzipped"
              description="Measured consumer builds with React external, from benchmarks/size.json."
            />
          </div>
        </div>
      </div>

      <h3 className="mt-14 text-h4 text-fg">Runtime</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {RUNTIME_FIGURES.map((figure) => (
          <FigureTile key={figure.label} figure={figure} note={{ n: 2, target: 'note-runtime' }} />
        ))}
      </div>

      <ol className="mt-8 flex flex-col gap-2 border-t border-border pt-5 text-caption text-fg-tertiary">
        <li id="note-size">
          [1] Consumer build, minified and gzipped, React external. Source:{' '}
          <TextLink href={LINKS.sizeJson} external variant="subtle" className="font-mono">
            benchmarks/size.json
          </TextLink>
          . The README lists older figures (36.5 KB and 69.9 KB); the size benchmark is newer.
        </li>
        <li id="note-runtime">
          [2] {BENCH_CONDITIONS}. Source:{' '}
          <TextLink href={LINKS.benchReport} external variant="subtle" className="font-mono">
            benchmarks/results/REPORT.md
          </TextLink>
          . No comparison with other libraries is claimed.
        </li>
      </ol>
    </Section>
  );
}
