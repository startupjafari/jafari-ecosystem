import {
  Badge,
  Section,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TextLink,
} from '@jafari/design-system';
import { RECORDING, repoTree } from '../content/facts';
import { SESSION, formatInt, formatMs, isRussian, type RouteId } from '../content/recorded';
import { hexPoints } from './hero/lattice';

interface Rung {
  name: string;
  crate: string;
  body: string;
  /** What is not there yet, said plainly. */
  today?: string;
}

/** The cost ladder, cheapest first. Numbering matches the rings of the hero drawing. */
const LADDER: readonly Rung[] = [
  {
    name: 'Cache',
    crate: 'nano-memory',
    body: 'Exact, prompt, retrieval and computation caches answer what was already answered, before routing.',
    today: 'The semantic cache is off by default and guarded.',
  },
  {
    name: 'Algorithms',
    crate: 'nano-algo',
    body: 'Arithmetic, dates and time zones, units, JSON, regex, text operations and validators. Exact answer or NotApplicable, never a guess.',
  },
  {
    name: 'Specialists',
    crate: 'nano-specialist',
    body: 'Narrow models for narrow jobs, in pure Rust.',
    today: 'Today: one static model2vec embedder. Trained specialists are not built yet.',
  },
  {
    name: 'Knowledge',
    crate: 'nano-knowledge',
    body: 'Local search over your documents: txt, md, html, docx and pdf (parsed in a sandboxed subprocess), FTS5 with Russian and English stemming, int8 vectors, hybrid RRF ranking and RAG with citations.',
  },
  {
    name: 'Compact models',
    crate: 'nano-infer',
    body: 'GGUF models through a supervised llama-server, used only where nothing cheaper is good enough.',
  },
];

/** Concentric hexagons with one tier lit: the motif, small. */
function TierGlyph({ level }: { level: number }) {
  const radii = [4.5, 8, 11.5, 15, 18.5];
  return (
    <svg viewBox="0 0 40 40" className="size-10 shrink-0" aria-hidden="true">
      {radii.map((r, i) => {
        const tier = i + 1;
        return (
          <polygon
            key={r}
            points={hexPoints(20, 20, r)}
            fill={tier === level ? 'var(--jf-accent-soft)' : 'none'}
            stroke={
              tier === level
                ? 'var(--jf-accent)'
                : tier < level
                  ? 'var(--jf-border-strong)'
                  : 'var(--jf-border)'
            }
            strokeWidth={tier === level ? 1.5 : 1}
          />
        );
      })}
    </svg>
  );
}

const ROUTE_BADGE: Record<RouteId, { label: string; variant: 'accent' | 'outline' | 'neutral' }> = {
  cache: { label: 'cache', variant: 'accent' },
  algorithmic: { label: 'algorithmic', variant: 'accent' },
  neural: { label: 'neural', variant: 'outline' },
};

type Run = (typeof SESSION)[number];

/** The recorded answer, with its translation and the length-limit note when it was cut. */
function RunAnswer({ run }: { run: Run }) {
  return (
    <p className="mt-1.5 text-caption text-fg-secondary">
      <span className="text-fg-tertiary">→ </span>
      <span lang={isRussian(run.answer) ? 'ru' : undefined} className="font-mono text-fg">
        {run.answer}
        {run.truncated ? ' …' : ''}
      </span>
      {run.answerGloss ? ` (${run.answerGloss})` : ''}
      {run.finishReason === 'length' ? (
        <span className="text-fg-tertiary"> · cut at the length limit</span>
      ) : null}
    </p>
  );
}

function SessionNote() {
  return (
    <>
      {RECORDING.container} on an {RECORDING.machine}, {RECORDING.date}, one daemon with{' '}
      {RECORDING.model}. One session, not a benchmark: times are single requests. Long answers are
      shortened here. Source:{' '}
      <TextLink href={repoTree(RECORDING.dir)} external variant="subtle">
        {RECORDING.dir}
      </TextLink>
    </>
  );
}

