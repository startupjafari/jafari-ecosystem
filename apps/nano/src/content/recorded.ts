/**
 * The recorded profile A session (scripts/profile-a-e2e.sh, 2026-12-02):
 * seven `jafari-nano --json run` requests against one daemon in Docker
 * (2 vCPU / 2 GiB) with Qwen3.5-0.8B. Prompts are copied from the script,
 * results from docs/bench/results/profile-a-e2e/run-N.json. English glosses
 * are ours and marked as translations on the page.
 */

export type RouteId = 'cache' | 'algorithmic' | 'neural';

/** Ring of the cost ladder a request resolved on (hero lattice): 1 cache … 5 compact models. */
export type Tier = 1 | 2 | 3 | 4 | 5;

export interface RecordedRun {
  /** Order in the session (1–7). */
  n: number;
  /** File in docs/bench/results/profile-a-e2e/. */
  file: string;
  prompt: string;
  gloss: string;
  /** Answer text as recorded (`text`). */
  answer: string;
  answerGloss?: string;
  /** Set when the recorded answer is longer than shown. */
  truncated?: boolean;
  /** `finish_reason` when it was not "stop". */
  finishReason?: 'length';
  route: RouteId;
  executor: string;
  model: string | null;
  decidedBy: string;
  className: string;
  /** `decision.confidence`, as printed by --explain (two decimals) or the classifier p. */
  confidence: string;
  /** `stats.total_ms`, as recorded. */
  totalMs: number;
  /** `stats.cpu_ms`, as recorded. */
  cpuMs: number;
  tier: Tier;
}

export const SESSION: readonly RecordedRun[] = [
  {
    n: 1,
    file: 'run-1.json',
    prompt: 'Сколько будет 17% от 2450?',
    gloss: 'What is 17% of 2450?',
    answer: '416.5',
    route: 'algorithmic',
    executor: 'algo.arith',
    model: null,
    decidedBy: 'detector:arith',
    className: 'arith',
    confidence: '1.00',
    totalMs: 0.995996,
    cpuMs: 10,
    tier: 2,
  },
  {
    n: 2,
    file: 'run-2.json',
    prompt: 'Какой день недели будет 1 марта 2027 года?',
    gloss: 'What day of the week is 1 March 2027?',
    answer: 'понедельник',
    answerGloss: 'Monday',
    route: 'algorithmic',
    executor: 'algo.datetime',
    model: null,
    decidedBy: 'detector:datetime',
    className: 'date_time',
    confidence: '1.00',
    totalMs: 0.283299,
    cpuMs: 0,
    tier: 2,
  },
  {
    n: 3,
    file: 'run-3.json',
    prompt: 'Переведи 5 миль в километры.',
    gloss: 'Convert 5 miles to kilometres.',
    answer: '8.04672 км',
    answerGloss: '8.04672 km',
    route: 'algorithmic',
    executor: 'algo.units',
    model: null,
    decidedBy: 'detector:units',
    className: 'unit_convert',
    confidence: '1.00',
    totalMs: 0.250199,
    cpuMs: 0,
    tier: 2,
  },
  {
    n: 4,
    file: 'run-4.json',
    prompt: 'Переведи на английский: Кошка спит на диване.',
    gloss: 'Translate into English: “The cat is sleeping on the sofa.”',
    answer: 'The cat is sleeping on the sofa.',
    route: 'neural',
    executor: 'llama-server:qwen3.5-0.8b',
    model: 'qwen3.5-0.8b',
    decidedBy: 'classifier',
    className: 'translate',
    confidence: '0.997',
    totalMs: 1246.364521,
    cpuMs: 1450,
    tier: 5,
  },
  {
    n: 5,
    file: 'run-5.json',
    prompt: 'Кратко объясни, что такое фотосинтез, в двух предложениях.',
    gloss: 'Briefly explain photosynthesis in two sentences.',
    answer:
      'Фотосинтез — это биохимический процесс, в ходе которого растения и водоростки используют солнечный свет, воду и CO₂ для создания органических веществ и кислорода.',
    truncated: true,
    route: 'neural',
    executor: 'llama-server:qwen3.5-0.8b',
    model: 'qwen3.5-0.8b',
    decidedBy: 'classifier',
    className: 'chat_simple',
    confidence: '0.646',
    totalMs: 1925.714125,
    cpuMs: 3850,
    tier: 5,
  },
  {
    n: 6,
    file: 'run-6.json',
    prompt:
      'Классифицируй тональность отзыва как positive или negative: «Доставка опоздала на неделю, больше не закажу».',
    gloss:
      'Classify the review as positive or negative: “Delivery was a week late, I won’t order again.”',
    answer: '**Negative**',
    truncated: true,
    finishReason: 'length',
    route: 'neural',
    executor: 'llama-server:qwen3.5-0.8b',
    model: 'qwen3.5-0.8b',
    decidedBy: 'classifier',
    className: 'classify',
    confidence: '0.998',
    totalMs: 2185.083372,
    cpuMs: 4350,
    tier: 5,
  },
  {
    n: 7,
    file: 'run-7.json',
    prompt: 'Сколько будет 17% от 2450?',
    gloss: 'What is 17% of 2450? (the first request, repeated)',
    answer: '416.5',
    route: 'cache',
    executor: 'algo.arith',
    model: null,
    decidedBy: 'exact cache',
    className: 'arith',
    confidence: '1.00',
    totalMs: 0.130699,
    cpuMs: 0,
    tier: 1,
  },
];

