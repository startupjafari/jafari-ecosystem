/**
 * Interactive product demos and the small product signature graphics.
 *
 * Honesty rules (documentation/implementation/ecosystem-v02.md): the Charts demo uses the real
 * published package; Storage, Nano and Terminal are labelled illustrations or simulations, never
 * connect to infrastructure and never read more of a chosen file than its name and size.
 *
 * Motion: every demo renders its complete, final state on the server and without JavaScript.
 * State changes animate with CSS (tokens in demos.css); reduced motion makes them instant.
 */
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  Check,
  File,
  FolderUp,
  Play,
  RotateCcw,
  Shuffle,
  ShieldCheck,
  Terminal as TerminalIcon,
} from 'lucide-react';
import type { Copy } from './content';
import { intlLocale, type Locale, type ProductId } from './routing';
import { Mark } from './Logo';
import { Code } from './components';
import { prefersReducedMotion, useReducedMotion } from './motion';
import { demosCopy } from './copy/demos';
import type { ChartCanvasProps, ChartKind, ChartPoint } from './ChartDemo';

const ChartCanvas = lazy(() => import('./ChartDemo'));
type Vars = CSSProperties & Record<`--${string}`, string | number>;

/* ---------------------------------------------------------------------------------------------- */
/* Shared helpers                                                                                 */
/* ---------------------------------------------------------------------------------------------- */

const subscribeClientReady = () => () => {};
/** False on the server and during hydration, true afterwards. */
function useClientReady() {
  return useSyncExternalStore(
    subscribeClientReady,
    () => true,
    () => false,
  );
}

/**
 * Tweens the text of the element from the previous value to `value` (expo-out). The rendered
 * text is always the final value, so server HTML, tests and reduced motion see the real number.
 */
function useTweenedText<T extends HTMLElement>(value: number, format: (n: number) => string) {
  const ref = useRef<T>(null);
  const previous = useRef(value);
  const formatRef = useRef(format);
  useEffect(() => {
    formatRef.current = format;
  });
  useEffect(() => {
    const from = previous.current;
    previous.current = value;
    const node = ref.current?.firstChild;
    if (from === value || !(node instanceof Text) || prefersReducedMotion()) return;
    const final = formatRef.current(value);
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 600);
      const eased = 1 - Math.pow(2, -10 * p);
      node.nodeValue = p < 1 ? formatRef.current(from + (value - from) * eased) : final;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      node.nodeValue = final;
    };
  }, [value]);
  return ref;
}

/**
 * Places a sliding indicator under the active item of a row of buttons: writes `--ind-x`,
 * `--ind-y` (its bottom edge) and `--ind-w` (px) on the container and `data-ind` (`measured`, then `ready` one frame later, so
 * the first placement does not slide in from the edge). CSS animates only `translate`/`scale`.
 */
function useSlidingIndicator(ref: RefObject<HTMLElement | null>, index: number) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const place = () => {
      const item = el.querySelectorAll<HTMLElement>('[data-ind-item]')[index];
      if (!item) return;
      el.style.setProperty('--ind-x', `${item.offsetLeft}px`);
      el.style.setProperty('--ind-y', `${item.offsetTop + item.offsetHeight - 2}px`);
      el.style.setProperty('--ind-w', String(item.offsetWidth));
      if (!el.dataset.ind) {
        el.dataset.ind = 'measured';
        raf = requestAnimationFrame(() => (el.dataset.ind = 'ready'));
      }
    };
    place();
    const ro = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(place);
    ro?.observe(el);
    return () => {
      ro?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ref, index]);
}

/**
 * Locale number formatting that is identical on the server and in every browser: `Intl` output
 * for kk/ru depends on the ICU data of the runtime (Node gives "2,31", some Chromium builds
 * "2.31"), which breaks hydration. CLDR separators: en "1,211.5"; ru and kk "1 211,5" (no-break
 * space).
 */
export function formatNumber(value: number, locale: Locale, fractionDigits = 0): string {
  const [group, decimal] = locale === 'en' ? [',', '.'] : ['\u00a0', ','];
  const fixed = Math.abs(value).toFixed(fractionDigits);
  const [int, frac = ''] = fixed.split('.');
  const trimmed = frac.replace(/0+$/, '');
  const grouped = int!.replace(/\B(?=(\d{3})+(?!\d))/g, group);
  return `${value < 0 ? '-' : ''}${grouped}${trimmed ? decimal + trimmed : ''}`;
}

