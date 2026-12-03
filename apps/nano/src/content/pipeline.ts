/**
 * The engine pipeline (brief §2) and three recorded requests traced through it.
 * Trace values are copied from docs/bench/results/profile-a-e2e/run-{1,4,7}.json.
 */
import { SESSION, type RecordedRun } from './recorded';

export type StepId = 'normalize' | 'cache' | 'route' | 'plan' | 'execute' | 'validate' | 'escalate';

export interface PipelineStep {
  id: StepId;
  /** Name as the brief writes it (mono on the page). */
  name: string;
  /** One line: what the step does. */
  summary: string;
}

export const PIPELINE: readonly PipelineStep[] = [
  {
    id: 'normalize',
    name: 'normalize',
    summary: 'NFKC, language detection and a budget from the mode and the device profile.',
  },
  {
    id: 'cache',
    name: 'exact cache',
    summary:
      'A repeated request is answered here, before routing. Semantic cache is off by default.',
  },
  {
    id: 'route',
    name: 'route',
    summary: 'Deterministic detectors first, then a 2.9 MiB n-gram classifier. No LLM.',
  },
  {
    id: 'plan',
    name: 'plan',
    summary: 'Adaptive Compute picks a path from a measured quality and cost table.',
  },
  {
    id: 'execute',
    name: 'execute',
    summary: 'Algorithms, knowledge search or a model, with streaming, cancellation and timeouts.',
  },
  {
    id: 'validate',
    name: 'validate',
    summary: 'The answer is checked before it is returned.',
  },
  {
    id: 'escalate',
    name: 'escalate',
    summary: 'A stronger path, capped per mode: Fast 0, Standard 1, Deep 2.',
  },
];

/** What happened at one step of one recorded request. */
export interface TraceStep {
  /** passed = done, moved on; resolved = the answer was produced here; skipped = not reached. */
  state: 'passed' | 'resolved' | 'skipped';
  /** Short value shown in the row. */
  value: string;
  /** Recorded fields (key → value), shown when the step is open. */
  fields?: readonly (readonly [string, string])[];
  /** One plain sentence about this step for this request. */
  note?: string;
}

export interface Trace {
  id: string;
  /** Tab label. */
  label: string;
  run: RecordedRun;
  steps: Readonly<Record<StepId, TraceStep>>;
  /** Index (0-based, into PIPELINE) of the step to open first. */
  focus: number;
}

const run = (n: number): RecordedRun => {
  const found = SESSION.find((r) => r.n === n);
  if (!found) throw new Error(`recorded run ${n} is missing`);
  return found;
};

const SKIPPED: TraceStep = {
  state: 'skipped',
  value: 'not reached',
  note: 'The answer came from the exact cache, so this step did not run.',
};

export const TRACES: readonly Trace[] = [
  {
    id: 'arith',
    label: 'Arithmetic',
    run: run(1),
    focus: 2,
    steps: {
      normalize: { state: 'passed', value: 'mode standard', fields: [['mode', 'standard']] },
      cache: { state: 'passed', value: 'miss', fields: [['cache_layer', 'null']] },
      route: {
        state: 'passed',
        value: 'algorithmic',
        fields: [
          ['route', 'algorithmic'],
          ['class', 'arith'],
          ['confidence', '1.0'],
          ['decided_by', 'detector:arith'],
        ],
        note: 'arith: the whole input matches a deterministic grammar (answer: 416.5)',
      },
      plan: {
        state: 'passed',
        value: 'attempt algorithmic',
        fields: [
          ['attempt', 'algorithmic (arith)'],
          ['complexity', '0.17'],
        ],
      },
      execute: {
        state: 'resolved',
        value: 'algo.arith → 416.5',
        fields: [
          ['executor', 'algo.arith'],
          ['model', 'null'],
          ['text', '416.5'],
        ],
        note: 'Exact arithmetic. No model was loaded for this answer.',
      },
      validate: {
        state: 'passed',
        value: 'accepted',
        fields: [['degraded', 'false']],
      },
      escalate: {
        state: 'passed',
        value: 'none',
        fields: [['escalations', '[]']],
      },
    },
  },
  {
    id: 'translate',
    label: 'Translation',
    run: run(4),
    focus: 4,
    steps: {
      normalize: { state: 'passed', value: 'mode standard', fields: [['mode', 'standard']] },
      cache: { state: 'passed', value: 'miss', fields: [['cache_layer', 'null']] },
      route: {
        state: 'passed',
        value: 'neural',
        fields: [
          ['route', 'neural'],
          ['class', 'translate'],
          ['confidence', '0.997'],
          ['decided_by', 'classifier'],
        ],
        note: 'No detector matched, so the n-gram classifier decided: translate, p = 0.997.',
      },
      plan: {
        state: 'passed',
        value: 'attempt neural:small',
        fields: [
          ['attempt', 'neural:small'],
          ['complexity', '0.14'],
        ],
        note: 'Standard mode: best measured quality for translate: neural:small.',
      },
      execute: {
        state: 'resolved',
        value: 'qwen3.5-0.8b',
        fields: [
          ['executor', 'llama-server:qwen3.5-0.8b'],
          ['prompt_tokens', '28'],
          ['completion_tokens', '9'],
        ],
        note: 'The small-tier model registered for this run, served by the supervised llama-server.',
      },
      validate: {
        state: 'passed',
        value: 'accepted',
        fields: [['degraded', 'false']],
      },
      escalate: {
        state: 'passed',
        value: 'none',
        fields: [['escalations', '[]']],
      },
    },
  },
  {
    id: 'cache',
    label: 'Repeat',
    run: run(7),
    focus: 1,
    steps: {
      normalize: { state: 'passed', value: 'mode standard', fields: [['mode', 'standard']] },
      cache: {
        state: 'resolved',
        value: 'hit → 416.5',
        fields: [
          ['route', 'cache'],
          ['cache_layer', 'exact'],
          ['model', 'jafari-nano:cache'],
        ],
        note: 'The first request, asked again. The stored answer and its provenance are returned.',
      },
      route: SKIPPED,
      plan: SKIPPED,
      execute: SKIPPED,
      validate: SKIPPED,
      escalate: SKIPPED,
    },
  },
];
