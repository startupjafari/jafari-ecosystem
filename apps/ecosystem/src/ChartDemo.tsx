import { useEffect, useState } from 'react';
import { AreaChart, LineChart, BarChart, ChartProvider, createTheme } from '@startupjafari/charts';
import type { Copy } from './content';
import { intlLocale, type Locale } from './routing';
import { Code } from './components';
import '@startupjafari/charts/styles.css';
const theme = createTheme({
  fontFamily: 'inherit',
  fontSize: '14px',
  fontSizeSmall: '12px',
  series: ['var(--charts)'],
  background: 'var(--surface)',
  surface: 'var(--surface-2)',
  textPrimary: 'var(--text)',
  textSecondary: 'var(--muted)',
  textMuted: 'var(--muted)',
  border: 'var(--line)',
  grid: 'var(--line)',
  axis: 'var(--line)',
  crosshair: 'var(--muted)',
  focus: 'var(--charts)',
  onFill: 'var(--on-accent)',
});
export default function ChartDemo({ t, locale }: { t: Copy; locale: Locale }) {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const q = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(q.matches);
    update();
    q.addEventListener('change', update);
    return () => q.removeEventListener('change', update);
  }, []);
  const [kind, setKind] = useState<'line' | 'area' | 'bar'>('area');
  const [count, setCount] = useState(12);
  const [showCode, setShowCode] = useState(false);
  const data = Array.from({ length: count }, (_, i) => ({
    point: String(i + 1),
    value: Math.round(60 + i * 7 + Math.sin(i * 1.4) * 22),
  }));
  const Chart = kind === 'line' ? LineChart : kind === 'bar' ? BarChart : AreaChart;
  const props = {
    data,
    xKey: 'point' as const,
    yKey: 'value' as const,
    height: 260,
    initialWidth: 520,
    label: t.demos.requests,
    title: t.demos.chartTitle,
    xAxis: { tickCount: 5 },
    yAxis: { tickCount: 4 },
    valueFormatter: (v: number) => v.toLocaleString(intlLocale[locale]),
  };
  return (
    <div className="chart-demo">
      <div className="demo-toolbar">
        <div className="segments" role="group" aria-label={t.demos.chartTitle}>
          {(['line', 'area', 'bar'] as const).map((k) => (
            <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>
              {t.demos[k]}
            </button>
          ))}
        </div>
        <span className="mono subtle">JAFARI Charts</span>
      </div>
      <div className="metric">
        <span className="subtle">{t.demos.requests}</span>
        <strong>{data.reduce((s, p) => s + p.value, 0).toLocaleString(intlLocale[locale])}</strong>
        <span className="sample-label">{t.ui.sample}</span>
      </div>
      <div className="chart-canvas">
        <ChartProvider
          theme={theme}
          locale={intlLocale[locale]}
          animation={!reduced}
          injectStyles={false}
        >
          <Chart {...props} />
        </ChartProvider>
      </div>
      <label className="range-label">
        {t.demos.period}
        <output>{count}</output>
        <input
          type="range"
          min="6"
          max="24"
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
        />
      </label>
      <p className="fine">{t.demos.chartHelp}</p>
      <div className="demo-actions">
        <button
          className="text-button"
          onClick={() => setShowCode(!showCode)}
          aria-expanded={showCode}
        >
          {showCode ? t.ui.hideCode : t.ui.viewCode}
        </button>
        <details>
          <summary>{t.demos.data}</summary>
          <table>
            <caption className="sr-only">{t.demos.data}</caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">{t.demos.requests}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.point}>
                  <th scope="row">{d.point}</th>
                  <td>{d.value.toLocaleString(intlLocale[locale])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
      {showCode && (
        <Code
          t={t}
          code={`import { ${kind === 'bar' ? 'BarChart' : kind === 'line' ? 'LineChart' : 'AreaChart'} } from '@startupjafari/charts';\n\n<${kind === 'bar' ? 'BarChart' : kind === 'line' ? 'LineChart' : 'AreaChart'}\n  data={data}\n  xKey="point"\n  yKey="value"\n  height={260}\n/>`}
        />
      )}
    </div>
  );
}