/** Left/Right/Home/End between the buttons of a group; moves focus and selection together. */
function arrowNavigation(count: number, current: number, select: (i: number) => void) {
  return (e: KeyboardEvent<HTMLElement>) => {
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? (current + 1) % count
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? (current - 1 + count) % count
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? count - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    select(next);
    const buttons = e.currentTarget.querySelectorAll<HTMLElement>('[data-ind-item]');
    buttons[next]?.focus();
  };
}

/**
 * One-line caption inside a demo: what the window shows and, where needed, an honesty label.
 * The product page draws the outer window (dots, product name, "Sample"), so no frame here.
 */
function DemoCaption({ title, label }: { title: string; label?: string }) {
  return (
    <p className="demo-caption">
      <span className="mono">{title}</span>
      {label && <span className="sample-label">{label}</span>}
    </p>
  );
}

/* ---------------------------------------------------------------------------------------------- */
/* Mini graphics (product cards): small signature loops, paused off-screen (data-loop)            */
/* ---------------------------------------------------------------------------------------------- */

const MINI_LINE =
  'M8 104 L44 92 L80 98 L116 66 L152 74 L188 52 L224 60 L260 34 L296 42 L332 22 L368 28 L392 14';

export function MiniGraphic({ product }: { product: ProductId }) {
  const gradientId = useId();
  return (
    <div className={`mini-graphic mini-${product}`} aria-hidden="true" data-loop>
      {product === 'charts' ? (
        <svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMid meet" data-reveal="draw">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".28" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[30, 62, 94].map((y) => (
            <line key={y} className="mini-grid" x1="8" x2="392" y1={y} y2={y} />
          ))}
          <g className="mini-bars">
            {[92, 98, 66, 74, 52, 60, 34, 42, 22, 28].map((y, i) => (
              <rect
                key={i}
                x={36 + i * 36}
                y={y + 12}
                width="16"
                height={118 - y - 12}
                rx="3"
                style={{ '--i': i } as Vars}
              />
            ))}
          </g>
          <path className="mini-area" d={`${MINI_LINE} V126 H8 Z`} fill={`url(#${gradientId})`} />
          <path className="mini-line" d={MINI_LINE} pathLength={1} />
          <path className="beam mini-beam" d={MINI_LINE} pathLength={100} />
          <circle className="mini-end" cx="392" cy="14" r="5" />
          <circle className="mini-end-ring" cx="392" cy="14" r="5" />
        </svg>
      ) : product === 'storage' ? (
        <div className="mini-blocks">
          {Array.from({ length: 36 }, (_, i) => (
            <i
              key={i}
              style={
                {
                  '--o': 0.22 + ((i * 7) % 5) * 0.12,
                  '--d': (i % 12) + Math.floor(i / 12) * 2,
                } as Vars
              }
            />
          ))}
        </div>
      ) : product === 'nano' ? (
        <div className="mini-route">
          <span className="mini-track" aria-hidden="true">
            <span className="mini-packet">
              <i />
            </span>
          </span>
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} className="mini-node" data-node={i}>
              <Mark product="nano" size={22} />
            </span>
          ))}
        </div>
      ) : (
        <div className="mini-term">
          <p className="mini-term-cmd">
            <span className="mini-prompt">$</span>{' '}
            <span className="mini-typed">jafari diagnose prod</span>
          </p>
          <p className="mini-term-checks">
            {['dns', 'tcp', 'ssh', 'host key'].map((s, i) => (
              <span key={s} style={{ '--i': i } as Vars}>
                <b>✓</b> {s}
              </span>
            ))}
          </p>
          <p>
            <span className="mini-prompt">$</span> <span className="cursor-block" />
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------- */
/* Demo entry                                                                                     */
/* ---------------------------------------------------------------------------------------------- */

export function Demo({ product, t, locale }: { product: ProductId; t: Copy; locale: Locale }) {
  if (product === 'charts') return <ChartsDemo t={t} locale={locale} />;
  if (product === 'storage') return <StorageDemo t={t} locale={locale} />;
  if (product === 'nano') return <NanoDemo t={t} locale={locale} />;
  return <TerminalDemo t={t} locale={locale} />;
}

/* ---------------------------------------------------------------------------------------------- */
/* Charts: the real @startupjafari/charts package, lazily loaded into a reserved canvas            */
/* ---------------------------------------------------------------------------------------------- */

const KINDS: readonly ChartKind[] = ['line', 'area', 'bar'];
const CHART_HEIGHT = 260;

/** Deterministic sample data; seed 0 is the dataset the server renders. */
export function sampleData(count: number, seed: number): ChartPoint[] {
  return Array.from({ length: count }, (_, i) => ({
    point: String(i + 1),
    value: Math.round(
      60 + i * 7 + Math.sin(i * 1.4 + seed * 2.1) * 22 + (seed ? Math.cos(i * 0.9 + seed) * 12 : 0),
    ),
  }));
}

/** Static drawing of the same data for the server HTML, no-JS visits and the loading moment. */
function ChartPreview({ data, kind }: { data: ChartPoint[]; kind: ChartKind }) {
  const w = 560;
  const h = CHART_HEIGHT;
  const left = 44;
  const right = 12;
  const top = 12;
  const bottom = 30;
  const max = Math.ceil(Math.max(...data.map((d) => d.value)) / 50) * 50;
  const band = (w - left - right) / data.length;
  const x = (i: number) => left + band * (i + 0.5);
  const y = (v: number) => top + (1 - v / max) * (h - top - bottom);
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(d.value).toFixed(1)}`);
  return (
    <svg
      className="chart-preview"
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          className="chart-preview-grid"
          x1={left}
          x2={w - right}
          y1={top + (i * (h - top - bottom)) / 4}
          y2={top + (i * (h - top - bottom)) / 4}
        />
      ))}
      {kind === 'bar' ? (
        data.map((d, i) => (
          <rect
            key={i}
            className="chart-preview-bar"
            x={x(i) - Math.min(14, band * 0.32)}
            width={Math.min(28, band * 0.64)}
            y={y(d.value)}
            height={h - bottom - y(d.value)}
            rx="3"
          />
        ))
      ) : (
        <>
          {kind === 'area' && (
            <path
              className="chart-preview-area"
              d={`${line.join(' ')} L${x(data.length - 1)} ${h - bottom} L${x(0)} ${h - bottom} Z`}
            />
          )}
          <path className="chart-preview-line" d={line.join(' ')} />
        </>
      )}
    </svg>
  );
}

function ChartsDemo({ t, locale }: { t: Copy; locale: Locale }) {
  const c = demosCopy[locale];
  const ready = useClientReady();
  const reduced = useReducedMotion();
  const [kind, setKind] = useState<ChartKind>('area');
  const [count, setCount] = useState(12);
  const [seed, setSeed] = useState(0);
  const [live, setLive] = useState(false);
  const markLive = useCallback(() => setLive(true), []);
  const [active, setActive] = useState<number | null>(null);
  const [codeOpen, setCodeOpen] = useState(false);
  const data = useMemo(() => sampleData(count, seed), [count, seed]);
  const format = useCallback((v: number) => formatNumber(v, locale), [locale]);
  const total = data.reduce((s, p) => s + p.value, 0);
  const max = Math.max(...data.map((d) => d.value));
  const totalRef = useTweenedText<HTMLSpanElement>(total, (n) => format(Math.round(n)));
  const index = KINDS.indexOf(kind);
  const activePoint = active === null ? undefined : data[active];
  const component = kind === 'bar' ? 'BarChart' : kind === 'line' ? 'LineChart' : 'AreaChart';
  const code = `import { ComboChart } from '@startupjafari/charts';

// ${count} points: [{ point: '1', value: ${data[0]!.value} }, …]
<ComboChart
  data={data}
  xKey="point"
  series={[{ key: 'value', type: '${kind}' }]}
  height={${CHART_HEIGHT}}
/>

// The same chart as a single type:
// <${component} data={data} xKey="point" yKey="value" />`;
  return (
    <div className="chart-demo demo-app" data-live={live || undefined}>
      <div className="demo-toolbar">
        <div
          className="segmented"
          role="radiogroup"
          aria-label={c.chartType}
          style={{ '--seg-i': index, '--seg-n': KINDS.length } as Vars}
          onKeyDown={arrowNavigation(KINDS.length, index, (i) => setKind(KINDS[i]!))}
        >
          <span className="segmented-indicator" aria-hidden="true" />
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              tabIndex={kind === k ? 0 : -1}
              data-ind-item
              onClick={() => setKind(k)}
            >
              {t.demos[k]}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="icon-button demo-shuffle"
          aria-label={c.shuffle}
          title={c.shuffle}
          onClick={() => setSeed((s) => (s + 1) % 7)}
        >
          <Shuffle size={16} />
        </button>
      </div>
      <div className="metric">
        <span className="metric-label">{t.demos.requests}</span>
        <div className="metric-row">
          <strong>
            <span ref={totalRef}>{format(total)}</span>
          </strong>
          <span className="sample-label">{t.ui.sample}</span>
          <span className="metric-readout mono" data-on={activePoint ? '' : undefined}>
            {activePoint
              ? `${c.pointLabel} ${activePoint.point} · ${format(activePoint.value)}`
              : ''}
          </span>
        </div>
      </div>
      <div className="chart-canvas" style={{ '--chart-h': `${CHART_HEIGHT}px` } as Vars}>
        <ChartPreview data={data} kind={kind} />
        {ready && (
          <div className="chart-live">
            <Suspense fallback={null}>
              <LiveChart
                onReady={markLive}
                data={data}
                kind={kind}
                locale={intlLocale[locale]}
                label={t.demos.requests}
                title={t.demos.chartTitle.replace(/[.!]$/, '')}
                height={CHART_HEIGHT}
                reduced={reduced}
                format={format}
                onActive={setActive}
              />
            </Suspense>
          </div>
        )}
      </div>
      <label className="range-label">
        <span>{t.demos.period}</span>
        <output className="mono">{count}</output>
        <input
          type="range"
          min="6"
          max="24"
          value={count}
          style={{ '--fill': `${((count - 6) / 18) * 100}%` } as Vars}
          onChange={(e) => setCount(Number(e.target.value))}
        />
      </label>
      <p className="fine chart-help">{t.demos.chartHelp}</p>
      <p role="status" className="sr-only">
        {c.chartSummary(t.demos[kind], count, format(total))}
      </p>
      <div className="demo-disclosures">
        <details className="demo-disclosure">
          <summary>{t.demos.data}</summary>
          <div className="sample-table" tabIndex={0} role="region" aria-label={t.demos.data}>
            <table>
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">{t.demos.requests}</th>
                  <th scope="col">
                    <span className="sr-only">{c.share}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.map((d, i) => (
                  <tr key={d.point} data-active={active === i || undefined}>
                    <th scope="row">{d.point}</th>
                    <td className="mono">{format(d.value)}</td>
                    <td className="share-cell" aria-hidden="true">
                      <i style={{ '--v': d.value / max } as Vars} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
        <details className="demo-disclosure" onToggle={(e) => setCodeOpen(e.currentTarget.open)}>
          <summary>{codeOpen ? t.ui.hideCode : t.ui.viewCode}</summary>
          <Code t={t} code={code} />
        </details>
      </div>
    </div>
  );
}

/** Lazy chart plus a ready signal, so the static preview can cross-fade into it. */
function LiveChart({ onReady, ...props }: ChartCanvasProps & { onReady: () => void }) {
  useEffect(onReady, [onReady]);
  return <ChartCanvas {...props} />;
}

/* ---------------------------------------------------------------------------------------------- */
/* Storage: a labelled illustration of the write path; only name and size are read                */
/* ---------------------------------------------------------------------------------------------- */

const BLOCKS = 24;
const STORAGE_STEP_MS = 750;

function StorageDemo({ t, locale }: { t: Copy; locale: Locale }) {
  const c = demosCopy[locale];
  const [file, setFile] = useState({ name: 'photo.jpg', size: 2.31 * 1024 * 1024 });
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      setStep(step + 1);
      if (step + 1 >= 3) setRunning(false);
    }, STORAGE_STEP_MS);
    return () => clearTimeout(id);
  }, [running, step]);
  const size = `${formatNumber(file.size / 1024 / 1024, locale, 2)} MiB`;
  const choose = (f: globalThis.File | undefined) => {
    if (!f) return;
    // Only the name and the size are read; the bytes are never touched.
    setFile({ name: f.name, size: f.size });
    setRunning(false);
    setStep(-1);
  };
  const done = step >= 3;
  const rows: [string, string, boolean][] = [
    [c.metaKey, `demo/${file.name}`, true],
    [c.metaSize, size, true],
    [c.metaBlocks, c.metaBlocksValue(BLOCKS), step >= 0],
    [c.metaWrite, 'fsync + atomic rename', step >= 2],
    [c.metaIntegrity, c.metaIntegrityValue, step >= 1],
  ];
  return (
    <div
      className="storage-demo demo-app"
      data-split={step >= 0 || undefined}
      data-hash={step >= 1 || undefined}
      data-write={step >= 2 || undefined}
      data-verify={done || undefined}
      style={{ '--progress': Math.max(0, step) / 3 } as Vars}
    >
      <div className="demo-body">
        <DemoCaption title="jafari-storage · write path" label={c.illustration} />
        <div className="object-head">
          <span className="demo-icon">
            <File size={20} />
          </span>
          <div>
            <span className="fine">{t.demos.localFile}</span>
            <strong className="file-name" key={file.name}>
              {file.name}
            </strong>
          </div>
          <span className="mono object-size">{size}</span>
        </div>
        <div
          className="dropzone"
          data-dragging={dragging || undefined}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            choose(e.dataTransfer.files?.[0]);
          }}
        >
          <label className="file-picker">
            <FolderUp size={16} aria-hidden="true" />
            {t.demos.chooseFile}
            <input type="file" onChange={(e) => choose(e.target.files?.[0])} />
          </label>
          <span className="drop-hint">{c.dropHint}</span>
        </div>
        <div className="object-blocks" aria-hidden="true">
          <span className="hash-sweep" />
          {Array.from({ length: BLOCKS }, (_, i) => (
            <span key={i} style={{ '--i': i } as Vars}>
              <Check size={12} strokeWidth={3} />
            </span>
          ))}
        </div>
        <div className="write-path">
          <span className="write-track" aria-hidden="true">
            <i />
          </span>
          <ol>
            {t.demos.stages.map((label, i) => (
              <li
                key={label}
                data-state={step > i || done ? 'done' : step === i ? 'current' : undefined}
              >
                <span>{step > i || done ? <Check size={14} strokeWidth={2.5} /> : i + 1}</span>
                <small>{label}</small>
              </li>
            ))}
          </ol>
        </div>
        <dl className="object-meta">
          {rows.map(([k, v, shown]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd key={shown ? v : '—'} data-shown={shown || undefined}>
                {shown ? v : '—'}
              </dd>
            </div>
          ))}
        </dl>
        <div className="demo-control">
          <button
            className="button"
            disabled={running}
            onClick={() => {
              setStep(-1);
              setRunning(true);
            }}
          >
            <Play size={15} />
            {running ? t.demos.busy : t.demos.run}
          </button>
          <button
            className="icon-button"
            aria-label={t.demos.reset}
            title={t.demos.reset}
            onClick={() => {
              setRunning(false);
              setStep(-1);
            }}
          >
            <RotateCcw size={18} />
          </button>
        </div>
        <p role="status" className="demo-status" data-done={done || undefined}>
          {done ? (
            <>
              <ShieldCheck size={16} />
              {t.demos.done}
            </>
          ) : running ? (
            `${t.demos.busy} · ${t.demos.stages[Math.max(0, step)]}`
          ) : (
            t.demos.idle
          )}
        </p>
        <p className="fine demo-note">{t.demos.fileNote}</p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------- */
