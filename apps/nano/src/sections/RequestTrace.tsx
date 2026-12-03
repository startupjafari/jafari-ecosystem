import {
  Button,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TextLink,
  cn,
} from '@jafari/design-system';
import { ChevronLeft, ChevronRight } from '@jafari/icons';
import { useId, useState } from 'react';
import { RECORDING, repoFile } from '../content/facts';
import { PIPELINE, TRACES, type Trace, type TraceStep } from '../content/pipeline';
import { formatMs } from '../content/recorded';

/**
 * Interactive trace of three recorded requests through the pipeline. Every
 * step is a disclosure button (one open at a time); Previous/Next walk the
 * steps. All values come from the recorded run files.
 */
export function RequestTrace() {
  const headingId = useId();
  return (
    <div className="flex flex-col gap-5">
      <Tabs defaultValue={TRACES[0]?.id} variant="segmented" className="gap-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-2xl flex-col gap-1.5">
            <h3 id={headingId} className="text-h3 text-fg">
              Trace a recorded request
            </h3>
            <p className="text-small text-fg-secondary">
              Three requests from one session ({RECORDING.container}, {RECORDING.date}). Prompts are
              shown as recorded, in Russian, with an English translation.
            </p>
          </div>
          <TabsList aria-labelledby={headingId} className="max-w-full shrink-0 overflow-x-auto">
            {TRACES.map((trace) => (
              <TabsTrigger key={trace.id} value={trace.id}>
                {trace.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {TRACES.map((trace) => (
          <TabsContent key={trace.id} value={trace.id}>
            <TracePanel trace={trace} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function StepMarker({ state }: { state: TraceStep['state'] }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative z-10 flex size-5 shrink-0 items-center justify-center rounded-xs border bg-surface',
        state === 'resolved' && 'border-accent bg-accent-soft',
        state === 'passed' && 'border-border-strong',
        state === 'skipped' && 'border-dashed border-border-strong bg-bg-subtle',
      )}
    >
      {state === 'resolved' ? <span className="size-2 rounded-[2px] bg-accent" /> : null}
      {state === 'passed' ? <span className="size-1.5 rounded-[1px] bg-fg-tertiary" /> : null}
    </span>
  );
}

const STATE_WORD: Record<TraceStep['state'], string> = {
  passed: 'passed',
  resolved: 'answered here',
  skipped: 'not reached',
};

function TracePanel({ trace }: { trace: Trace }) {
  const [active, setActive] = useState(trace.focus);
  const baseId = useId();
  const { run } = trace;
  const total = PIPELINE.length;
  const current = PIPELINE[active];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
      <div className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-edge lg:col-span-7 light:shadow-sm">
        <div className="flex flex-col gap-1.5 border-b border-border bg-bg-subtle px-4 py-3.5 sm:px-5">
          <p className="eyebrow text-fg-tertiary">Prompt · recorded</p>
          <p lang="ru" className="font-mono text-sm break-words text-fg">
            {run.prompt}
          </p>
          <p className="text-caption text-fg-secondary">English: {run.gloss}</p>
        </div>

        <ol
          className="flex flex-col py-2"
          aria-label={`Pipeline steps for the ${trace.label.toLowerCase()} request`}
        >
          {PIPELINE.map((step, i) => {
            const data = trace.steps[step.id];
            const open = i === active;
            const panelId = `${baseId}-step-${i}`;
            return (
              <li key={step.id} className="relative">
                {/* Rail between markers. */}
                {i < total - 1 ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute top-7 bottom-[-0.5rem] left-[1.5625rem] w-px sm:left-[1.8125rem]',
                      data.state === 'skipped' ||
                        trace.steps[PIPELINE[i + 1]!.id].state === 'skipped'
                        ? 'border-l border-dashed border-border-strong'
                        : 'bg-border-strong',
                    )}
                  />
                ) : null}
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setActive(i)}
                  className={cn(
                    'relative flex w-full cursor-pointer items-center gap-3 px-4 py-2 text-left transition-jf sm:px-5',
                    'hover:bg-surface-hover/60 focus-visible:-outline-offset-2',
                    open && 'bg-surface-hover/60',
                  )}
                >
                  <StepMarker state={data.state} />
                  <span className="w-5 shrink-0 font-mono text-[11px] text-fg-tertiary tnum">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={cn(
                      'shrink-0 font-mono text-sm',
                      data.state === 'skipped' ? 'text-fg-tertiary' : 'text-fg',
                    )}
                  >
                    {step.name}
                  </span>
                  <span
                    className={cn(
                      'min-w-0 flex-1 truncate text-right font-mono text-xs',
                      data.state === 'resolved' ? 'text-accent-text' : 'text-fg-secondary',
                    )}
                  >
                    {data.value}
                  </span>
                  <span className="sr-only">, {STATE_WORD[data.state]}</span>
                </button>
                <div
                  id={panelId}
                  hidden={!open}
                  className="pt-1 pr-4 pb-3 pl-[3.75rem] sm:pr-5 sm:pl-[4.25rem]"
                >
                  <p className="text-caption text-fg-tertiary">{step.summary}</p>
                  {data.fields ? (
                    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-md border border-border bg-bg-subtle px-3 py-2 font-mono text-xs">
                      {data.fields.map(([key, value]) => (
                        <div key={key} className="contents">
                          <dt className="text-fg-tertiary">{key}</dt>
                          <dd className="min-w-0 break-words text-fg">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                  {data.note ? (
                    <p className="mt-2 text-small text-fg-secondary">{data.note}</p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setActive((n) => Math.max(0, n - 1))}
            disabled={active === 0}
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </Button>
          <p aria-live="polite" className="text-caption whitespace-nowrap text-fg-secondary tnum">
            Step {active + 1} of {total}
            <span className="sr-only">: {current?.name}</span>
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setActive((n) => Math.min(total - 1, n + 1))}
            disabled={active === total - 1}
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>

      <TraceResult trace={trace} />
    </div>
  );
}

function TraceResult({ trace }: { trace: Trace }) {
  const { run } = trace;
  const rows: [string, string][] = [
    ['route', run.route],
    ['executor', run.executor],
    ['model', run.model ?? 'none'],
    ['decided_by', run.decidedBy],
    ['total_ms', formatMs(run.totalMs)],
    ['cpu_ms', String(run.cpuMs)],
  ];
  return (
    <aside
      aria-label={`Result of the ${trace.label.toLowerCase()} request`}
      className="flex flex-col gap-5 rounded-lg border border-border bg-bg-subtle p-5 lg:sticky lg:top-32 lg:col-span-5 lg:self-start"
    >
      <div className="flex flex-col gap-2">
        <p className="eyebrow text-fg-tertiary">Answer</p>
        <p className="font-mono text-h3 break-words text-fg">{run.answer}</p>
        {run.answerGloss ? (
          <p className="text-caption text-fg-secondary">English: {run.answerGloss}</p>
        ) : null}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 border-t border-border pt-4 font-mono text-xs">
        {rows.map(([key, value]) => (
          <div key={key} className="contents">
            <dt className="text-fg-tertiary">{key}</dt>
            <dd className="min-w-0 text-right break-words text-fg tnum">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-caption text-fg-tertiary">
        Wall time and CPU time of this one request, measured by the engine. Source:{' '}
        <TextLink href={repoFile(`${RECORDING.dir}/${run.file}`)} external variant="subtle">
          {run.file}
        </TextLink>
      </p>
    </aside>
  );
}