/** Integer with thousands separators, identical on the server and in every browser locale. */
export function formatInt(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** True when the text contains Cyrillic letters (for the lang attribute). */
export function isRussian(text: string): boolean {
  return /[\u0400-\u04FF]/.test(text);
}

/** Milliseconds for display: sub-millisecond values keep three decimals. */
export function formatMs(ms: number): string {
  if (ms < 10) return ms.toFixed(3);
  return formatInt(ms);
}

/**
 * `jafari-nano doctor` in the CLI's text format (crates/jafari-nano/src/commands/doctor.rs,
 * `render`), filled with the checks recorded in profile-a-e2e/doctor.json.
 */
export const DOCTOR_OUTPUT = [
  'jafari-nano doctor (0.1.0)',
  '[ ok ] platform         linux x86_64, Ubuntu 24.04.5 LTS, kernel 6.18.58.1-microsoft-standard-WSL2, WSL, container: docker',
  '[ ok ] config           valid (built-in defaults, 3 env override(s))',
  '[ ok ] cpu.simd         AVX2+FMA available (sse4_2 avx avx2 fma f16c bmi2)',
  '[ ok ] cpu.cores        2 physical core(s) in 2 allowed CPU(s) (4 on host), quota none, usable 2',
  '[ ok ] cpu.threads      2 inference thread(s) (default) on 2C/2T (TD-014)',
  '[ ok ] memory           available 2.00 GiB (host 11.68 GiB, cgroup limit 2.00 GiB)',
  '[ ok ] cgroup           v2 /: memory.max 2.00 GiB, memory.current 2.58 MiB, memory.peak 4.90 MiB, cpu.max max',
  '[ ok ] profile          detected A (2 vCPU / 2 GB) from 2.00 GiB and 2 usable cores; effective A (2 vCPU / 2 GB), policy balanced, RAM budget 1400 MB, context 2048 tokens',
  '[ ok ] load             1-minute load 0.60 (host-wide)',
  '[info] gpu              no GPU detected: CPU inference',
  '[ ok ] data_dir         /out/data is writable',
  '[ ok ] runtime          llama-server found: /home/jn/.cache/jafari-nano/runtimes/llama-b12859/llama-b12859/llama-server',
  '',
  '11 ok, 1 info, 0 warnings, 0 failed',
] as const;

/**
 * `jafari-nano run --explain` in the CLI's text format (commands/chat.rs, `explain`),
 * filled with the fields recorded in profile-a-e2e/run-1.json.
 */
export const EXPLAIN_OUTPUT = [
  '416.5',
  '--',
  'route:       algorithmic (executor algo.arith)',
  'decision:    algorithmic (class arith, confidence 1.00, by detector:arith)',
  '  reason:    arith: the whole input matches a deterministic grammar (answer: 416.5)',
  '  reason:    complexity 0.17 (length 0.29, steps 0.00, numbers 0.33, code/formula 0.0)',
  '  reason:    class: arith',
  '  reason:    mode: standard',
  '  reason:    attempt: algorithmic (arith)',
  '  reason:    algorithmic arith: 100% correct, 100% answered (n=36, engine-eval-20261202T181257Z)',
  'stats:       total 1 ms, ttft -, 0 prompt + 0 completion tokens',
  'via:         daemon http://127.0.0.1:8690',
] as const;
