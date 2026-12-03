# Product brief — JAFARI Charts (verified against the repo)

Source: `../jafari-charts` (branch feat/unified-site, HEAD c4d34d3; `packages/` unchanged since tag v0.1.0). Collected read-only on 2026-12-03.
The site imports the **real published package `@startupjafari/charts@0.1.0`** for every live demo. Never fake a chart.

## 1. Status and identity

- Ecosystem positioning: **"Data, beautifully understood."** Repo tagline: "Engineered for performance. Beautiful charts. Zero compromise."
- Lead: "A self-contained data visualisation library for React with its own math core, SVG and Canvas renderers and one consistent visual language." No third-party chart libraries.
- **v0.1.0, published on npm (2026-11-27). MIT.** Until 1.0 a minor version may change the API.
- GitHub: https://github.com/startupjafari/jafari-charts. The docs site (apps/docs) is **not deployed anywhere**; link to the README on GitHub.

## 2. Packages (all 0.1.0, MIT, public)

| Package                        | Role                                                                             |
| ------------------------------ | -------------------------------------------------------------------------------- |
| `@startupjafari/charts`        | Umbrella. Subpaths `.`, `/core`, `/themes`, `/export`, `/styles.css`             |
| `@startupjafari/charts-react`  | All charts, primitives, providers                                                |
| `@startupjafari/charts-core`   | Math core: scales, curves, LTTB, k-d tree, formatting. No React, no DOM, no deps |
| `@startupjafari/charts-themes` | Tokens, createTheme, light/dark themes, palette                                  |
| `@startupjafari/charts-canvas` | Lazy Canvas 2D renderer                                                          |
| `@startupjafari/charts-export` | SVG, PNG, WebP, CSV export                                                       |

Main entry exports all 20 charts, `ChartProvider`, `useChartConfig`, primitives (ReferenceLine/Area/Dot, Label, Gradient, Marker, Annotation, Legend, Tooltip, XAxis/YAxis, Grid, Crosshair, DataTable, Empty/Loading/Error states), `useReducedMotion`, `createTheme`, `lightTheme`, `darkTheme`, `palette`, formatters. **`exportChart` is only in `@startupjafari/charts/export`.**

**The 20 charts**

- Core: LineChart, AreaChart, BarChart, HorizontalBarChart, GroupedBarChart, StackedBarChart, PieChart, DonutChart, Sparkline, RadialProgressChart
- Advanced: HeatmapChart, RadarChart, ScatterChart, FunnelChart, TreemapChart, GaugeChart
- Professional: WaterfallChart, ComboChart, CalendarHeatmap, StackedAreaChart
- **There is no Sankey** (not built, not planned). The site must not show one; say so honestly if Sankey is mentioned at all.

## 3. Usage (from apps/docs/src/examples)

