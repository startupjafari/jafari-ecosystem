/**
 * Sample data for the status-bar chips and the metric popover previews.
 * Deterministic (computed once at module load, identical on server and
 * client). Thresholds and formats follow the app: < 70 % green, 70–90 %
 * yellow, > 90 % red; one sample every 4 s, 15 minutes = 225 samples.
 */

export type ChipId = 'cpu' | 'ram' | 'disk' | 'load' | 'net' | 'uptime';
export type Tone = 'ok' | 'warn' | 'crit' | 'plain';

export const WARN_PCT = 70;
export const CRIT_PCT = 90;

/** Level of a percentage as the app judges it (on the rounded value). */
export function level(pct: number): Tone {
  const shown = Math.round(pct);
  if (shown > CRIT_PCT) return 'crit';
  if (shown >= WARN_PCT) return 'warn';
  return 'ok';
}

export const TONE_TEXT: Record<Tone, string> = {
  ok: 'text-success-text',
  warn: 'text-warning-text',
  crit: 'text-danger-text',
  plain: 'text-fg',
};

export const TONE_WORD: Record<Tone, string> = {
  ok: 'normal',
  warn: 'high',
  crit: 'critical',
  plain: '',
};

/** 15 minutes at one sample per 4 s. */
export const SAMPLES = 225;
/** Samples under the CPU sparkline: about a minute. */
export const SPARK_SLOTS = 16;