export function Execution() {
  return (
    <Section
      id="execution"
      tone="subtle"
      eyebrow="Lightweight execution"
      title="The cheapest path that is good enough"
      description="Nano tries the cheap answers first and climbs only when they cannot answer. A model is the last rung of the ladder, not the first."
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <ol aria-label="Cost ladder, cheapest first" className="flex flex-col lg:col-span-7">
          {LADDER.map((rung, i) => (
            <li
              key={rung.name}
              className="flex gap-4 border-b border-border py-5 first:pt-0 last:border-b-0 last:pb-0 sm:gap-5"
            >
              <TierGlyph level={i + 1} />
              <div className="flex min-w-0 flex-col gap-1.5">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="text-base font-semibold text-fg">
                    <span className="mr-2 font-mono text-xs font-normal text-fg-tertiary tnum">
                      {i + 1}
                    </span>
                    {rung.name}
                  </h3>
                  <code className="font-mono text-xs text-fg-tertiary">{rung.crate}</code>
                </div>
                <p className="text-small text-fg-secondary">{rung.body}</p>
                {rung.today ? <p className="text-caption text-fg-tertiary">{rung.today}</p> : null}
              </div>
            </li>
          ))}
        </ol>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <article className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-edge sm:p-6 light:shadow-sm">
            <h3 className="text-base font-semibold text-fg">Router: deterministic first</h3>
            <p className="text-small text-fg-secondary">
              Grammar and regex detectors run first. When none of them matches, a 2.9 MiB n-gram
              classifier decides. There is no LLM in the routing path.
            </p>
            <p className="text-small text-fg-secondary">
              Every decision is explainable: it records who decided, the class, the confidence and
              its reasons, and every answer carries them back.
            </p>
            <pre className="nano-term rounded-md border border-border bg-bg-subtle px-3 py-2.5 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-fg-secondary">
              <span className="text-fg-tertiary">decided_by </span>
              <span className="text-fg">detector:arith</span>
              {'\n'}
              <span className="text-fg-tertiary">reasons[0] </span>
              <span className="text-fg">
                arith: the whole input matches a deterministic grammar (answer: 416.5)
              </span>
            </pre>
          </article>

          <article className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-edge sm:p-6 light:shadow-sm">
            <h3 className="text-base font-semibold text-fg">Algorithmic Engine</h3>
            <p className="border-l-2 border-accent pl-3 text-lead font-medium text-fg">
              Exact answer or NotApplicable, never a guess.
            </p>
            <p className="text-small text-fg-secondary">
              When a request is a formal task, the answer is computed, not generated. When it is
              not, the engine says so and the request moves up the ladder.
            </p>
          </article>

          <article className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-edge sm:p-6 light:shadow-sm">
            <h3 className="text-base font-semibold text-fg">Adaptive Compute</h3>
            <p className="text-small text-fg-secondary">
              The plan comes from a measured quality and cost table, per mode: Fast, Standard or
              Deep. Under RAM pressure the plan downgrades and the answer is marked{' '}
              <code className="font-mono text-[0.85em] text-fg">degraded</code>.
            </p>
          </article>
        </div>
      </div>

      <div id="session" className="mt-14 flex flex-col gap-4 sm:mt-16">
        <div className="flex max-w-3xl flex-col gap-1.5">
          <h3 className="text-h3 text-fg">One recorded session, request by request</h3>
          <p className="text-small text-fg-secondary">
            The seven requests the hero drawing replays, in order. Four were answered without a
            model.
          </p>
        </div>
        {/* Wide screens: one table. Narrow screens: the same rows as cards, nothing scrolls sideways. */}
        <div className="hidden lg:block">
          <Table label="Recorded session: seven requests" className="min-w-[760px]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">#</TableHead>
                <TableHead>Request and answer</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Executor</TableHead>
                <TableHead numeric>Total, ms</TableHead>
                <TableHead numeric>CPU, ms</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SESSION.map((run) => {
                const badge = ROUTE_BADGE[run.route];
                return (
                  <TableRow key={run.n}>
                    <TableCell className="align-top font-mono text-xs text-fg-tertiary tnum">
                      {run.n}
                    </TableCell>
                    <TableCell className="max-w-[26rem] align-top">
                      <p lang="ru" className="font-mono text-xs text-fg">
                        {run.prompt}
                      </p>
                      <p className="mt-0.5 text-caption text-fg-tertiary">{run.gloss}</p>
                      <RunAnswer run={run} />
                    </TableCell>
                    <TableCell className="align-top">
                      <Badge variant={badge.variant} size="sm" mono>
                        {badge.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="align-top font-mono text-xs">{run.executor}</TableCell>
                    <TableCell numeric className="align-top">
                      {formatMs(run.totalMs)}
                    </TableCell>
                    <TableCell numeric className="align-top">
                      {formatInt(run.cpuMs)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
            <TableCaption>
              <SessionNote />
            </TableCaption>
          </Table>
        </div>
        <ol
          aria-label="Recorded session: seven requests"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden"
        >
          {SESSION.map((run) => {
            const badge = ROUTE_BADGE[run.route];
            return (
              <li
                key={run.n}
                className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-edge light:shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-fg-tertiary tnum">
                    <span className="sr-only">Request </span>#{run.n}
                  </span>
                  <Badge variant={badge.variant} size="sm" mono>
                    {badge.label}
                  </Badge>
                </div>
                <div className="min-w-0">
                  <p lang="ru" className="font-mono text-xs break-words text-fg">
                    {run.prompt}
                  </p>
                  <p className="mt-0.5 text-caption text-fg-tertiary">{run.gloss}</p>
                  <RunAnswer run={run} />
                </div>
                <dl className="mt-auto grid grid-cols-[minmax(0,1fr)_auto_auto] gap-x-4 border-t border-border pt-3 font-mono text-xs">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-fg-tertiary">executor</dt>
                    <dd className="break-words text-fg">{run.executor}</dd>
                  </div>
                  <div className="flex flex-col gap-0.5 text-right">
                    <dt className="text-fg-tertiary">total, ms</dt>
                    <dd className="text-fg tnum">{formatMs(run.totalMs)}</dd>
                  </div>
                  <div className="flex flex-col gap-0.5 text-right">
                    <dt className="text-fg-tertiary">CPU, ms</dt>
                    <dd className="text-fg tnum">{formatInt(run.cpuMs)}</dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ol>
        <p className="text-caption text-fg-tertiary lg:hidden">
          <SessionNote />
        </p>
      </div>
    </Section>
  );
}
