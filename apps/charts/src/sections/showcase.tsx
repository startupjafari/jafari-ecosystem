import { Button, Kbd, Section } from '@jafari/design-system';
import { AreaChart, ChartReferenceLine, LineChart, StackedBarChart } from '@startupjafari/charts';
import { useMemo, useState } from 'react';
import { ChartCard, SampleBadge } from '../components/chart-card';
import { formatInt } from '../data/format';
import { daily, makeSignal, SIGNAL_POINTS } from '../data/sample';

const SESSIONS = [
  { key: 'web', label: 'Web' },
  { key: 'ios', label: 'iOS' },
  { key: 'android', label: 'Android' },
] as const;

const SIGNUPS = [
  { key: 'free', label: 'Free plan' },
  { key: 'pro', label: 'Pro plan' },
] as const;

const ms = (value: number) => `${formatInt(value)} ms`;
const seconds = (value: number | string) => `${Number(value).toFixed(0)} s`;
const secondsPrecise = (value: number | string | Date) => `${Number(value).toFixed(2)} s`;

/** Number of samples (100 Hz) whose time falls inside [from, to] seconds. */
function visibleCount(domain: readonly [number, number] | null): number {
  if (!domain) return SIGNAL_POINTS;
  const from = Math.max(0, Math.ceil(domain[0] * 100));
  const to = Math.min(SIGNAL_POINTS - 1, Math.floor(domain[1] * 100));
  return Math.max(0, to - from + 1);
}

function LargeSeries() {
  // Generated once per page view; deterministic, so the server HTML matches.
  const signal = useMemo(() => makeSignal(SIGNAL_POINTS), []);
  const [domain, setDomain] = useState<readonly [number, number] | null>(null);
  const count = visibleCount(domain);
  const range = domain
    ? `${domain[0].toFixed(1)}–${domain[1].toFixed(1)} s`
    : `0–${(SIGNAL_POINTS / 100).toFixed(0)} s`;

  return (
    <ChartCard
      className="mt-4"
      title="100,000 points in one line chart"
      code={'<LineChart zoom brush />'}
      description="LTTB downsampling keeps about two points per pixel, so the DOM stays small at any data size. Zoom in and the detail comes back from the full series."
      aside={
        <div className="hidden items-center gap-2 sm:flex">
          <SampleBadge />
        </div>
      }
      footer={
        <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span aria-live="polite">
            Visible {range} · {formatInt(count)} of {formatInt(SIGNAL_POINTS)} points
          </span>
          <span>Ctrl/⌘ + wheel or pinch to zoom · drag to select · Shift + drag to pan</span>
        </span>
      }
    >
      <div className="mb-2 flex justify-end sm:hidden">
        <SampleBadge />
      </div>
      <LineChart
        data={signal}
        xKey="t"
        yKey="value"
        label="Signal"
        height={300}
        initialWidth={1100}
        curve="linear"
        zoom
        brush
        xDomain={domain}
        onXDomainChange={setDomain}
        xAxis={{ format: seconds }}
        xFormatter={secondsPrecise}
        grid={{ horizontal: true, vertical: true }}
        title="Signal with 100,000 samples, sample data"
        description="Generated sensor-like signal sampled at 100 Hz for 1,000 seconds."
      />
      {domain ? (
        <div className="mt-2 flex justify-end">
          <Button size="sm" variant="secondary" onClick={() => setDomain(null)}>
            Show all 100,000 points
          </Button>
        </div>
      ) : null}
    </ChartCard>
  );
}

const SHORTCUTS: readonly { keys: readonly string[]; label: string }[] = [
  { keys: ['Tab'], label: 'Focus a chart' },
  { keys: ['←', '→', '↑', '↓'], label: 'Explore the data points' },
  { keys: ['Enter'], label: 'Activate the point (onClick)' },
  { keys: ['+', '−', '0'], label: 'Zoom in, out, reset' },
  { keys: ['Shift', '← →'], label: 'Pan a zoomed chart' },
  { keys: ['Ctrl/⌘', 'wheel'], label: 'Zoom with the pointer' },
];

export function Showcase() {
  return (
    <Section
      id="showcase"
      eyebrow="Live showcase"
      title="One interaction model, every chart"
      description="Charts with the same syncId share the crosshair and the tooltip. Legend items are buttons that toggle their series. Every chart can be explored with the keyboard, and values are announced to screen readers."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          className="lg:col-span-2"
          title="Sessions by platform"
          code={'<LineChart syncId="showcase" />'}
          aside={<SampleBadge />}
        >
          <LineChart
            data={daily}
            xKey="date"
            series={SESSIONS}
            height={280}
            initialWidth={1100}
            syncId="showcase"
            valueFormatter={(v) => formatInt(v)}
            title="Sessions by platform, sample data"
          />
        </ChartCard>
        <ChartCard title="Sign-ups by plan" code={'<StackedBarChart syncId="showcase" />'}>
          <StackedBarChart
            data={daily}
            xKey="date"
            series={SIGNUPS}
            height={220}
            initialWidth={526}
            syncId="showcase"
            barRadius={2}
            title="Daily sign-ups by plan, sample data"
          />
        </ChartCard>
        <ChartCard title="p95 latency" code={'<AreaChart syncId="showcase" />'}>
          <AreaChart
            data={daily}
            xKey="date"
            yKey="p95"
            label="p95 latency"
            color="var(--jc-series-4)"
            height={220}
            initialWidth={526}
            syncId="showcase"
            valueFormatter={ms}
            yAxis={{ format: ms, tickCount: 4 }}
            title="p95 latency in milliseconds, sample data"
          >
            <ChartReferenceLine y={150} label="Target 150 ms" />
          </AreaChart>
        </ChartCard>
      </div>

      <LargeSeries />

      <div className="mt-10 grid gap-x-8 gap-y-4 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-3">
        <h3 className="text-sm font-semibold text-fg sm:col-span-2 lg:col-span-3">
          Keyboard, on every chart
        </h3>
        {SHORTCUTS.map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-4 text-small">
            <span className="text-fg-secondary">{item.label}</span>
            <span className="flex shrink-0 items-center gap-1">
              {item.keys.map((key) => (
                <Kbd key={key}>{key}</Kbd>
              ))}
            </span>
          </div>
        ))}
      </div>
    </Section>
  );
}