/** Deterministic pseudo-noise in [-1, 1]. */
function noise(i: number, seed: number): number {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function series(
  length: number,
  seed: number,
  shape: (t: number) => number,
  jitter: number,
  end: number,
): number[] {
  const out: number[] = [];
  for (let i = 0; i < length; i += 1) {
    const t = i / (length - 1);
    out.push(shape(t) + noise(i, seed) * jitter);
  }
  // Land exactly on the value the chip shows.
  out[length - 1] = end;
  return out.map((v) => Math.round(v * 100) / 100);
}

const cpu = series(
  SAMPLES,
  1,
  (t) => 27 + 9 * Math.sin(t * 9.5) + 14 * Math.exp(-((t - 0.62) ** 2) / 0.004),
  4,
  34,
);
// The last minute, shown under the CPU chip: varied enough to read at 32 px.
const CPU_LAST_MINUTE = [26, 31, 28, 35, 41, 38, 30, 27, 33, 45, 52, 44, 36, 31, 29, 34];
cpu.splice(SAMPLES - CPU_LAST_MINUTE.length, CPU_LAST_MINUTE.length, ...CPU_LAST_MINUTE);
const ram = series(SAMPLES, 2, (t) => 58.5 + 2.2 * t + 0.8 * Math.sin(t * 6), 0.4, 61);
const disk = series(SAMPLES, 3, (t) => 75.6 + 0.4 * t, 0.05, 76);
const load = series(
  SAMPLES,
  4,
  (t) => 0.36 + 0.12 * Math.sin(t * 7 + 1) + 0.2 * Math.exp(-((t - 0.63) ** 2) / 0.006),
  0.04,
  0.42,
);
const rx = series(
  SAMPLES,
  5,
  (t) => 0.9 + 0.5 * Math.sin(t * 11) + 1.1 * Math.exp(-((t - 0.62) ** 2) / 0.003),
  0.25,
  1.2,
);
const tx = series(SAMPLES, 6, (t) => 0.14 + 0.05 * Math.sin(t * 8), 0.03, 0.18);

export interface MetricSeries {
  label: string;
  values: readonly number[];
  dashed?: boolean;
}

export interface Metric {
  id: ChipId;
  /** Name in the chip menu and popover title. */
  name: string;
  /** Short label before the value; null for the network arrows. */
  label: string | null;
  value: string;
  tone: Tone;
  /** Exact numbers (the app's tooltip). */
  detail: string;
  /** What the detail adds to the visible chip, read after it by screen readers. */
  extra: string;
  /** 15-minute chart; null for uptime (a line that only climbs). */
  chart: {
    series: MetricSeries[];
    max: number;
    unit: string;
    /** Draw the 70 % / 90 % levels. */
    thresholds: boolean;
    format: (n: number) => string;
  } | null;
}

const pctFmt = (n: number) => `${Math.round(n)}%`;
const loadFmt = (n: number) => n.toFixed(2);
const rateFmt = (n: number) => (n >= 1 ? `${n.toFixed(1)} MB/s` : `${Math.round(n * 1024)} KB/s`);

export const METRICS: readonly Metric[] = [
  {
    id: 'cpu',
    name: 'CPU',
    label: 'CPU',
    value: '34%',
    tone: level(34),
    detail: '34% · 2 CPU',
    extra: '2 CPU',
    chart: {
      series: [{ label: 'CPU', values: cpu }],
      max: 100,
      unit: '%',
      thresholds: true,
      format: pctFmt,
    },
  },
  {
    id: 'ram',
    name: 'RAM',
    label: 'RAM',
    value: '61%',
    tone: level(61),
    detail: '61% · 2.3 GB of 3.8 GB',
    extra: '2.3 GB of 3.8 GB',
    chart: {
      series: [{ label: 'RAM', values: ram }],
      max: 100,
      unit: '%',
      thresholds: true,
      format: pctFmt,
    },
  },
  {
    id: 'disk',
    name: 'Disk /',
    label: 'Disk',
    value: '76%',
    tone: level(76),
    detail: '76% · 57 GB of 79 GB on /',
    extra: '57 GB of 79 GB on /, high',
    chart: {
      series: [{ label: 'Disk /', values: disk }],
      max: 100,
      unit: '%',
      thresholds: true,
      format: pctFmt,
    },
  },
  {
    id: 'load',
    name: 'Load 1m',
    label: 'Load',
    value: '0.42',
    // Judged against the CPU count: 0.42 on 2 CPUs is 21 %.
    tone: level(21),
    detail: '0.42 / 0.38 / 0.31 · 2 CPU',
    extra: '1, 5 and 15 minutes: 0.42, 0.38, 0.31 on 2 CPU',
    chart: {
      series: [{ label: 'Load 1m', values: load }],
      max: 2,
      unit: '',
      thresholds: false,
      format: loadFmt,
    },
  },
  {
    id: 'net',
    name: 'Network ↓↑',
    label: null,
    value: '↓ 1.2 MB/s ↑ 184 KB/s',
    tone: 'plain',
    detail: '↓ 1.2 MB/s · ↑ 184 KB/s',
    extra: 'in 1.2 MB/s, out 184 KB/s',
    chart: {
      series: [
        { label: '↓ in', values: rx },
        { label: '↑ out', values: tx, dashed: true },
      ],
      max: 3,
      unit: 'MB/s',
      thresholds: false,
      format: rateFmt,
    },
  },
  {
    id: 'uptime',
    name: 'Uptime',
    label: 'Uptime',
    value: '23d 3h',
    tone: 'plain',
    detail: '23 days 3 hours',
    extra: '23 days 3 hours',
    chart: null,
  },
];

export const CPU_SPARK: readonly number[] = cpu.slice(-SPARK_SLOTS);

/** The read-only top-5 the popover loads once per opening (same for every chip). */
export const TOP_COMMAND = 'ps aux --sort=-%cpu | head -6';

export const TOP_PROCESSES: readonly {
  pid: number;
  user: string;
  cpu: string;
  mem: string;
  command: string;
}[] = [
  { pid: 2214, user: 'www-data', cpu: '38.2', mem: '4.1', command: 'node /srv/app/server.js' },
  { pid: 1185, user: 'www-data', cpu: '9.6', mem: '0.6', command: 'nginx: worker process' },
  { pid: 1186, user: 'www-data', cpu: '8.9', mem: '0.6', command: 'nginx: worker process' },
  { pid: 412, user: 'root', cpu: '2.1', mem: '0.4', command: '/usr/lib/systemd/systemd-journald' },
  { pid: 3307, user: 'deploy', cpu: '0.7', mem: '0.2', command: 'sshd: deploy@pts/0' },
];

export function stats(values: readonly number[]) {
  let min = Infinity;
  let max = -Infinity;
  for (const v of values) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return { min, max, now: values[values.length - 1] ?? 0 };
}
