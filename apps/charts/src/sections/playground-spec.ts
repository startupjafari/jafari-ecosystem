/**
 * Playground model: the selected options become an ordered list of props.
 * The live preview spreads exactly these props, and the code snippet is printed
 * from the same list, so the two can never disagree.
 */
import {
  cohort,
  daily,
  devices,
  funnel,
  makeSignal,
  monthly,
  prng,
  skills,
  sources,
} from '../data/sample';

export type Kind =
  | 'line'
  | 'area'
  | 'bar'
  | 'horizontalBar'
  | 'groupedBar'
  | 'stackedBar'
  | 'stackedArea'
  | 'combo'
  | 'scatter'
  | 'pie'
  | 'donut'
  | 'radar'
  | 'funnel';

export type DatasetId =
  'monthly' | 'daily' | 'signal' | 'cohort' | 'cloud' | 'devices' | 'sources' | 'skills' | 'funnel';

export type Renderer = 'svg' | 'canvas' | 'auto';
export type Curve = 'monotone' | 'linear' | 'step';
export type Stack = 'none' | 'absolute' | 'percent';
export type ThemeChoice = 'auto' | 'light' | 'dark';

export interface Options {
  kind: Kind;
  dataset: DatasetId;
  renderer: Renderer;
  curve: Curve;
  stack: Stack;
  legend: boolean;
  grid: boolean;
  tooltip: boolean;
  animation: boolean;
  height: number;
  theme: ThemeChoice;
}

type Family = 'cartesian' | 'scatter' | 'pie' | 'radar' | 'funnel';

export interface KindInfo {
  label: string;
  component: string;
  family: Family;
  datasets: readonly DatasetId[];
}

export const KINDS: Readonly<Record<Kind, KindInfo>> = {
  line: {
    label: 'Line',
    component: 'LineChart',
    family: 'cartesian',
    datasets: ['monthly', 'daily', 'signal'],
  },
  area: {
    label: 'Area',
    component: 'AreaChart',
    family: 'cartesian',
    datasets: ['monthly', 'daily', 'signal'],
  },
  bar: { label: 'Bar', component: 'BarChart', family: 'cartesian', datasets: ['monthly', 'daily'] },
  horizontalBar: {
    label: 'Horizontal bar',
    component: 'HorizontalBarChart',
    family: 'cartesian',
    datasets: ['monthly'],
  },
  groupedBar: {
    label: 'Grouped bar',
    component: 'GroupedBarChart',
    family: 'cartesian',
    datasets: ['monthly'],
  },
  stackedBar: {
    label: 'Stacked bar',
    component: 'StackedBarChart',
    family: 'cartesian',
    datasets: ['monthly', 'daily'],
  },
  stackedArea: {
    label: 'Stacked area',
    component: 'StackedAreaChart',
    family: 'cartesian',
    datasets: ['daily', 'monthly'],
  },
  combo: {
    label: 'Combo',
    component: 'ComboChart',
    family: 'cartesian',
    datasets: ['monthly', 'daily'],
  },
  scatter: {
    label: 'Scatter',
    component: 'ScatterChart',
    family: 'scatter',
    datasets: ['cohort', 'cloud'],
  },
  pie: { label: 'Pie', component: 'PieChart', family: 'pie', datasets: ['devices', 'sources'] },
  donut: {
    label: 'Donut',
    component: 'DonutChart',
    family: 'pie',
    datasets: ['devices', 'sources'],
  },
  radar: { label: 'Radar', component: 'RadarChart', family: 'radar', datasets: ['skills'] },
  funnel: { label: 'Funnel', component: 'FunnelChart', family: 'funnel', datasets: ['funnel'] },
};

export const KIND_ORDER = Object.keys(KINDS) as Kind[];

/* ------------------------------------------------------------- datasets -- */

export interface CloudRow {
  x: number;
  y: number;
  cluster: string;
}

