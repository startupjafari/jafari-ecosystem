import { cn, Section, Stat } from '@jafari/design-system';
import {
  Activity,
  Cable,
  Gauge,
  GitBranch,
  Layers,
  Network,
  Package,
  ScanSearch,
  ShieldCheck,
  Split,
} from '@jafari/icons';
import type { ReactNode } from 'react';
import { external, repoFile } from '../lib/links';
import type { IconComponent } from './console/ui';

const INTENTS = [
  'avatar',
  'social-feed',
  'story',
  'video',
  'audio',
  'voice-message',
  'document',
  'confidential',
  'backup',
  'archive',
  'chat-attachment',
  'application-assets',
  'software-release',
  'raw',
] as const;

interface Feature {
  id: string;
  icon: IconComponent;
  title: string;
  body: ReactNode;
  spec?: string;
  wide?: boolean;
  extra?: ReactNode;
}

const FEATURES: readonly Feature[] = [
  {
    id: 'integrity',
    icon: ShieldCheck,
    title: 'Integrity first',
    body: 'Every write is hashed with BLAKE3, fsynced and atomically renamed behind a journal, with crash recovery at start-up. Reads are verified before bytes leave the node.',
    wide: true,
    extra: <IntegrityPath />,
  },
  {
    id: 's3',
    icon: Cable,
    title: 'S3 API',
    body: 'Buckets, objects, ranges, conditional requests, multipart uploads including UploadPartCopy, tagging, lifecycle, CORS and bucket policies.',
    spec: 'SigV4 · path-style · virtual-hosted',
  },
  {
    id: 'versioning',
    icon: GitBranch,
    title: 'Versioning',
    body: 'Enable or suspend it per bucket. Deletes leave delete markers, and every version stays reachable by its versionId.',
    spec: 'versionId · delete markers',
  },
  {
    id: 'intents',
    icon: Layers,
    title: 'Intents and the media engine',
    body: (
      <>
        Send <Mono>x-jafari-intent</Mono> with an upload and the intent’s policy admits the write
        and schedules its work. A sandboxed engine (libvips, FFmpeg) renders thumbnails, WebP and
        AVIF, video posters, H.264 and VP9 renditions, and BlurHash or ThumbHash placeholders.
        Manifests and adaptive delivery (DPR, formats, Save-Data) are served under{' '}
        <Mono>/jtp/v1</Mono>.
      </>
    ),
    wide: true,
    extra: <IntentList />,
  },
  {
    id: 'delta',
    icon: Split,
    title: 'Delta transfer and dedup',
    body: 'With the JAFARI SDKs, delta transfer (FastCDC) moves only the chunks that changed. Uploads resume, identical content is stored once per tenant, and Zstandard compresses what compresses.',
    spec: 'FastCDC · resumable · Zstd',
  },
  {
    id: 'search',
    icon: ScanSearch,
    title: 'Search',
    body: 'Full-text search over keys, metadata, tags and text content (FTS5 or PostgreSQL), plus semantic and hybrid search with local embeddings.',
    spec: 'full-text · semantic · hybrid',
  },
  {
    id: 'cluster',
    icon: Network,
    title: 'Cluster',
    body: 'PostgreSQL metadata, rendezvous placement across zones, replication with a write quorum, rebalance, drain and self-healing. Reed–Solomon erasure coding per storage class; blobs under 1 MiB stay replicated.',
    spec: 'ec:K+M · :9100',
  },
  {
    id: 'portable',
    icon: Package,
    title: 'Portable Objects',
    body: 'Copy, move or recall a bucket’s data to Amazon S3, Cloudflare R2, MinIO or another JAFARI node. Resumable, with pause, rollback and residency rules, plus lifecycle tiering.',
    spec: 'copy · move · recall',
  },
  {
    id: 'cache',
    icon: Gauge,
    title: 'Smart Cache and governor',
    body: 'An L1 memory and L2 disk cache. A cgroup-aware governor moves between Performance, Balanced, Protection, Critical and Recovery, and sheds load with 503 SlowDown.',
    spec: 'L1 · L2 · priority classes',
  },
  {
    id: 'observability',
    icon: Activity,
    title: 'Observability',
    body: 'Prometheus metrics, OpenTelemetry tracing over OTLP with W3C context, liveness and readiness probes, JSON logs and online metadata backup.',
    spec: '/metrics · /health/ready',
  },
];

