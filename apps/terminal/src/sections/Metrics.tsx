import { cn, InlineCode, Section } from '@jafari/design-system';
import { useState, type PointerEvent } from 'react';
import { PreviewPanel } from '../components/PreviewPanel';
import { CHIP_BOX, ChipBody } from './preview/chips';
import {
  CRIT_PCT,
  METRICS,
  SAMPLES,
  stats,
  TOP_COMMAND,
  TOP_PROCESSES,
  WARN_PCT,
  type ChipId,
  type Metric,
} from './preview/metrics';

/* ------------------------------------------------------------------ chart -- */

const W = 400;
const H = 128;
const PAD = 6;

const x = (i: number) => (i / (SAMPLES - 1)) * W;
const y = (v: number, max: number) =>
  H - PAD - (Math.min(max, Math.max(0, v)) / max) * (H - 2 * PAD);
const minutesAgo = (i: number) => Math.round(((SAMPLES - 1 - i) * 4) / 60);

function points(values: readonly number[], max: number): string {
  return values.map((v, i) => `${x(i).toFixed(1)},${y(v, max).toFixed(1)}`).join(' ');
}

/**
 * The popover's 15-minute line (one sample every 4 s), with the 70 % and 90 %
 * levels as faint dashed lines. Hover shows the value under the pointer; the
 * min / max / now line below carries the same numbers as text.
 */
