import { Button, CodeBlock, Field, Section, SegmentedControl, Select } from '@jafari/design-system';
import { Download } from '@jafari/icons';
import {
  AreaChart,
  BarChart,
  ComboChart,
  DonutChart,
  FunnelChart,
  GroupedBarChart,
  HorizontalBarChart,
  LineChart,
  PieChart,
  RadarChart,
  ScatterChart,
  StackedAreaChart,
  StackedBarChart,
} from '@startupjafari/charts';
import { useId, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { ToggleSwitch } from '../components/toggle-switch';
import { formatInt } from '../data/format';
import {
  DATASETS,
  DEFAULTS,
  KIND_ORDER,
  KINDS,
  buildProps,
  has,
  normalise,
  toCode,
  toProps,
  type Curve,
  type DatasetId,
  type Kind,
  type Options,
  type Renderer,
  type Stack,
  type ThemeChoice,
} from './playground-spec';

type AnyChart = ComponentType<Record<string, unknown>>;
const as = (component: unknown) => component as AnyChart;

const COMPONENTS: Readonly<Record<Kind, AnyChart>> = {
  line: as(LineChart),
  area: as(AreaChart),
  bar: as(BarChart),
  horizontalBar: as(HorizontalBarChart),
  groupedBar: as(GroupedBarChart),
  stackedBar: as(StackedBarChart),
  stackedArea: as(StackedAreaChart),
  combo: as(ComboChart),
  scatter: as(ScatterChart),
  pie: as(PieChart),
  donut: as(DonutChart),
  radar: as(RadarChart),
  funnel: as(FunnelChart),
};

type ExportFormat = 'png' | 'svg' | 'csv';

function Segment<T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  hint?: ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <span id={id} className="font-mono text-xs text-fg-secondary">
        {label}
      </span>
      <SegmentedControl
        aria-labelledby={id}
        options={options}
        value={value}
        onValueChange={onChange}
        size="sm"
        fullWidth
      />
      {hint ? <p className="text-caption text-fg-tertiary">{hint}</p> : null}
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Field
      label={<span className="font-mono text-xs font-normal text-fg-secondary">{label}</span>}
      layout="inline"
      className="items-center"
    >
      <ToggleSwitch checked={checked} onCheckedChange={onChange} />
    </Field>
  );
}

const RENDERERS = [
  { value: 'svg', label: 'svg' },
  { value: 'canvas', label: 'canvas' },
  { value: 'auto', label: 'auto' },
] as const satisfies readonly { value: Renderer; label: string }[];

const CURVES = [
  { value: 'monotone', label: 'monotone' },
  { value: 'linear', label: 'linear' },
  { value: 'step', label: 'step' },
] as const satisfies readonly { value: Curve; label: string }[];

const STACKS_BAR = [
  { value: 'none', label: 'none' },
  { value: 'absolute', label: 'stacked' },
  { value: 'percent', label: 'percent' },
] as const satisfies readonly { value: Stack; label: string }[];

const STACKS_MODE = [
  { value: 'absolute', label: 'absolute' },
  { value: 'percent', label: 'percent' },
] as const satisfies readonly { value: Stack; label: string }[];

const THEMES = [
  { value: 'auto', label: 'auto' },
  { value: 'light', label: 'light' },
  { value: 'dark', label: 'dark' },
] as const satisfies readonly { value: ThemeChoice; label: string }[];

const FORMATS = [
  { value: 'png', label: 'PNG' },
  { value: 'svg', label: 'SVG' },
  { value: 'csv', label: 'CSV' },
] as const satisfies readonly { value: ExportFormat; label: string }[];

