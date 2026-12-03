/**
 * Sample data for the live charts on this site. Everything here is generated,
 * not measured: it exists to show what the library draws.
 *
 * Determinism rules (the server HTML and the hydrated client must match):
 * - one seeded PRNG per dataset, no Math.random / Date.now;
 * - dates are ISO day strings built in UTC (no time zone involved), and daily
 *   series stay inside June–August so no daylight-saving change falls inside the
 *   range in any time zone;
 * - values are rounded, so the last bits of floating-point maths never show.
 */

/** Mulberry32: small, fast, seedable; identical results in every JS engine. */
export function prng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value: number, digits = 0) => {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
};

/** "2025-06-01" for (2025, 5, 1); built in UTC so the string never depends on the time zone. */
export function isoDay(year: number, month0: number, day: number): string {
  return new Date(Date.UTC(year, month0, day)).toISOString().slice(0, 10);
}

/* ------------------------------------------------------------- daily -- */

export interface DailyRow {
  date: string;
  web: number;
  ios: number;
  android: number;
  free: number;
  pro: number;
  /** Requests per minute (daily average). */
  rpm: number;
  /** p95 latency, ms. */
  p95: number;
  /** Error rate, %. */
  errors: number;
  /** Active users. */
  active: number;
}

/** 90 days, 1 June – 29 August 2025 (sample data). */
export const daily: DailyRow[] = (() => {
  const rnd = prng(20250601);
  const rows: DailyRow[] = [];
  let drift = 0;
  for (let i = 0; i < 90; i++) {
    // 1 June 2025 is a Sunday: day-of-week 0.
    const dow = i % 7;
    const weekend = dow === 0 || dow === 6;
    const wave = Math.sin((i / 90) * Math.PI * 2.2);
    drift += (rnd() - 0.45) * 14;
    const noise = () => (rnd() - 0.5) * 2;
    const web = 4200 + i * 19 + wave * 260 + (weekend ? -820 : 0) + noise() * 180;
    const ios = 2500 + i * 24 + wave * 140 + (weekend ? 320 : 0) + noise() * 150;
    const android = 1900 + i * 15 + wave * 120 + (weekend ? 240 : 0) + noise() * 130;
    const rpm = 1180 + i * 9.5 + drift + wave * 90 + (weekend ? -210 : 0) + noise() * 40;
    const spike = i === 23 || i === 61 ? 64 : 0;
    rows.push({
      date: isoDay(2025, 5, 1 + i),
      web: round(web),
      ios: round(ios),
      android: round(android),
      free: round(140 + i * 1.1 + (weekend ? -38 : 0) + noise() * 18),
      pro: round(22 + i * 0.32 + (weekend ? -6 : 0) + noise() * 5),
      rpm: round(rpm),
      p95: round(148 - i * 0.28 + (weekend ? -9 : 0) + noise() * 7 + spike),
      errors: round(0.42 - i * 0.0019 + (spike ? 0.35 : 0) + noise() * 0.05, 2),
      active: round(8200 + i * 61 + wave * 300 + (weekend ? -1400 : 0) + noise() * 220),
    });
  }
  return rows;
})();

/* ------------------------------------------------------------ monthly -- */

