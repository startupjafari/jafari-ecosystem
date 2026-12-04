/**
 * The live chart of the Charts demo, rendered by the published `@startupjafari/charts` package.
 * Loaded lazily by `demos.tsx`, which owns the controls, the static preview and the code.
 *
 * One `ComboChart` instance renders every chart type (its single series switches between
 * `line`, `area` and `bar`), so the library's own mark transitions morph the marks when the
 * type or the data changes instead of mounting a new chart.
 */
import { ChartProvider, ComboChart, createTheme } from '@startupjafari/charts';
import '@startupjafari/charts/styles.css';

export type ChartKind = 'line' | 'area' | 'bar';
export interface ChartPoint {
  point: string;
  value: number;
}

// Every colour is a theme token, so the chart follows the site theme without re-rendering.
const theme = createTheme({
  fontFamily: 'inherit',
  fontSize: '13px',
  fontSizeSmall: '12px',
  series: ['var(--accent)'],
  background: 'transparent',
  surface: 'var(--surface-3)',
  textPrimary: 'var(--text)',
  textSecondary: 'var(--muted)',
  textMuted: 'var(--muted)',
  border: 'var(--line-strong)',
  grid: 'var(--line)',
  axis: 'var(--line-strong)',
  crosshair: 'var(--accent-edge)',
  focus: 'var(--accent)',
  onFill: 'var(--on-accent)',
});

export interface ChartCanvasProps {
  data: ChartPoint[];
  kind: ChartKind;
  locale: string;
  label: string;
  title: string;
  height: number;
  reduced: boolean;
  format: (v: number) => string;
  onActive: (index: number | null) => void;
}

export default function ChartCanvas({
  data,
  kind,
  locale,
  label,
  title,
  height,
  reduced,
  format,
  onActive,
}: ChartCanvasProps) {
  return (
    <ChartProvider
      theme={theme}
      locale={locale}
      animation={reduced ? false : { duration: 600, easing: 'expoOut', initial: true }}
      injectStyles={false}
    >
      <ComboChart
        data={data}
        xKey="point"
        series={[{ key: 'value', type: kind, label }]}
        height={height}
        initialWidth={560}
        title={title}
        crosshair={kind !== 'bar'}
        barRadius={4}
        maxBarSize={28}
        xAxis={{ tickCount: 6 }}
        yAxis={{ tickCount: 4, includeZero: true }}
        valueFormatter={format}
        onActiveIndexChange={onActive}
      />
    </ChartProvider>
  );
}
