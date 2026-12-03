/**
 * Product facts quoted on this site. Source: documentation/products/charts.md
 * (verified against the jafari-charts repository). Do not add numbers that are
 * not in the brief.
 */
import { PRODUCTS } from '@jafari/shared-utils';

export const PACKAGE = '@startupjafari/charts';
export const VERSION = PRODUCTS.charts.status.version;
export const REPO = PRODUCTS.charts.repository;

export const LINKS = {
  repository: REPO,
  readme: PRODUCTS.charts.docs,
  changelog: `${REPO}/blob/main/CHANGELOG.md`,
  roadmap: `${REPO}/blob/main/ROADMAP.md`,
  license: `${REPO}/blob/main/LICENSE`,
  npm: 'https://www.npmjs.com/package/@startupjafari/charts',
  sizeJson: `${REPO}/blob/main/benchmarks/size.json`,
  benchReport: `${REPO}/blob/main/benchmarks/results/REPORT.md`,
} as const;

export const INSTALL = {
  pnpm: `pnpm add ${PACKAGE}`,
  npm: `npm install ${PACKAGE}`,
  yarn: `yarn add ${PACKAGE}`,
} as const;

export const CHART_GROUPS = {
  core: [
    'LineChart',
    'AreaChart',
    'BarChart',
    'HorizontalBarChart',
    'GroupedBarChart',
    'StackedBarChart',
    'PieChart',
    'DonutChart',
    'Sparkline',
    'RadialProgressChart',
  ],
  advanced: [
    'HeatmapChart',
    'RadarChart',
    'ScatterChart',
    'FunnelChart',
    'TreemapChart',
    'GaugeChart',
  ],
  professional: ['WaterfallChart', 'ComboChart', 'CalendarHeatmap', 'StackedAreaChart'],
} as const;

/** benchmarks/size.json — consumer build, minified + gzip, React external. */
export const BUNDLE_SIZES = [
  { scenario: 'All 20 charts', kb: 71.0 },
  { scenario: 'Area, Bar, Sparkline', kb: 37.9 },
  { scenario: 'App with LineChart', kb: 37.6 },
  { scenario: 'Math core (base)', kb: 11.1 },
  { scenario: 'Export module', kb: 2.5 },
  { scenario: 'Canvas renderer', kb: 1.7 },
] as const;

export const BENCH_CONDITIONS =
  '2026-11-26 · Intel i5-12400 · Chromium · production build · animations off';
