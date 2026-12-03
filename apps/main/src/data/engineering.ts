/**
 * Engineering values, evidence and the technology map.
 *
 * Honesty rules (ARCHITECTURE.md §6, BRAND_BOOK.md §2):
 * - every figure is copied from documentation/products/*.md, unchanged;
 * - every figure carries its machine/date/conditions (`caveat`) and its source file;
 * - no comparison with other projects is made.
 */
import type { ProductId } from '@jafari/shared-utils';

export interface Evidence {
  product: ProductId;
  /** The figure, exactly as measured. */
  figure: string;
  /** What was measured. */
  what: string;
  /** Machine, date, conditions and limits. */
  caveat: string;
  /** File in the product repository the figure comes from. */
  source: string;
}

export interface Statement {
  product: ProductId;
  text: string;
}

export interface Snippet {
  product: ProductId;
  language: string;
  label: string;
  code: string;
  note: string;
}

export interface Value {
  id: string;
  index: string;
  title: string;
  lead: string;
  evidence?: readonly Evidence[];
  statements?: readonly Statement[];
  snippets?: readonly Snippet[];
}

export const VALUES: readonly Value[] = [
  {
    id: 'performance-first',
    index: '01',
    title: 'Performance first',
    lead: 'Speed is a measurement, not an adjective. Each figure below names its machine and its date, and none is compared with anyone else’s.',
    evidence: [
      {
        product: 'charts',
        figure: '37.6 KB',
        what: 'A line chart app, min+gzip. All 20 chart types together: 71.0 KB.',
        caveat: 'Consumer build, React external.',
        source: 'benchmarks/size.json',
      },
      {
        product: 'charts',
        figure: '116.5 ms',
        what: 'Mounting a line chart with 1,000,000 points in SVG. LTTB downsampling leaves about 75 DOM nodes.',
        caveat: '2026-11-26 · i5-12400 · Chromium, production build, animations off.',
        source: 'benchmarks/results/REPORT.md',
      },
      {
        product: 'terminal',
        figure: '214 ms',
        what: '30 concurrent SSH logins to OpenSSH. A frozen server is detected in 4.1 s (keep-alive 1 s × 3); reconnecting takes 17 ms.',
        caveat: '2026-11-30 · WSL2/WSLg · i5-12400 · 4 vCPU. Not measured on Windows or macOS.',
        source: 'docs/testing/benchmarks/2026-11-30-phase3-ssh.md',
      },
      {
        product: 'terminal',
        figure: '181 / 182 MiB/s',
        what: 'SFTP transfer of 1 GiB, upload / download, with a peak RSS of 21.3 MiB.',
        caveat: '2026-12-01 · localhost OpenSSH · WSL2/WSLg · i5-12400 · 4 vCPU.',
        source: 'docs/testing/benchmarks/2026-12-01-phase8-hardening.md',
      },
      {
        product: 'nano',
        figure: '768–776 MiB',
        what: 'Peak memory of the whole daemon with Qwen3.5-0.8B: 55% of the 1.4 GB budget, 0 out-of-memory kills.',
        caveat: 'Docker-emulated profile A (2 vCPU / 2 GiB) · i5-12400 · WSL2.',
        source: 'docs/REPORT.md',
      },
      {
        product: 'storage',
        figure: '3.9 GiB/s',
        what: 'BLAKE3 hashing, the integrity check on every write. SigV4 verification: 4.8 µs.',
        caveat:
          'i7-12700H laptop · WSL2 · 4 vCPU · 11 GiB. For spotting regressions, not absolute claims.',
        source: 'docs/benchmarks.md',
      },
    ],
  },
  {
    id: 'designed-with-purpose',
    index: '02',
    title: 'Designed with purpose',
    lead: 'Each product does one job and says plainly what it leaves out. A missing feature is better than a feature that pretends.',
    statements: [
      {
        product: 'terminal',
        text: '“No accounts, no cloud, no AI.” Terminal manages terminals, SSH, SFTP and tunnels on one local core, and does not claim Docker management, monitoring dashboards or deployments.',
      },
      {
        product: 'storage',
        text: 'Storage rejects SSE-S3, SSE-KMS and SSE-C headers so that nothing claims encryption that does not exist. SigV2 is rejected on purpose.',
      },
      {
        product: 'nano',
        text: 'Nano keeps language models out of routing: grammar detectors run first, then a 2.9 MiB n-gram classifier. Every routing decision carries its reasons.',
      },
      {
        product: 'charts',
        text: 'Charts has its own math core (scales, curves, LTTB, k-d tree) with no dependencies, and no third-party chart library underneath.',
      },
    ],
  },
  {
    id: 'built-for-the-future',
    index: '03',
    title: 'Built for the future',
    lead: 'Open interfaces, typed boundaries and honest stages, so that what you build on a JAFARI product today still fits tomorrow.',
    statements: [
      {
        product: 'storage',
        text: 'Storage speaks the S3 API: AWS CLI 2.27, rclone 1.70 and the MinIO client pass smoke tests. Metadata lives in SQLite or PostgreSQL behind one contract.',
      },
      {
        product: 'nano',
        text: 'Nano serves an OpenAI-compatible /v1 API next to its native one and runs any GGUF model through a pinned llama.cpp build (b12859).',
      },
      {
        product: 'terminal',
        text: 'Terminal’s Tauri shell exposes 102 typed IPC commands, each with its own capability. Its Rust code is compiled with unsafe_code = "deny".',
      },
      {
        product: 'charts',
        text: 'Charts renders on the server and hydrates on the client, and both paths are tested. Until 1.0, a minor version may change the API.',
      },
    ],
  },
  {
    id: 'simplicity-without-limitations',
    index: '04',
    title: 'Simplicity without limitations',
    lead: 'The surface is one line. Underneath is a real system: a math core, an S3 engine, a router, an SSH stack.',
    snippets: [
      {
        product: 'charts',
        language: 'tsx',
        label: 'Charts · React',
        code: '<LineChart data={daily} xKey="date" yKey="users" label="Active users" />',
        note: 'Keyboard navigation, a generated description and a hidden data table come with it.',
      },
      {
        product: 'storage',
        language: 'bash',
        label: 'Storage · any S3 client',
        code: 'aws --endpoint-url http://127.0.0.1:9000 s3 cp ./photo.jpg s3://studenthub/posts/123/photo.jpg',
        note: 'Every write is hashed with BLAKE3 and verified again on read.',
      },
      {
        product: 'nano',
        language: 'bash',
        label: 'Nano · CLI',
        code: 'jafari-nano run "What is 17% of 2450?"',
        note: 'Answered by the Algorithmic Engine without calling a model. Formal tasks get an exact answer or none.',
      },
      {
        product: 'terminal',
        language: 'bash',
        label: 'Terminal · CLI',
        code: 'jafari diagnose prod --json',
        note: 'DNS, TCP, SSH server, host key and auth methods, timed, without logging in.',
      },
    ],
  },
  {
    id: 'reliability-by-design',
    index: '05',
    title: 'Reliability by design',
    lead: 'We publish what passes, what fails and what has not been tested yet, in the same place as the claim.',
    evidence: [
      {
        product: 'terminal',
        figure: '365 · 672 · 16 · 10',
        what: 'Rust, Vitest, OpenSSH-in-Docker and Playwright tests, all passing in release run #2.',
        caveat:
          'Windows and macOS are built in CI only and not tested on real machines. An 8-hour soak has not been run.',
        source: 'RELEASE_READINESS.md',
      },
      {
        product: 'storage',
        figure: '288 pass · 183 fail',
        what: 'Ceph s3-tests on 2026-11-28: 288 tests pass and 183 fail. CI fails if fewer than 288 pass.',
        caveat: 'Full Amazon S3 compatibility is not claimed.',
        source: 'docs/api/s3-compatibility.md',
      },
      {
        product: 'nano',
        figure: '1.26× / 1.36×',
        what: 'Fewer CPU-seconds per correct answer than a single model, in Standard / Fast mode. The goal is 3×: the hypothesis is not confirmed.',
        caveat:
          'Jafari Mix v1 dev split, 380 short-answer tasks, one machine (i5-12400, WSL2). Does not carry over to open questions.',
        source: 'docs/REPORT.md',
      },
      {
        product: 'nano',
        figure: '532 / 532',
        what: 'Algorithmic Engine test tasks answered correctly, with 0 wrong answers on 116 traps.',
        caveat: 'The repository’s own test set.',
        source: 'docs/REPORT.md',
      },
      {
        product: 'charts',
        figure: '0.17 MB',
        what: 'Memory growth over 3,500 mounts, with 0 DOM nodes left behind.',
        caveat: '2026-11-26 · i5-12400 · Chromium, production build.',
        source: 'benchmarks/results/REPORT.md',
      },
    ],
  },
];