/** 100,000 points in three Gaussian clusters; generated in the browser on demand. */
function makeCloud(count: number): CloudRow[] {
  const rnd = prng(99);
  const centres = [
    { name: 'A', x: 32, y: 40, s: 9 },
    { name: 'B', x: 64, y: 66, s: 11 },
    { name: 'C', x: 72, y: 28, s: 7 },
  ];
  const rows: CloudRow[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const c = centres[i % 3]!;
    const r = Math.sqrt(-2 * Math.log(rnd() || 1e-9));
    const a = 2 * Math.PI * rnd();
    rows[i] = {
      x: Math.round((c.x + r * Math.cos(a) * c.s) * 100) / 100,
      y: Math.round((c.y + r * Math.sin(a) * c.s) * 100) / 100,
      cluster: c.name,
    };
  }
  return rows;
}

const cache = new Map<DatasetId, readonly object[]>();
function lazy(id: DatasetId, make: () => readonly object[]): () => readonly object[] {
  return () => {
    let rows = cache.get(id);
    if (!rows) {
      rows = make();
      cache.set(id, rows);
    }
    return rows;
  };
}

export interface Dataset {
  label: string;
  /** Variable name in the generated code. */
  name: string;
  /** Row type, printed in the generated code. */
  type: string;
  rows: () => readonly object[];
  count: number;
  title: string;
}

export const DATASETS: Readonly<Record<DatasetId, Dataset>> = {
  monthly: {
    label: 'Monthly revenue · 12 rows',
    name: 'monthly',
    type: '{ month: string; revenue: number; costs: number; profit: number; average: number }',
    rows: () => monthly,
    count: monthly.length,
    title: 'Monthly revenue and costs, sample data',
  },
  daily: {
    label: 'Daily sessions · 90 rows',
    name: 'daily',
    type: '{ date: string; web: number; ios: number; android: number }',
    rows: lazy('daily', () =>
      daily.map(({ date, web, ios, android }) => ({ date, web, ios, android })),
    ),
    count: daily.length,
    title: 'Daily sessions by platform, sample data',
  },
  signal: {
    label: 'Signal · 5,000 rows',
    name: 'signal',
    type: '{ t: number; value: number }',
    rows: lazy('signal', () => makeSignal(5000, 11)),
    count: 5000,
    title: 'Signal with 5,000 samples, sample data',
  },
  cohort: {
    label: 'Cohort · 120 points',
    name: 'cohort',
    type: '{ hours: number; grade: number; faculty: string; credits: number }',
    rows: () => cohort,
    count: cohort.length,
    title: 'Study hours and average grade, sample data',
  },
  cloud: {
    label: 'Clusters · 100,000 points',
    name: 'points',
    type: '{ x: number; y: number; cluster: string }',
    rows: lazy('cloud', () => makeCloud(100_000)),
    count: 100_000,
    title: '100,000 points in three clusters, sample data',
  },
  devices: {
    label: 'Devices · 3 slices',
    name: 'devices',
    type: '{ device: string; share: number }',
    rows: () => devices,
    count: devices.length,
    title: 'Sessions by device, sample data',
  },
  sources: {
    label: 'Traffic sources · 6 slices',
    name: 'sources',
    type: '{ source: string; visits: number }',
    rows: () => sources,
    count: sources.length,
    title: 'Visits by traffic source, sample data',
  },
  skills: {
    label: 'Campus survey · 6 metrics',
    name: 'survey',
    type: '{ metric: string; north: number; south: number }',
    rows: () => skills,
    count: skills.length,
    title: 'Survey scores of two campuses, sample data',
  },
  funnel: {
    label: 'Enrolment funnel · 5 stages',
    name: 'stages',
    type: '{ stage: string; count: number }',
    rows: () => funnel,
    count: funnel.length,
    title: 'Enrolment funnel, sample data',
  },
};

/* ---------------------------------------------------------- applicability -- */