export function Features() {
  return (
    <Section
      id="features"
      eyebrow="Features"
      title="What works today"
      description="Everything on this list is implemented and tested in 0.2.0. Partial and missing parts of the S3 API are listed in the API section below."
    >
      <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <li
            key={feature.id}
            className={cn(
              'flex flex-col gap-3 bg-bg p-5 sm:p-6',
              feature.wide && 'md:col-span-2 lg:grid lg:grid-cols-2 lg:gap-x-8',
            )}
          >
            <div className="flex flex-col gap-3">
              <span
                aria-hidden="true"
                className="flex size-8 items-center justify-center rounded-md border border-border bg-bg-subtle text-accent-text"
              >
                <feature.icon className="size-4" />
              </span>
              <h3 className="text-base font-semibold tracking-[-0.01em] text-fg">
                {feature.title}
              </h3>
              <p className="text-small text-fg-secondary">{feature.body}</p>
              {feature.spec ? (
                <p className="mt-auto pt-1 font-mono text-xs text-fg-tertiary">{feature.spec}</p>
              ) : null}
            </div>
            {feature.extra ? <div className="pt-2 lg:pt-0">{feature.extra}</div> : null}
          </li>
        ))}
      </ul>
      <Performance />
    </Section>
  );
}

function Mono({ children }: { children: ReactNode }) {
  return <code className="font-mono text-[0.92em] text-fg">{children}</code>;
}

/** The integrity guarantees as a short spec sheet (write · start · read · idle). */
function IntegrityPath() {
  const rows: [string, ReactNode][] = [
    [
      'write',
      <>
        stream <Arrow /> BLAKE3 <Arrow /> fsync <Arrow /> atomic rename, behind a journal
      </>,
    ],
    ['start', 'crash recovery at start-up'],
    ['read', 'BLAKE3 verified on read; corrupted bytes are refused, never served'],
    ['idle', 'throttled scrubber, a health passport per blob, quarantine of damage'],
  ];
  return (
    <dl className="flex flex-col divide-y divide-border rounded-lg border border-border bg-bg-subtle/60">
      {rows.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-3 px-3.5 py-2.5">
          <dt className="font-mono text-xs text-accent-text">{label}</dt>
          <dd className="text-xs leading-relaxed text-fg-secondary">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Arrow() {
  return (
    <span aria-hidden="true" className="text-fg-tertiary">
      →
    </span>
  );
}

function IntentList() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-fg-tertiary">
        14 built-in intents, plus your own versioned policies
      </p>
      <ul className="flex flex-wrap gap-1.5">
        {INTENTS.map((intent) => (
          <li
            key={intent}
            className="rounded-sm border border-border bg-bg-subtle px-1.5 py-0.5 font-mono text-[11.5px] text-fg-secondary"
          >
            {intent}
          </li>
        ))}
      </ul>
    </div>
  );
}

const MACHINE = 'Intel Core i7-12700H laptop, WSL2, 4 vCPU, 11 GiB RAM';

const NUMBERS: readonly { value: string; unit?: string; label: string; caveat: string }[] = [
  { value: '3.9', unit: 'GiB/s', label: 'BLAKE3 hashing', caveat: '4 MiB buffer' },
  {
    value: '1.8',
    unit: 'GiB/s',
    label: 'Reading a 32 MiB object',
    caveat: '1.3 GiB/s with BLAKE3 verification',
  },
  { value: '4.8', unit: 'µs', label: 'SigV4 verification', caveat: 'per request' },
  { value: '0.68', unit: 'µs', label: 'Bucket policy evaluation', caveat: 'per request' },
  {
    value: '5,459',
    unit: '/s',
    label: 'Concurrent journal commits',
    caveat: 'with group commit; 436/s without',
  },
  {
    value: '1,120',
    unit: 'GET/s',
    label: 'Downloads, 1 MiB objects',
    caveat: 'p95 40 ms · k6, 32 virtual users',
  },
  {
    value: '106',
    unit: 'PUT/s',
    label: 'Uploads, 1 MiB objects',
    caveat: 'p95 239 ms · k6, 16 virtual users',
  },
  {
    value: '67.6',
    unit: '%',
    label: 'Bytes reused by delta transfer',
    caveat: 'on 360 MiB of second versions',
  },
];

function Performance() {
  return (
    <div className="mt-16 flex flex-col gap-8 sm:mt-20">
      <div className="flex flex-col gap-x-10 gap-y-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex max-w-2xl flex-col gap-2">
          <h3 className="text-h3 text-fg">Reference numbers</h3>
          <p className="text-small text-fg-secondary">
            Measured on one machine: {MACHINE}. The load generator shared the same 4 vCPUs. These
            numbers are for spotting regressions, not absolute claims.
          </p>
        </div>
        <a
          href={repoFile('docs/benchmarks.md')}
          {...external}
          className="shrink-0 font-mono text-xs text-fg-secondary underline decoration-border-strong underline-offset-4 transition-jf hover:text-fg hover:decoration-current"
        >
          docs/benchmarks.md<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {NUMBERS.map((n) => (
          <Stat
            key={n.label}
            value={n.value}
            unit={n.unit}
            label={n.label}
            caveat={n.caveat}
            className="bg-bg p-5 [&_dd]:text-[1.75rem]"
          />
        ))}
      </div>
    </div>
  );
}