export interface Practice {
  title: string;
  body: string;
  example: string;
}

export const PRACTICES: readonly Practice[] = [
  {
    title: 'Measure before claiming',
    body: 'A number appears only with its machine, date and conditions. If it was not measured, it is not on the page.',
    example:
      'Charts: “No comparison with other libraries is claimed.” Storage labels its benchmarks “for spotting regressions, not absolute claims”.',
  },
  {
    title: 'State the limits',
    body: 'Unverified is written as unverified, next to the feature it limits.',
    example:
      'Nano: GPU detection and optional offload are untested on hardware; CPU is the verified path. Terminal: Windows and macOS builds come from CI only and are unsigned.',
  },
  {
    title: 'Local-first',
    body: 'Software runs on machines you control, and stays on loopback until you decide otherwise.',
    example:
      'Terminal has no accounts, cloud or telemetry. Nano listens on 127.0.0.1:8690; any other bind needs allow_external and require_auth. Storage is self-hosted, with its admin listener on loopback.',
  },
  {
    title: 'Security by default',
    body: 'The safe path is the default path. Anything weaker is an explicit choice, and the docs say what it does not cover.',
    example:
      'Terminal never auto-accepts a host key and blocks a changed one with no “continue” button. Storage encrypts at rest with AES-256-GCM per block when enabled; it is off by default and covers blob content only.',
  },
  {
    title: 'Accessibility',
    body: 'Keyboard, screen readers and reduced motion are part of the definition of done.',
    example:
      'Charts ships generated descriptions, keyboard navigation, a hidden data table and forced-colours support, checked by an axe suite. These websites are checked against WCAG 2.2 AA in both themes.',
  },
];