```tsx
import { LineChart, AreaChart, BarChart, StackedBarChart, StackedAreaChart, PieChart, DonutChart,
  ScatterChart, RadarChart, HeatmapChart, TreemapChart, FunnelChart, GaugeChart, WaterfallChart,
  ComboChart, CalendarHeatmap, Sparkline, RadialProgressChart } from '@startupjafari/charts';

const daily = [{ date: '2025-01-01', users: 1200, sessions: 2600 }, { date: '2025-01-02', users: 1240, sessions: 2650 }];
<LineChart data={daily} xKey="date" yKey="users" label="Active users" title="Daily active users" />
<LineChart data={daily} xKey="date" series={[{ key: 'users', label: 'Users' }, { key: 'sessions', label: 'Sessions' }]} />
<AreaChart data={daily} xKey="date" yKey="users" height={260} />
const reg = [{ month: 'Jan', students: 120, teachers: 30, admins: 4 }];
<BarChart data={reg} xKey="month" yKey="students" label="Registrations" />
<StackedBarChart data={reg} xKey="month" series={[{ key: 'students' }, { key: 'teachers' }, { key: 'admins' }]} />   // mode="percent"
<PieChart data={[{ device: 'Mobile', share: 58 }, { device: 'Desktop', share: 34 }]} labelKey="device" valueKey="share" />
<DonutChart data={[{ role: 'Students', count: 18420 }]} labelKey="role" valueKey="count" />   // centerValue, centerLabel, thickness
// Scatter: one row per point; groupKey for groups; sizeKey for bubbles
<ScatterChart data={cohort} xKey="hours" yKey="grade" groupKey="faculty" sizeKey="credits" xLabel="Study hours / week" yLabel="Average grade" />
// Radar: rows = metrics (spokes), series = polygons
<RadarChart data={[{ metric: 'Teaching', north: 86, south: 74 }]} labelKey="metric" series={[{ key: 'north', label: 'North' }, { key: 'south', label: 'South' }]} max={100} />
// Heatmap: long format, one row per cell
<HeatmapChart data={[{ day: 'Mon', hour: '08:00', sessions: 120 }]} xKey="hour" yKey="day" valueKey="sessions" valueLabel="Sessions" />
// Treemap: hierarchy { name, value?, children? } or flat rows with groupKey/subgroupKey/valueKey; drilldown
<TreemapChart data={[{ name: 'Academic', children: [{ name: 'Salaries', value: 410 }, { name: 'Labs', value: 92 }] }]} valueFormatter={(v) => `${v} M`} />
<FunnelChart data={[{ stage: 'Visitors', count: 48200 }, { stage: 'Enrolled', count: 3980 }]} labelKey="stage" valueKey="count" />
<GaugeChart value={68} label="Satisfaction" bands={[{ to: 40, color: 'var(--jc-negative)', label: 'Low' }, { to: 100, color: 'var(--jc-positive)', label: 'High' }]} />
<WaterfallChart data={[{ step: 'Opening', value: 120 }, { step: 'Closing', value: 0, total: true }]} xKey="step" yKey="value" isTotal={(d) => Boolean(d.total)} />
<ComboChart data={revenue} xKey="month" series={[{ key: 'revenue', type: 'bar' }, { key: 'margin', type: 'line', axis: 'right' }]} />
<CalendarHeatmap data={[{ date: '2025-01-01', logins: 40 }]} dateKey="date" valueKey="logins" valueLabel="Logins" />
<Sparkline data={daily} xKey="date" yKey="users" variant="area" height={48} />
<RadialProgressChart value={72} label="Plan completion" />
```

Cartesian props: `data, xKey, yKey | series=[{key,label,color,type,curve,dashed,axis,stackId}]`, `curve`, `xAxis`, `yAxis`, `grid`, `tooltip`, `legend`, `crosshair`, `dots`, `differentiate`, `valueFormatter`, `zoom`, `brush`, `syncId`, `hiddenSeries`. Bar: `layout`, `stacked`, `barRadius`. Area: `gradient`. Stacked*: `mode: 'absolute'|'percent'`.
All charts: `height` (default 280), `width`, `initialWidth` (SSR, 640), `theme`, `locale`, `animation`, `renderer`, `title`, `description`, `loading`, `error`, `emptyMessage`, `accessibilityTable`.

## 4. Theming

- `theme`: `'auto'` (default), `'light'`, `'dark'` or `createTheme({...})`. **'auto' follows the host app**: an ancestor with `[data-theme=dark]` / `.dark` makes it dark, `[data-theme=light]` light. So on our sites charts follow `<html data-theme>` automatically.
- `createTheme({ series: string[] (max 8), light: {...}, dark: {...}, ...tokens })`; tokens: background surface textPrimary textSecondary textMuted border grid axis crosshair track focus onFill series positive negative warning neutral fontFamily fontSize fontSizeSmall radius tooltipRadius …
- CSS variables on `.jc-root`: `--jc-series-1..8`, `--jc-bg`, `--jc-text`, `--jc-grid`, `--jc-font-family` (default inherit), `--jc-positive/negative/warning`, …
- `ChartProvider` props: locale, theme, animation, renderer, messages, injectStyles (default true).
- **The chart root has no background** — the demo card supplies it.

