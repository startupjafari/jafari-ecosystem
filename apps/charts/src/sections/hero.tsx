import { Badge, Button, Container, StatusBadge, cn } from '@jafari/design-system';
import { ArrowRight, Github } from '@jafari/icons';
import { PRODUCTS } from '@jafari/shared-utils';
import { AreaChart, ChartMarker, Sparkline, useChartCoordinates } from '@startupjafari/charts';
import { useState } from 'react';
import { SampleBadge } from '../components/chart-card';
import { InstallCommand } from '../components/install-command';
import { INSTALL, REPO } from '../data/facts';
import { daily, type DailyRow } from '../data/sample';
import { formatDay, formatInt } from '../data/format';

const LAST = daily.length - 1;
const first = daily[0]!;

/**
 * The brand motif of JAFARI Charts: the series and its latest point, drawn as
 * the square module of the Charts mark — rendered by the library itself.
 */
function LatestPoint({ row }: { row: DailyRow }) {
  const { x, y } = useChartCoordinates();
  return (
    <ChartMarker
      x={x(row.date)}
      y={y(row.rpm)}
      shape="square"
      size={10}
      color="var(--jc-series-1)"
    />
  );
}

interface Kpi {
  key: 'p95' | 'errors' | 'active';
  label: string;
  format: (row: DailyRow) => string;
  variant: 'line' | 'area' | 'bar';
}

const KPIS: readonly Kpi[] = [
  { key: 'p95', label: 'p95 latency', format: (r) => `${formatInt(r.p95)} ms`, variant: 'line' },
  {
    key: 'errors',
    label: 'Error rate',
    format: (r) => `${r.errors.toFixed(2)} %`,
    variant: 'area',
  },
  { key: 'active', label: 'Active users', format: (r) => formatInt(r.active), variant: 'line' },
];

function HeroVisual({ className }: { className?: string }) {
  const [active, setActive] = useState<number | null>(null);
  const index = active ?? LAST;
  const row = daily[index]!;
  const growth = Math.round((row.rpm / first.rpm - 1) * 100);

  return (
    <figure
      aria-labelledby="hero-visual-title"
      className={cn(
        'chart-surface m-0 flex min-w-0 flex-col overflow-hidden rounded-xl border border-border-strong bg-surface shadow-lg',
        className,
      )}
    >
      <div className="flex h-11 items-center justify-between gap-3 border-b border-border px-4">
        <p id="hero-visual-title" className="truncate font-mono text-xs text-fg-secondary">
          Service overview · 1 Jun – 29 Aug 2025
        </p>
        <SampleBadge />
      </div>

      <div className="px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <div>
            <p className="text-small text-fg-secondary">Requests per minute</p>
            <p className="mt-1 flex items-baseline gap-2.5">
              <span className="text-h2 font-semibold tracking-[-0.03em] text-fg tnum">
                {formatInt(row.rpm)}
              </span>
              <span className="text-small text-fg-secondary tnum">
                {growth >= 0 ? '+' : '−'}
                {Math.abs(growth)}% since 1 Jun
              </span>
            </p>
          </div>
          <p className="pb-1 font-mono text-xs text-fg-tertiary tnum">
            {active === null ? `Latest · ${formatDay(row.date)}` : formatDay(row.date)}
          </p>
        </div>
      </div>
      <div className="chart-slot px-2 pt-2 sm:px-3">
        <AreaChart
          data={daily}
          xKey="date"
          yKey="rpm"
          label="Requests per minute"
          height={220}
          initialWidth={600}
          syncId="hero"
          yAxis={{ tickCount: 4 }}
          xAxis={{ tickCount: 5 }}
          grid={{ horizontal: true, vertical: false }}
          onActiveIndexChange={setActive}
          title="Requests per minute, sample data"
        >
          <LatestPoint row={daily[LAST]!} />
        </AreaChart>
      </div>

      <dl className="grid grid-cols-1 border-t border-border sm:grid-cols-3 sm:divide-x sm:divide-border">
        {KPIS.map((kpi, i) => (
          <div
            key={kpi.key}
            className={cn(
              'flex min-w-0 flex-col gap-1 px-4 pt-3 pb-2 sm:px-5',
              i > 0 && 'max-sm:border-t max-sm:border-border',
            )}
          >
            <dt className="text-caption text-fg-secondary">{kpi.label}</dt>
            <dd className="text-lg font-semibold tracking-[-0.02em] text-fg tnum">
              {kpi.format(row)}
            </dd>
            <dd className="chart-slot -mx-1">
              <Sparkline
                data={daily}
                xKey="date"
                yKey={kpi.key}
                variant={kpi.variant}
                height={40}
                initialWidth={170}
                syncId="hero"
                onActiveIndexChange={setActive}
                title={`${kpi.label}, sample data`}
              />
            </dd>
          </div>
        ))}
      </dl>

      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border px-4 py-2.5 font-mono text-[11px] text-fg-tertiary sm:px-5">
        <span>
          {'<AreaChart>'} + 3 × {'<Sparkline>'} · syncId=&quot;hero&quot;
        </span>
        <span>Hover or focus a chart to scrub</span>
      </figcaption>
    </figure>
  );
}

export function Hero() {
  const status = PRODUCTS.charts.status;
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0" />
      <Container className="relative pt-12 pb-12 sm:pt-16 lg:pt-20 lg:pb-16">
        <div className="grid items-center gap-12 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-14">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge stage={status.stage} label={status.label} />
              <Badge variant="outline" mono>
                MIT
              </Badge>
              <span className="text-caption text-fg-tertiary">React 18.2+ · TypeScript</span>
            </div>
            <h1 id="hero-title" className="mt-6 text-display text-fg">
              Data, beautifully understood.
            </h1>
            <p className="mt-5 max-w-xl text-lead text-fg-secondary">
              A self-contained data visualisation library for React with its own math core, SVG and
              Canvas renderers and one consistent visual language. Twenty chart types, no
              third-party chart libraries.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" data-cta="primary">
                <a href="#get-started">
                  Get started
                  <ArrowRight aria-hidden="true" />
                </a>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <a href={REPO} target="_blank" rel="noopener noreferrer">
                  <Github aria-hidden="true" />
                  View on GitHub
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Button>
            </div>
            <InstallCommand className="mt-6 max-w-md" command={INSTALL.pnpm} />
          </div>
          <HeroVisual />
        </div>
      </Container>
    </section>
  );
}