export interface TechGroup {
  label: string;
  items: readonly string[];
}

export interface TechEntry {
  /** A product, or the web platform itself. */
  id: ProductId | 'web';
  name: string;
  groups: readonly TechGroup[];
}

export const TECHNOLOGY: readonly TechEntry[] = [
  {
    id: 'charts',
    name: 'JAFARI Charts',
    groups: [
      {
        label: 'Core',
        items: ['TypeScript', 'own math core, no dependencies', 'LTTB', 'k-d tree'],
      },
      { label: 'Rendering', items: ['React ≥ 18.2', 'SVG', 'Canvas 2D (lazy)'] },
      { label: 'Ships as', items: ['npm · ESM', '@startupjafari/charts', 'MIT'] },
    ],
  },
  {
    id: 'storage',
    name: 'JAFARI Storage',
    groups: [
      {
        label: 'Core',
        items: ['Rust', 'one binary, 14 crates', 'BLAKE3', 'AES-256-GCM', 'Zstandard'],
      },
      { label: 'Interfaces', items: ['S3 API', 'SigV4', 'Prometheus', 'OpenTelemetry'] },
      { label: 'Data', items: ['SQLite (WAL)', 'PostgreSQL', 'Reed–Solomon erasure coding'] },
      {
        label: 'Console',
        items: ['React 19', 'Vite', 'TanStack Router', 'Tailwind CSS 4', 'Radix'],
      },
      {
        label: 'Ships as',
        items: ['Docker image (amd64, arm64)', 'Helm chart', 'Linux tar.gz', 'Apache-2.0'],
      },
    ],
  },
  {
    id: 'nano',
    name: 'JAFARI Nano',
    groups: [
      { label: 'Core', items: ['Rust', '14 crates', 'axum'] },
      { label: 'Inference', items: ['llama.cpp b12859', 'GGUF', 'model2vec embedder'] },
      { label: 'Knowledge', items: ['SQLite FTS5', 'int8 vectors', 'hybrid search'] },
      { label: 'Desktop', items: ['Tauri 2', 'React 19', 'Tailwind CSS 4', 'Radix'] },
      { label: 'Ships as', items: ['build from source', 'Linux x86_64', 'licence to be decided'] },
    ],
  },
  {
    id: 'terminal',
    name: 'JAFARI Terminal',
    groups: [
      { label: 'Core', items: ['Rust 2024', 'russh', 'portable-pty / ConPTY'] },
      { label: 'Desktop', items: ['Tauri 2', 'React', 'TypeScript', 'Tailwind CSS', 'xterm.js'] },
      {
        label: 'Data',
        items: ['SQLite (WAL)', 'OS keychain', 'Argon2id + XChaCha20-Poly1305 vault'],
      },
      {
        label: 'Ships as',
        items: ['build from source', 'installers built, not published', 'licence to be decided'],
      },
    ],
  },
  {
    id: 'web',
    name: 'This website',
    groups: [
      { label: 'Stack', items: ['React 19', 'Vite 8', 'Tailwind CSS 4', 'TypeScript 5.9'] },
      {
        label: 'Delivery',
        items: ['prerendered static HTML', 'self-hosted Geist fonts', 'no animation library'],
      },
    ],
  },
];