function MetricChart({ metric }: { metric: Metric }) {
  const chart = metric.chart;
  const [hover, setHover] = useState<number | null>(null);
  if (!chart) return null;
  const { max, format } = chart;

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    setHover(Math.round(ratio * (SAMPLES - 1)));
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div
        className="relative touch-pan-y"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full overflow-visible"
          role="img"
          aria-label={`${metric.name} over the last 15 minutes (sample data)`}
        >
          <line
            x1={0}
            x2={W}
            y1={H - PAD}
            y2={H - PAD}
            className="stroke-border"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
          {chart.thresholds
            ? [WARN_PCT, CRIT_PCT].map((level) => (
                <line
                  key={level}
                  x1={0}
                  x2={W}
                  y1={y(level, max)}
                  y2={y(level, max)}
                  className={level === WARN_PCT ? 'stroke-warning' : 'stroke-danger'}
                  strokeOpacity={0.55}
                  strokeWidth={1}
                  strokeDasharray="3 4"
                  vectorEffect="non-scaling-stroke"
                />
              ))
            : null}
          {chart.series.map((s) => (
            <polyline
              key={s.label}
              points={points(s.values, max)}
              fill="none"
              className="stroke-accent"
              strokeWidth={2}
              strokeDasharray={s.dashed ? '5 4' : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        {chart.thresholds
          ? [WARN_PCT, CRIT_PCT].map((level) => (
              <span
                key={level}
                aria-hidden="true"
                className="absolute right-0 -translate-y-1/2 rounded-xs bg-surface-elevated px-1 font-mono text-[10px] leading-4 text-fg-tertiary"
                style={{ top: `${(y(level, max) / H) * 100}%` }}
              >
                {level}%
              </span>
            ))
          : null}
        {hover !== null ? (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-px bg-border-strong"
              style={{ left: `${(x(hover) / W) * 100}%` }}
            />
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute top-0 rounded-xs border border-border-strong bg-surface-elevated px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-fg shadow-sm tnum',
                hover > SAMPLES / 2 ? '-translate-x-[calc(100%+6px)]' : 'translate-x-1.5',
              )}
              style={{ left: `${(x(hover) / W) * 100}%` }}
            >
              {chart.series.map((s) => format(s.values[hover] ?? 0)).join(' · ')}
              <span className="text-fg-tertiary"> · −{minutesAgo(hover)} min</span>
            </span>
          </>
        ) : null}
      </div>
      <div className="flex justify-between font-mono text-[10px] text-fg-tertiary">
        <span>−15 min</span>
        <span>now</span>
      </div>
      <div className="flex flex-col gap-0.5 text-[11.5px]">
        {chart.series.map((s) => {
          const st = stats(s.values);
          return (
            <div key={s.label} className="flex flex-wrap items-center justify-between gap-x-3">
              <span className="inline-flex items-center gap-2 text-fg-secondary">
                {chart.series.length > 1 ? (
                  <svg aria-hidden="true" viewBox="0 0 16 8" className="h-2 w-4 text-accent">
                    <line
                      x1={0}
                      x2={16}
                      y1={4}
                      y2={4}
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeDasharray={s.dashed ? '4 3' : undefined}
                    />
                  </svg>
                ) : null}
                {chart.series.length > 1 ? s.label : '15 min'}
              </span>
              <span className="text-fg tnum">
                <span className="text-fg-tertiary">min</span> {format(st.min)}
                <span className="text-fg-tertiary"> · max</span> {format(st.max)}
                <span className="text-fg-tertiary"> · now</span> {format(st.now)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TopProcesses() {
  return (
    <div className="flex flex-col gap-1.5 border-t border-border pt-3">
      <div className="flex items-center justify-between gap-3 text-[11.5px]">
        <span className="font-medium text-fg">Top 5 processes</span>
        <code className="min-w-0 truncate font-mono text-[10.5px] text-fg-tertiary">
          {TOP_COMMAND}
        </code>
      </div>
      <table className="w-full table-fixed text-[11px] tnum">
        <thead className="text-fg-tertiary">
          <tr>
            <th scope="col" className="h-6 w-12 px-1 text-right font-normal">
              PID
            </th>
            <th scope="col" className="hidden h-6 w-17 px-1 text-left font-normal sm:table-cell">
              USER
            </th>
            <th scope="col" className="h-6 w-11 px-1 text-right font-normal">
              %CPU
            </th>
            <th scope="col" className="hidden h-6 w-11 px-1 text-right font-normal sm:table-cell">
              %MEM
            </th>
            <th scope="col" className="h-6 px-1 text-left font-normal">
              COMMAND
            </th>
          </tr>
        </thead>
        <tbody className="text-fg">
          {TOP_PROCESSES.map((p) => (
            <tr key={p.pid}>
              <td className="h-6 px-1 text-right font-mono">{p.pid}</td>
              <td className="hidden h-6 truncate px-1 sm:table-cell">{p.user}</td>
              <td className="h-6 px-1 text-right font-mono">{p.cpu}</td>
              <td className="hidden h-6 px-1 text-right font-mono sm:table-cell">{p.mem}</td>
              <td className="h-6 truncate px-1 font-mono text-fg-secondary">{p.command}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusBarPreview() {
  const [open, setOpen] = useState<ChipId>('cpu');
  const metric = METRICS.find((m) => m.id === open) ?? METRICS[0]!;

  return (
    <PreviewPanel
      title="Status bar — web-01"
      caption="Sample data. Choose a chip to see its popover: the last 15 minutes and the five busiest processes (read-only)."
      bodyClassName="bg-bg"
    >
      <div className="flex flex-col gap-3 p-4 sm:p-6">
        <div
          id="metric-popover"
          className="mx-auto flex w-full max-w-[28rem] flex-col gap-3 rounded-lg border border-border-strong bg-surface-elevated p-4 shadow-md"
        >
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-small font-medium text-fg">{metric.name}</span>
            <span className="truncate font-mono text-[11px] text-fg-secondary tnum">
              {metric.detail}
            </span>
          </div>
          {metric.chart ? (
            <MetricChart key={metric.id} metric={metric} />
          ) : (
            <p className="text-[11.5px] text-fg-secondary">
              Uptime only climbs, so it has no chart. Hosts with a long uptime are listed on the
              Home tab under “needs attention”.
            </p>
          )}
          <TopProcesses />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border bg-bg-subtle px-3 py-1 text-[11.5px] sm:min-h-8">
        <span className="mr-auto inline-flex min-w-0 items-center gap-1.5 text-fg">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-success" />
          <span className="truncate">deploy@web-01</span>
        </span>
        <div
          role="group"
          aria-label="Server metrics (sample data)"
          className="flex flex-wrap items-center gap-0.5"
        >
          {METRICS.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={open === m.id}
              aria-controls="metric-popover"
              onClick={() => setOpen(m.id)}
              className={cn(
                CHIP_BOX,
                'cursor-pointer transition-jf hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent',
                open === m.id && 'bg-surface-hover shadow-[inset_0_-2px_0_var(--jf-accent)]',
              )}
            >
              {m.label ? null : <span className="sr-only">Network </span>}
              <ChipBody metric={m} />
              <span className="sr-only">, {m.extra}</span>
            </button>
          ))}
        </div>
      </div>
    </PreviewPanel>
  );
}

/* ---------------------------------------------------------------- section -- */

const LEVELS = [
  { range: `< ${WARN_PCT}%`, word: 'Normal', dot: 'bg-success', text: 'text-success-text' },
  { range: `${WARN_PCT}–${CRIT_PCT}%`, word: 'High', dot: 'bg-warning', text: 'text-warning-text' },
  { range: `> ${CRIT_PCT}%`, word: 'Critical', dot: 'bg-danger', text: 'text-danger-text' },
] as const;

export function Metrics() {
  return (
    <Section
      id="metrics"
      eyebrow="Metrics"
      title="See the load before you type. Nothing to install."
      description="Agentless server metrics in the status bar: CPU, RAM, disk, load, network and uptime of the active server, read over the SSH connection that is already open."
      className="border-y border-border bg-bg-subtle"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 lg:col-span-7">
          <StatusBarPreview />
        </div>

        <div className="lg:col-span-5">
          <h3 className="text-h3 text-fg">How the numbers are collected</h3>

          <figure className="mt-6 overflow-hidden rounded-lg border border-border bg-bg">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
              <span className="font-mono text-xs text-fg">SSH connection · web-01</span>
              <span className="text-caption text-fg-tertiary">one login</span>
            </div>
            <ol className="flex flex-col gap-2 p-3">
              <li className="rounded-md border border-border px-3 py-2.5">
                <p className="font-mono text-xs text-fg">channel · shell (PTY)</p>
                <p className="mt-1 text-caption text-fg-secondary">
                  Your session and your shell history. Never touched.
                </p>
              </li>
              <li className="rounded-md border border-accent/40 bg-accent-soft px-3 py-2.5">
                <p className="font-mono text-xs text-fg">channel · exec, every 4 s</p>
                <p className="mt-1 text-caption text-fg-secondary">
                  One fixed command that reads <span className="font-mono">/proc</span> and{' '}
                  <span className="font-mono">df</span> → the chips.
                </p>
              </li>
            </ol>
            <figcaption className="sr-only">
              Both channels share one SSH connection: the shell channel carries your session, a
              separate exec channel reads the metrics.
            </figcaption>
          </figure>

          <ul className="mt-6 flex flex-col">
            <li className="border-t border-border py-3 text-small text-fg-secondary">
              <span className="text-fg">No agent, no second login.</span> A separate exec channel on
              the session that is already connected.
            </li>
            <li className="border-t border-border py-3 text-small text-fg-secondary">
              <span className="text-fg">Only what you look at.</span> Every 4 s, for the active tab
              only, paused while the window is hidden.
            </li>
            <li className="border-t border-border py-3 text-small text-fg-secondary">
              <span className="text-fg">Linux hosts with /proc.</span> On a server without it (BSD,
              macOS) the chips show <InlineCode>—</InlineCode>.
            </li>
          </ul>

          <ul
            className="mt-2 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4"
            aria-label="Colour levels"
          >
            {LEVELS.map((l) => (
              <li key={l.word} className="inline-flex items-center gap-2 text-small">
                <span aria-hidden="true" className={cn('size-2 rounded-full', l.dot)} />
                <span className={cn('font-medium', l.text)}>{l.word}</span>
                <span className="font-mono text-xs text-fg-secondary">{l.range}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