export interface MonthlyRow {
  month: string;
  revenue: number;
  costs: number;
  profit: number;
  average: number;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Twelve months of revenue and costs, thousands (sample data). */
export const monthly: MonthlyRow[] = (() => {
  const rnd = prng(12);
  const revenue = MONTHS.map((_, i) => round(118 + i * 7.4 + Math.sin(i / 1.7) * 9 + rnd() * 10));
  return MONTHS.map((month, i) => {
    const costs = round(84 + i * 2.6 + rnd() * 9);
    const window = revenue.slice(Math.max(0, i - 2), i + 1);
    return {
      month,
      revenue: revenue[i]!,
      costs,
      profit: revenue[i]! - costs,
      average: round(window.reduce((a, b) => a + b, 0) / window.length, 1),
    };
  });
})();

/* --------------------------------------------------- large line series -- */

export interface SignalRow {
  /** Seconds. */
  t: number;
  value: number;
}

/**
 * A long sensor-like signal: slow waves, faster ripples, a random walk and a
 * few bursts. `count` samples at 100 Hz.
 */
export function makeSignal(count: number, seed = 7): SignalRow[] {
  const rnd = prng(seed);
  const rows: SignalRow[] = new Array(count);
  let walk = 0;
  for (let i = 0; i < count; i++) {
    const t = i / 100;
    walk += (rnd() - 0.5) * 0.35;
    walk *= 0.9995;
    const burst = i % 23_000 < 400 ? Math.sin((i % 23_000) / 30) * 9 : 0;
    const v =
      50 +
      16 * Math.sin((2 * Math.PI * t) / 240) +
      7 * Math.sin((2 * Math.PI * t) / 37) +
      2.5 * Math.sin((2 * Math.PI * t) / 5.3) +
      walk +
      burst +
      (rnd() - 0.5) * 4;
    rows[i] = { t: round(t, 2), value: round(v, 2) };
  }
  return rows;
}

export const SIGNAL_POINTS = 100_000;

/* -------------------------------------------------------------- small -- */

/** 30 days of June 2025 (sample data). */
export const june = daily.slice(0, 30);

export const registrations = [
  { month: 'Mar', students: 120, teachers: 30, admins: 4 },
  { month: 'Apr', students: 164, teachers: 26, admins: 6 },
  { month: 'May', students: 142, teachers: 34, admins: 3 },
  { month: 'Jun', students: 198, teachers: 41, admins: 7 },
  { month: 'Jul', students: 176, teachers: 29, admins: 5 },
  { month: 'Aug', students: 231, teachers: 47, admins: 9 },
];

export const regions = [
  { region: 'eu-central', ms: 38 },
  { region: 'us-east', ms: 54 },
  { region: 'ap-south', ms: 97 },
  { region: 'sa-east', ms: 121 },
  { region: 'af-south', ms: 146 },
];

export const quarters = [
  { quarter: 'Q1', y2024: 84, y2025: 102 },
  { quarter: 'Q2', y2024: 91, y2025: 118 },
  { quarter: 'Q3', y2024: 77, y2025: 109 },
  { quarter: 'Q4', y2024: 112, y2025: 131 },
];

export const devices = [
  { device: 'Mobile', share: 58 },
  { device: 'Desktop', share: 34 },
  { device: 'Tablet', share: 8 },
];

export const roles = [
  { role: 'Students', count: 18420 },
  { role: 'Teachers', count: 1240 },
  { role: 'Staff', count: 610 },
  { role: 'Admins', count: 96 },
];

export const sources = [
  { source: 'Search', visits: 4120 },
  { source: 'Direct', visits: 2870 },
  { source: 'Referral', visits: 1460 },
  { source: 'Social', visits: 980 },
  { source: 'Email', visits: 640 },
  { source: 'Other', visits: 310 },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];

/** Sessions by weekday and hour, long format (sample data). */
export const weekHeat = (() => {
  const rnd = prng(31);
  return DAYS.flatMap((day, d) =>
    HOURS.map((hour, h) => {
      const peak = Math.exp(-((h - 2.6) ** 2) / 3.2);
      const weekend = d >= 5 ? 0.45 : 1;
      return { day, hour, sessions: round((40 + 160 * peak) * weekend + rnd() * 24) };
    }),
  );
})();

export const skills = [
  { metric: 'Teaching', north: 86, south: 74 },
  { metric: 'Research', north: 72, south: 81 },
  { metric: 'Facilities', north: 64, south: 78 },
  { metric: 'Support', north: 79, south: 66 },
  { metric: 'Outcomes', north: 83, south: 72 },
  { metric: 'Community', north: 70, south: 84 },
];

export interface CohortRow {
  hours: number;
  grade: number;
  faculty: string;
  credits: number;
}

/** 120 students: study hours vs average grade (sample data). */
export const cohort: CohortRow[] = (() => {
  const rnd = prng(404);
  const faculties = ['Engineering', 'Science', 'Arts'];
  return Array.from({ length: 120 }, (_, i) => {
    const faculty = faculties[i % 3]!;
    const hours = round(3 + rnd() * 27, 1);
    const offset = i % 3 === 0 ? -4 : i % 3 === 1 ? 2 : 5;
    const grade = round(Math.min(99, 52 + hours * 1.25 + offset + (rnd() - 0.5) * 16), 1);
    return { hours, grade, faculty, credits: 12 + Math.floor(rnd() * 25) };
  });
})();

export const funnel = [
  { stage: 'Visitors', count: 48200 },
  { stage: 'Sign-ups', count: 16900 },
  { stage: 'Activated', count: 9400 },
  { stage: 'Applied', count: 5710 },
  { stage: 'Enrolled', count: 3980 },
];

export const budget = [
  {
    name: 'Academic',
    children: [
      { name: 'Salaries', value: 410 },
      { name: 'Labs', value: 92 },
      { name: 'Library', value: 38 },
    ],
  },
  {
    name: 'Operations',
    children: [
      { name: 'Buildings', value: 148 },
      { name: 'IT', value: 76 },
      { name: 'Security', value: 24 },
    ],
  },
  {
    name: 'Students',
    children: [
      { name: 'Grants', value: 118 },
      { name: 'Housing', value: 64 },
    ],
  },
];

export const cashflow = [
  { step: 'Opening', value: 120 },
  { step: 'Sales', value: 86 },
  { step: 'Services', value: 34 },
  { step: 'Payroll', value: -72 },
  { step: 'Hosting', value: -18 },
  { step: 'Tax', value: -21 },
  { step: 'Closing', value: 0, total: true },
];

/** Daily logins for 2025 (sample data). Calendar cells are day-based, so no time-zone effect. */
export const logins = (() => {
  const rnd = prng(2025);
  const rows: { date: string; logins: number }[] = [];
  for (let i = 0; i < 365; i++) {
    const date = isoDay(2025, 0, 1 + i);
    // 1 January 2025 is a Wednesday.
    const dow = (i + 3) % 7;
    const weekend = dow === 0 || dow === 6;
    const term = i < 150 || i > 245 ? 1 : 0.35;
    const base = (weekend ? 6 : 28) * term + rnd() * 14;
    rows.push({ date, logins: rnd() < 0.05 ? 0 : round(base) });
  }
  return rows;
})();

/** Traffic sources per day in July 2025, for stacked areas (sample data). */
export const channels = daily.slice(30, 61).map((row, i) => ({
  date: row.date,
  organic: round(row.web * 0.52 + Math.sin(i / 3) * 90),
  direct: round(row.web * 0.3 + Math.cos(i / 4) * 60),
  referral: round(row.web * 0.18 + Math.sin(i / 5 + 1) * 40),
}));