export function Playground() {
  const [options, setOptions] = useState<Options>(DEFAULTS);
  const [format, setFormat] = useState<ExportFormat>('png');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const formatLabel = useId();

  const set = <K extends keyof Options>(key: K, value: Options[K]) =>
    setOptions((current) => {
      const next = normalise({ ...current, [key]: value });
      // 100,000 scatter points are slow in SVG; start them on the automatic renderer.
      if (key === 'dataset' && value === 'cloud' && next.renderer === 'svg') next.renderer = 'auto';
      return next;
    });

  const { kind, dataset } = options;
  const info = KINDS[kind];
  const data = DATASETS[dataset];
  const entries = useMemo(() => buildProps(options), [options]);
  const code = useMemo(() => toCode(options, entries), [options, entries]);
  const props = useMemo(() => toProps(entries), [entries]);
  const Chart = COMPONENTS[kind];

  async function handleExport() {
    const target = previewRef.current;
    if (!target) return;
    setBusy(true);
    setStatus('');
    try {
      // The export module is a separate 2.5 KB entry, loaded on the first click.
      const { exportChart } = await import('@startupjafari/charts/export');
      const filename = `jafari-${info.component.replace(/Chart$/, '').toLowerCase()}-chart`;
      await exportChart(target, {
        format,
        filename,
        scale: 2,
        ...(format === 'csv' ? { data: data.rows() } : {}),
      });
      setStatus(`Saved ${filename}.${format}`);
    } catch (error) {
      setStatus(`Export failed: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Section
      id="playground"
      eyebrow="Playground"
      title="Change a prop, see the chart, copy the code"
      description="The preview is the real component. The code below it is generated from the same props, so what you copy is what you see. Export uses the library’s own export module."
      tone="subtle"
    >
      <div className="grid min-w-0 overflow-hidden rounded-xl border border-border-strong bg-surface shadow-lg lg:grid-cols-[300px_minmax(0,1fr)]">
        <form
          aria-label="Chart options"
          onSubmit={(event) => event.preventDefault()}
          className="flex flex-col gap-5 border-b border-border p-5 lg:border-r lg:border-b-0"
        >
          <Field label="Chart">
            <Select
              value={kind}
              onChange={(event) => set('kind', event.target.value as Kind)}
              size="sm"
            >
              {KIND_ORDER.map((id) => (
                <option key={id} value={id}>
                  {KINDS[id].label} · {KINDS[id].component}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Dataset">
            <Select
              value={dataset}
              onChange={(event) => set('dataset', event.target.value as DatasetId)}
              size="sm"
              disabled={info.datasets.length < 2}
            >
              {info.datasets.map((id) => (
                <option key={id} value={id}>
                  {DATASETS[id].label}
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            {has.renderer(kind) ? (
              <Segment
                label="renderer"
                value={options.renderer}
                options={RENDERERS}
                onChange={(value) => set('renderer', value)}
                hint={
                  dataset === 'cloud' && options.renderer === 'svg'
                    ? 'SVG at 100,000 points is slow: 334 ms mount in the benchmark. Prefer canvas or auto.'
                    : kind === 'scatter'
                      ? 'auto switches Scatter to canvas above 75,000 points.'
                      : undefined
                }
              />
            ) : null}
            {has.curve(kind) ? (
              <Segment
                label="curve"
                value={options.curve}
                options={CURVES}
                onChange={(value) => set('curve', value)}
              />
            ) : null}
            {has.stack(kind) ? (
              <Segment
                label={kind === 'bar' ? 'stacked' : 'mode'}
                value={options.stack}
                options={has.stackNone(kind) ? STACKS_BAR : STACKS_MODE}
                onChange={(value) => set('stack', value)}
              />
            ) : null}
            <Segment
              label="theme"
              value={options.theme}
              options={THEMES}
              onChange={(value) => set('theme', value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="playground-height"
              className="flex items-center justify-between font-mono text-xs text-fg-secondary"
            >
              <span>height</span>
              <span className="text-fg tnum">{options.height}</span>
            </label>
            <input
              id="playground-height"
              type="range"
              className="range-input"
              min={200}
              max={480}
              step={20}
              value={options.height}
              onChange={(event) => set('height', Number(event.target.value))}
            />
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-border pt-5">
            {has.legend(kind) ? (
              <Toggle label="legend" checked={options.legend} onChange={(v) => set('legend', v)} />
            ) : null}
            {has.grid(kind) ? (
              <Toggle label="grid" checked={options.grid} onChange={(v) => set('grid', v)} />
            ) : null}
            <Toggle label="tooltip" checked={options.tooltip} onChange={(v) => set('tooltip', v)} />
            <Toggle
              label="animation"
              checked={options.animation}
              onChange={(v) => set('animation', v)}
            />
          </div>
        </form>

        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-2.5 sm:px-5">
            <p className="min-w-0 truncate font-mono text-xs text-fg-secondary">
              <span className="text-accent-text">{`<${info.component}>`}</span> ·{' '}
              {formatInt(data.count)} rows · sample data
            </p>
            <div className="flex items-center gap-2">
              <span id={formatLabel} className="sr-only">
                Export format
              </span>
              <SegmentedControl
                aria-labelledby={formatLabel}
                options={FORMATS}
                value={format}
                onValueChange={setFormat}
                size="sm"
              />
              <Button size="sm" variant="secondary" onClick={handleExport} loading={busy}>
                {busy ? null : <Download aria-hidden="true" />}
                Export
              </Button>
            </div>
          </div>
          <div
            ref={previewRef}
            data-theme={options.theme === 'auto' ? undefined : options.theme}
            className="chart-surface chart-slot bg-surface p-3 sm:p-5"
          >
            <Chart key={kind} {...props} />
          </div>
          <p
            role="status"
            aria-live="polite"
            className="min-h-0 px-5 text-caption text-fg-tertiary empty:hidden"
          >
            {status}
          </p>
          <div className="mt-auto border-t border-border">
            <CodeBlock
              code={code}
              language="tsx"
              filename="Chart.tsx"
              className="rounded-none border-0"
              preClassName="max-h-[480px]"
            />
          </div>
        </div>
      </div>
    </Section>
  );
}