export const DEFAULTS: Options = {
  kind: 'area',
  dataset: 'daily',
  renderer: 'svg',
  curve: 'monotone',
  stack: 'none',
  legend: true,
  grid: true,
  tooltip: true,
  animation: true,
  height: 320,
  theme: 'auto',
};

export const has = {
  renderer: (k: Kind) => KINDS[k].family === 'cartesian' || KINDS[k].family === 'scatter',
  curve: (k: Kind) => k === 'line' || k === 'area' || k === 'stackedArea' || k === 'combo',
  stack: (k: Kind) => k === 'bar' || k === 'stackedBar' || k === 'stackedArea',
  /** `none` is only an option for BarChart's `stacked` prop. */
  stackNone: (k: Kind) => k === 'bar',
  legend: (k: Kind) => k !== 'funnel',
  grid: (k: Kind) => KINDS[k].family === 'cartesian' || KINDS[k].family === 'scatter',
};

/** Keeps options valid when the chart type changes. */
export function normalise(options: Options): Options {
  const info = KINDS[options.kind];
  const dataset = info.datasets.includes(options.dataset) ? options.dataset : info.datasets[0]!;
  const stack =
    has.stack(options.kind) && !has.stackNone(options.kind) && options.stack === 'none'
      ? 'absolute'
      : options.stack;
  return { ...options, dataset, stack };
}

/* ----------------------------------------------------------------- props -- */

type Value = string | number | boolean | readonly Record<string, string | number>[];

export interface PropEntry {
  name: string;
  /** Runtime value passed to the preview. */
  value: unknown;
  /** Source text for the snippet; computed from `value` unless given. */
  code?: string;
}

const SERIES: Record<'monthly' | 'daily', readonly { key: string; label: string }[]> = {
  monthly: [
    { key: 'revenue', label: 'Revenue' },
    { key: 'costs', label: 'Costs' },
    { key: 'profit', label: 'Profit' },
  ],
  daily: [
    { key: 'web', label: 'Web' },
    { key: 'ios', label: 'iOS' },
    { key: 'android', label: 'Android' },
  ],
};

function cartesianData(kind: Kind, dataset: DatasetId): PropEntry[] {
  if (dataset === 'signal') {
    return [
      { name: 'xKey', value: 't' },
      { name: 'yKey', value: 'value' },
      { name: 'label', value: 'Signal' },
    ];
  }
  const id = dataset === 'daily' ? 'daily' : 'monthly';
  const xKey = id === 'daily' ? 'date' : 'month';
  let series: readonly Record<string, string>[] = SERIES[id];
  if (kind === 'combo') {
    series =
      id === 'monthly'
        ? [
            { key: 'revenue', label: 'Revenue', type: 'bar' },
            { key: 'average', label: '3-month average', type: 'line' },
          ]
        : [
            { key: 'web', label: 'Web', type: 'bar' },
            { key: 'ios', label: 'iOS', type: 'line' },
            { key: 'android', label: 'Android', type: 'line' },
          ];
  } else if (kind === 'groupedBar' || kind === 'horizontalBar') {
    series = SERIES.monthly.slice(0, 2);
  }
  return [
    { name: 'xKey', value: xKey },
    { name: 'series', value: series },
  ];
}