/* Nano: sample routing; the arithmetic example is really calculated in the browser               */
/* ---------------------------------------------------------------------------------------------- */

const NANO_STEP_MS = 450;
const NANO_TARGETS = [1, 3, 4] as const;

function NanoDemo({ t, locale }: { t: Copy; locale: Locale }) {
  const c = demosCopy[locale];
  const [example, setExample] = useState(0);
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const target = NANO_TARGETS[example]!;
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      setStep(step + 1);
      if (step + 1 >= target) setRunning(false);
    }, NANO_STEP_MS);
    return () => clearTimeout(id);
  }, [running, step, target]);
  const done = step >= target;
  const answer =
    example === 0
      ? formatNumber((2450 * 17) / 100, locale, 2)
      : example === 1
        ? c.factAnswer
        : c.modelAnswer;
  const select = (i: number) => {
    setExample(i);
    setStep(-1);
    setRunning(false);
  };
  return (
    <div
      className="nano-demo demo-app"
      data-running={running || undefined}
      data-done={done || undefined}
      style={{ '--step': Math.max(step, 0), '--started': step >= 0 ? 1 : 0 } as Vars}
    >
      <div className="demo-body">
        <DemoCaption title="jafari-nano · router" />
        <div
          className="query-options"
          role="group"
          aria-label={t.demos.nanoTitle}
          onKeyDown={arrowNavigation(t.demos.examples.length, example, select)}
        >
          {t.demos.examples.map((label, i) => (
            <button
              key={label}
              type="button"
              data-ind-item
              aria-pressed={example === i}
              onClick={() => select(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="nano-query">
          <span className="fine">{c.request}</span>
          <span className="mono" key={example}>
            <b aria-hidden="true">›</b> {t.demos.examples[example]}
          </span>
        </p>
        <div className="nano-route">
          <span className="nano-rail" aria-hidden="true">
            <i className="nano-rail-fill" />
            <i className="nano-packet" />
          </span>
          <ol className="nano-pipeline">
            {t.demos.pipeline.map((label, i) => {
              const state =
                done && i === target
                  ? 'answer'
                  : i < step || (done && i < target)
                    ? 'skipped'
                    : i === step
                      ? 'current'
                      : done && i > target
                        ? 'unused'
                        : undefined;
              return (
                <li key={label} data-state={state}>
                  <span className="pipeline-node">
                    {state === 'answer' ? (
                      <Check size={15} strokeWidth={2.5} />
                    ) : (
                      <Mark product="nano" size={17} />
                    )}
                  </span>
                  <span className="pipeline-label">{label}</span>
                  <span className="mono pipeline-state" key={state}>
                    {state === 'answer'
                      ? t.demos.complete
                      : state === 'skipped'
                        ? c.notApplicable
                        : state === 'current'
                          ? t.demos.busy
                          : state === 'unused'
                            ? c.notReached
                            : ''}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="result-box" role="status">
          <span className="fine">{t.demos.answer}</span>
          <strong key={done ? `a${example}` : 'none'}>{done ? answer : '—'}</strong>
          <span className="result-meta" data-shown={done || undefined}>
            {done && (
              <>
                <span className="result-chip">
                  {t.demos.route}: {t.demos.pipeline[target]}
                </span>
                <span className="result-chip">{example === 0 ? c.computed : c.sampleText}</span>
                {example === 0 && <span className="result-chip">{c.noModel}</span>}
              </>
            )}
          </span>
        </div>
        <button
          className="button"
          disabled={running}
          onClick={() => {
            setStep(-1);
            setRunning(true);
          }}
        >
          <Play size={15} />
          {running ? t.demos.busy : t.demos.runQuery}
        </button>
        <p className="fine demo-note">{t.demos.nanoNote}</p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------- */
/* Terminal: a simulated session; nothing connects, nothing runs                                  */
/* ---------------------------------------------------------------------------------------------- */

function TerminalDemo({ t, locale }: { t: Copy; locale: Locale }) {
  const c = demosCopy[locale];
  const [stage, setStage] = useState(0);
  const [run, setRun] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  useSlidingIndicator(tabs, stage);
  const select = (i: number) => {
    if (i === stage) return;
    setStage(i);
    setRun((r) => r + 1);
  };
  const ok = (text: string) => (
    <p className="terminal-ok">
      <b aria-hidden="true">✓</b> {text}
    </p>
  );
  // `hold`: lines after this index wait for the progress bars of the line before them.
  const screens: { prompt: string; cmd: string; out: ReactNode[]; hold?: number }[] = [
    {
      prompt: '$',
      cmd: 'jafari connect demo',
      out: [
        <p key="a" className="terminal-dim">
          → deploy@demo.example:22
        </p>,
        <div key="b">{ok(c.hostKey)}</div>,
        <div key="c">{ok(c.connected)}</div>,
        <p key="d">Linux · Ubuntu 24.04 LTS</p>,
      ],
    },
    {
      prompt: '$',
      cmd: 'uname -s && pwd',
      out: [
        <p key="a">Linux</p>,
        <p key="b">/home/deploy</p>,
        <div key="c">{ok(c.commandOutput)}</div>,
      ],
    },
    {
      // Metrics are not typed into the shell: the app reads them over a separate exec channel of
      // the open session and shows them in the status bar (see documentation/products/terminal.md).
      prompt: '$',
      cmd: '',
      out: [
        <p key="a" className="terminal-dim">
          # {c.metricsLead}
        </p>,
        <p key="b" className="terminal-dim">
          # {c.metricsChannel}
        </p>,
        <div key="c" className="terminal-metrics">
          {[
            ['CPU', '34%', 0.34],
            ['RAM', '2.3 / 3.8 GiB', 0.61],
            [c.disk, '41%', 0.41],
            ['Load 1m', '0.42', 0.21],
          ].map(([k, v, f]) => (
            <div key={k as string}>
              <span>{k}</span>
              <strong>{v}</strong>
              <i style={{ '--f': f } as Vars} />
            </div>
          ))}
        </div>,
        <div key="d">{ok(c.metricsDone)}</div>,
      ],
      hold: 2,
    },
    {
      prompt: 'sftp>',
      cmd: 'put photo.jpg /srv/assets/',
      out: [
        <p key="a" className="terminal-dim">
          # {c.transferQueue}
        </p>,
        <div key="b" className="transfer-row">
          <span>photo.jpg → /srv/assets/</span>
          <span className="mono">2.31 MiB</span>
          <span className="transfer-track">
            <i />
          </span>
        </div>,
        <div key="c">{ok(c.transferDone)}</div>,
      ],
      hold: 1,
    },
  ];
  const screen = screens[stage]!;
  return (
    <div className="terminal-demo demo-app" data-loop>
      <div className="terminal-tabbar">
        <div
          ref={tabs}
          className="terminal-tabs"
          role="group"
          aria-label={t.demos.terminalTitle}
          onKeyDown={arrowNavigation(t.demos.terminalSteps.length, stage, select)}
        >
          <span className="terminal-tab-indicator" aria-hidden="true" />
          {t.demos.terminalSteps.map((label, i) => (
            <button
              key={label}
              type="button"
              data-ind-item
              aria-pressed={stage === i}
              onClick={() => select(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="icon-button terminal-replay"
          aria-label={t.demos.replay}
          title={t.demos.replay}
          onClick={() => setRun((r) => r + 1)}
        >
          <RotateCcw size={15} />
        </button>
      </div>
      <div className="terminal-screen">
        <div
          className="terminal-run"
          key={`${stage}-${run}`}
          style={{ '--chars': screen.cmd.length } as Vars}
        >
          {screen.cmd && (
            <p className="terminal-command">
              <span className="terminal-prompt">{screen.prompt}</span>{' '}
              <span className="typed">{screen.cmd}</span>
              <span className="type-caret" aria-hidden="true" />
            </p>
          )}
          <div className="terminal-output" role="status">
            {screen.out.map((line, i) => (
              <div
                className="terminal-line"
                key={i}
                style={{ '--line': i, '--wait': i > (screen.hold ?? 99) ? 1 : 0 } as Vars}
              >
                {line}
              </div>
            ))}
          </div>
          <p
            className="terminal-command terminal-next"
            style={{ '--line': screen.out.length, '--wait': screen.hold ? 1 : 0 } as Vars}
          >
            <span className="terminal-prompt">{screen.prompt}</span>{' '}
            <span className="cursor-block" aria-hidden="true" />
          </p>
        </div>
      </div>
      <div className="terminal-status">
        <span className="terminal-host">
          <i aria-hidden="true" />
          deploy@demo.example
        </span>
        {stage === 2 ? (
          <span className="mono terminal-kpis" key={run}>
            CPU 34% · RAM 61%<span className="terminal-kpi-extra"> · {c.disk} 41%</span>
          </span>
        ) : (
          <span className="terminal-env">
            <TerminalIcon size={13} />
            {t.demos.terminalStatus}
          </span>
        )}
        <span className="mono terminal-enc">UTF-8 · bash</span>
      </div>
      <p className="fine terminal-note">{t.demos.terminalNote}</p>
    </div>
  );
}