## 5. SSR, packaging, CSS

- ESM only; `"use client"` on component modules; peer deps react/react-dom ≥ 18.2.
- **SSR tested** (`renderToString` without window for cartesian + heatmap; pack-check SSR-renders Line and Donut) and **hydration tested** (Line + Bar). Charts render at `initialWidth` (640) on the server, then measure the container.
- No stylesheet import needed: React 19 emits a hoisted `<style href="jafari-charts-styles">` (also during SSR). For strict CSP: `import '@startupjafari/charts/styles.css'` + `<ChartProvider injectStyles={false}>`.

## 6. Measured numbers (quote only these)

Bundle size (benchmarks/size.json; consumer build, min+gzip, React external): **LineChart app total 37.6 KB**, Area+Bar+Sparkline 37.9 KB, **everything (all 20 charts) 71.0 KB**, math core base 11.1 KB, lazy Canvas renderer 1.7 KB, export module 2.5 KB. (README has older 36.5/69.9 figures — use size.json.)
Runtime (benchmarks/results/REPORT.md; 2026-11-26, i5-12400, Chromium, production build, animations off):

- Line, 1,000,000 points, SVG: mount 116.5 ms, ~75 DOM nodes (LTTB downsampling), hover p95 22.7 ms (2 long tasks during hover).
- Scatter, 100,000 points, **Canvas**: mount 49.8 ms, hover p95 20.5 ms. (SVG at 100k is slow: 334 ms mount, p95 458 ms — use `renderer="canvas"`/`"auto"`.)
- 50 charts × 365 points: mount 147.2 ms, filter switch 45.7 ms.
- Leak check: 0.17 MB growth over 3,500 mounts, 0 DOM nodes left.
- Core: line hit test at 1M points ≈ 0.3 µs; LTTB 1M → 2,000 points 4.69 ms.
- README: "No comparison with other libraries is claimed." Do not claim "zero long tasks".

## 7. Features (all in 0.1.0)

- Renderers: SVG (default), Canvas, `auto` (Scatter switches to canvas above 75,000 points).
- Zoom/pan (Ctrl/⌘+wheel, pinch, drag, keyboard `+ - 0`, Shift+arrows) on cartesian and scatter; brush on cartesian, scatter, calendar; Treemap drill-down; `syncId` shared crosshair.
- Accessibility: `role="img"` + generated description, keyboard navigation (arrows, Enter), polite live region, hidden data table (auto ≤60 rows), legend buttons with aria-pressed, `differentiate` (shapes/dashes), forced-colours support; axe e2e suite.
- Locales: en, ru, kk built-in; any BCP 47 tag for Intl formatting.
- Animation 200 ms default; respects `prefers-reduced-motion`.
- Export: `exportChart(el, { format: 'svg'|'png'|'webp'|'csv', scale, background, filename })` from `@startupjafari/charts/export`; CSV neutralises spreadsheet formulas.
- Planned (ROADMAP "Later"): SVG string renderer, OffscreenCanvas/worker rendering, Vue/Svelte adapters.

## 8. Install

```bash
pnpm add @startupjafari/charts      # or: npm install @startupjafari/charts / yarn add @startupjafari/charts
# react and react-dom (>= 18.2) are peer dependencies
```

```ts
const { exportChart } = await import('@startupjafari/charts/export');
await exportChart(element, { format: 'png', scale: 2, background: 'light', filename: 'growth' });
```

Next.js: `experimental.optimizePackageImports: ['@startupjafari/charts']`.

## 9. Branding

No logo files; docs favicon is a blue rounded square with a white rising polyline `M8 22l5-6 4 3 7-9`. Library default series palette: `#3B82F6 #10B981 #8B5CF6 #F59E0B #EC4899 #06B6D4 #EF4444 #60A5FA`.