export function buildProps(options: Options): PropEntry[] {
  const { kind, dataset } = options;
  const info = KINDS[kind];
  const data = DATASETS[dataset];
  const entries: PropEntry[] = [{ name: 'data', value: data.rows(), code: `data={${data.name}}` }];

  switch (info.family) {
    case 'cartesian':
      entries.push(...cartesianData(kind, dataset));
      break;
    case 'scatter':
      if (dataset === 'cloud') {
        entries.push(
          { name: 'xKey', value: 'x' },
          { name: 'yKey', value: 'y' },
          { name: 'groupKey', value: 'cluster' },
        );
      } else {
        entries.push(
          { name: 'xKey', value: 'hours' },
          { name: 'yKey', value: 'grade' },
          { name: 'groupKey', value: 'faculty' },
          { name: 'sizeKey', value: 'credits' },
          { name: 'xLabel', value: 'Study hours / week' },
          { name: 'yLabel', value: 'Average grade' },
        );
      }
      break;
    case 'pie':
      entries.push(
        dataset === 'devices'
          ? { name: 'labelKey', value: 'device' }
          : { name: 'labelKey', value: 'source' },
        dataset === 'devices'
          ? { name: 'valueKey', value: 'share' }
          : { name: 'valueKey', value: 'visits' },
      );
      break;
    case 'radar':
      entries.push(
        { name: 'labelKey', value: 'metric' },
        {
          name: 'series',
          value: [
            { key: 'north', label: 'North' },
            { key: 'south', label: 'South' },
          ],
        },
        { name: 'max', value: 100 },
      );
      break;
    case 'funnel':
      entries.push({ name: 'labelKey', value: 'stage' }, { name: 'valueKey', value: 'count' });
      break;
  }

  if (has.curve(kind) && options.curve !== 'monotone')
    entries.push({ name: 'curve', value: options.curve });
  if (has.stack(kind)) {
    if (kind === 'bar') {
      if (options.stack === 'absolute') entries.push({ name: 'stacked', value: true });
      if (options.stack === 'percent') entries.push({ name: 'stacked', value: 'percent' });
    } else if (options.stack === 'percent') {
      entries.push({ name: 'mode', value: 'percent' });
    }
  }
  if (has.renderer(kind) && options.renderer !== 'svg')
    entries.push({ name: 'renderer', value: options.renderer });
  if (has.legend(kind) && !options.legend) entries.push({ name: 'legend', value: false });
  if (has.grid(kind) && !options.grid) entries.push({ name: 'grid', value: false });
  if (!options.tooltip) entries.push({ name: 'tooltip', value: false });
  if (!options.animation) entries.push({ name: 'animation', value: false });
  if (options.theme !== 'auto') entries.push({ name: 'theme', value: options.theme });
  entries.push({ name: 'height', value: options.height });
  entries.push({ name: 'title', value: data.title });
  return entries;
}

export function toProps(entries: readonly PropEntry[]): Record<string, unknown> {
  return Object.fromEntries(entries.map((entry) => [entry.name, entry.value]));
}

/* ------------------------------------------------------------------ code -- */

const quote = (value: string) => `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

function literal(value: Value, indent: string): string {
  if (typeof value === 'string') return quote(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  const items = value.map((item) => {
    const fields = Object.entries(item).map(
      ([k, v]) => `${k}: ${typeof v === 'string' ? quote(v) : String(v)}`,
    );
    return `${indent}  { ${fields.join(', ')} },`;
  });
  return `[\n${items.join('\n')}\n${indent}]`;
}

function attribute(entry: PropEntry, indent: string): string {
  if (entry.code) return entry.code;
  const { name, value } = entry;
  if (typeof value === 'string') return `${name}="${value.replace(/"/g, '&quot;')}"`;
  if (value === true) return name;
  if (typeof value === 'number' || typeof value === 'boolean') return `${name}={${value}}`;
  return `${name}={${literal(value as Value, indent)}}`;
}

export function toCode(options: Options, entries: readonly PropEntry[]): string {
  const info = KINDS[options.kind];
  const data = DATASETS[options.dataset];
  const indent = '      ';
  const attrs = entries.map((entry) => `${indent}${attribute(entry, indent)}`).join('\n');
  return [
    `import { ${info.component} } from '@startupjafari/charts';`,
    `import { ${data.name} } from './data';`,
    `// ${data.name}: ${data.type}[] (${data.count.toLocaleString('en-US')} rows)`,
    '',
    'export function Chart() {',
    '  return (',
    `    <${info.component}`,
    attrs,
    '    />',
    '  );',
    '}',
  ].join('\n');
}
