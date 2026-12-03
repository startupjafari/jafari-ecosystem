import {
  Badge,
  Callout,
  Section,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@jafari/design-system';
import {
  ArrowDown,
  ArrowRight,
  CircleCheck,
  CircleDashed,
  Cpu,
  Gauge,
  MemoryStick,
  Microchip,
  TriangleAlert,
  type Icon,
} from '@jafari/icons';
import { RECORDING } from '../content/facts';

const DETECTED: readonly { icon: Icon; title: string; body: string }[] = [
  {
    icon: MemoryStick,
    title: 'cgroup v1 and v2',
    body: 'memory.max, memory.current, memory.peak and cpu.max: the limits of the container, not the host.',
  },
  {
    icon: Cpu,
    title: 'Cores that are really usable',
    body: 'sched_getaffinity and physical-core counting, so two allowed threads are not mistaken for four cores.',
  },
  {
    icon: Microchip,
    title: 'SIMD',
    body: 'Reported per machine, for example “AVX2+FMA available”.',
  },
  {
    icon: Gauge,
    title: 'Device class',
    body: 'Chosen from cgroup-effective RAM and cores. It sets the RAM budget, context, models in memory and the largest tier.',
  },
];

const CLASSES = [
  {
    id: 'A1',
    machine: '1 vCPU / 2 GB',
    budget: '1400 MB',
    context: '2048',
    models: '1 / 1',
    tier: 'small',
  },
  {
    id: 'A',
    machine: '2 vCPU / 2 GB',
    budget: '1400 MB',
    context: '2048',
    models: '1 / 1',
    tier: 'small',
  },
  {
    id: 'B',
    machine: '4 vCPU / 4 GB',
    budget: '3000 MB',
    context: '4096',
    models: '1 / 1',
    tier: 'standard',
  },
  { id: 'C', machine: '8 GB', budget: '6000 MB', context: '8192', models: '2 / 2', tier: 'deep' },
  {
    id: 'D',
    machine: '16 GB+, GPU optional',
    budget: '12000 MB',
    context: '16384',
    models: '3 / 4',
    tier: 'deep',
  },
] as const;

const POLICIES = [
  { name: 'Low Resource', body: '70% of the RAM budget, half the context.' },
  { name: 'Balanced', body: 'The defaults in the table above.', tag: 'default' },
  { name: 'Performance', body: 'Context up to 32K, still within the RAM budget.' },
  { name: 'Custom', body: 'Your own limits.' },
] as const;

const PLATFORMS: readonly { name: string; state: string; icon: Icon; tone: string }[] = [
  { name: 'Linux x86_64, CPU', state: 'Verified', icon: CircleCheck, tone: 'text-success-text' },
  {
    name: 'GPU offload',
    state: 'Implemented, untested on hardware',
    icon: TriangleAlert,
    tone: 'text-warning-text',
  },
  {
    name: 'Windows, macOS',
    state: 'Not verified: never run',
    icon: CircleDashed,
    tone: 'text-fg-tertiary',
  },
  { name: 'ARM', state: 'Untested', icon: CircleDashed, tone: 'text-fg-tertiary' },
];

/** Host vs. container, from the recorded doctor run. */
function LimitsDiagram() {
  return (
    <figure className="m-0 flex flex-col gap-3">
      <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
        <div className="flex-1 rounded-lg border border-dashed border-border-strong p-3 sm:p-4">
          <p className="font-mono text-[11px] text-fg-tertiary">host · {RECORDING.machine}</p>
          <p className="mt-1 font-mono text-xs text-fg-secondary">4 CPUs · 11.68 GiB RAM</p>
          <div className="mt-3 rounded-md border border-border-strong bg-surface p-3 shadow-edge sm:p-4 light:shadow-sm">
            <p className="font-mono text-[11px] text-fg-tertiary">cgroup v2 · Docker</p>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-xs">
              <dt className="text-fg-tertiary">cpuset</dt>
              <dd className="text-fg">0,2 → 2 physical cores</dd>
              <dt className="text-fg-tertiary">memory.max</dt>
              <dd className="text-fg">2.00 GiB</dd>
              <dt className="text-fg-tertiary">simd</dt>
              <dd className="text-fg">AVX2+FMA</dd>
            </dl>
          </div>
        </div>
        <div aria-hidden="true" className="flex justify-center text-fg-tertiary">
          <ArrowRight className="hidden size-4 md:block" />
          <ArrowDown className="size-4 md:hidden" />
        </div>
        <div className="rounded-lg border border-accent/50 bg-accent-soft p-3 sm:p-4 md:w-52">
          <p className="font-mono text-[11px] text-accent-soft-text">detected class</p>
          <p className="mt-1 text-h3 font-semibold text-fg">A</p>
          <p className="mt-1 font-mono text-xs leading-relaxed text-fg-secondary">
            RAM budget 1400 MB
            <br />
            context 2048
            <br />1 model · tier small
          </p>
        </div>
      </div>
      <figcaption className="text-caption text-fg-tertiary">
        From the recorded <code className="font-mono">doctor</code> run ({RECORDING.container},{' '}
        {RECORDING.date}): the host has 4 CPUs and 11.68 GiB; Nano sizes itself to the 2 cores and
        2.00 GiB it is allowed.
      </figcaption>
    </figure>
  );
}

export function Hardware() {
  return (
    <Section
      id="hardware"
      eyebrow="CPU / GPU"
      title="Sized to the limits it really gets"
      description="Nano reads the limits of its own cgroup, not the host’s totals, and picks a device class from them. The class sets how much RAM the engine may use, how long the context is and how large a model may load."
    >
      <div className="flex flex-col gap-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {DETECTED.map((item) => (
              <li key={item.title} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-bg-subtle text-accent-text"
                >
                  <item.icon className="size-4" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <h3 className="text-small font-semibold text-fg">{item.title}</h3>
                  <p className="text-small text-fg-secondary">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="lg:col-span-7">
            <LimitsDiagram />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="text-h3 text-fg">Device classes</h3>
          {/* md and up: the table. Narrower: one card per class, nothing scrolls sideways. */}
          <div className="hidden md:block">
            <Table label="Device classes and their limits" className="min-w-[640px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Class</TableHead>
                  <TableHead>Machine</TableHead>
                  <TableHead numeric>RAM budget</TableHead>
                  <TableHead numeric>Context, tokens</TableHead>
                  <TableHead numeric>Models / parallel</TableHead>
                  <TableHead>Max tier</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {CLASSES.map((c) => (
                  <TableRow key={c.id} data-state={c.id === 'A' ? 'selected' : undefined}>
                    <TableCell className="font-mono font-medium">
                      <span className="inline-flex items-center gap-2">
                        {c.id}
                        {c.id === 'A' ? (
                          <Badge size="sm" variant="accent">
                            recorded run
                          </Badge>
                        ) : null}
                      </span>
                    </TableCell>
                    <TableCell>{c.machine}</TableCell>
                    <TableCell numeric>{c.budget}</TableCell>
                    <TableCell numeric>{c.context}</TableCell>
                    <TableCell numeric>{c.models}</TableCell>
                    <TableCell className="font-mono text-xs">{c.tier}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableCaption>Defaults of the Balanced policy.</TableCaption>
            </Table>
          </div>
          <ul
            aria-label="Device classes and their limits"
            className="grid grid-cols-1 gap-3 md:hidden"
          >
            {CLASSES.map((c) => (
              <li
                key={c.id}
                className={
                  'flex flex-col gap-3 rounded-lg border p-4 ' +
                  (c.id === 'A' ? 'border-accent/50 bg-accent-soft' : 'border-border bg-surface')
                }
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-mono text-base font-semibold text-fg">
                    <span className="sr-only">Class </span>
                    {c.id}
                  </span>
                  <span className="text-small text-fg-secondary">{c.machine}</span>
                  {c.id === 'A' ? (
                    <Badge size="sm" variant="accent" className="ml-auto">
                      recorded run
                    </Badge>
                  ) : null}
                </div>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 font-mono text-xs">
                  {(
                    [
                      ['RAM budget', c.budget],
                      ['context, tokens', c.context],
                      ['models / parallel', c.models],
                      ['max tier', c.tier],
                    ] as const
                  ).map(([term, value]) => (
                    <div key={term} className="flex flex-col gap-0.5">
                      <dt className="text-fg-tertiary">{term}</dt>
                      <dd className="text-fg tnum">{value}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
          <p className="text-caption text-fg-tertiary md:hidden">
            Defaults of the Balanced policy.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col gap-4">
            <h3 className="text-h3 text-fg">Resource policies</h3>
            <dl className="divide-y divide-border border-y border-border">
              {POLICIES.map((p) => (
                <div key={p.name} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-6">
                  <dt className="flex shrink-0 items-center gap-2 text-small font-medium text-fg sm:w-40">
                    {p.name}
                    {'tag' in p ? (
                      <Badge size="sm" variant="outline">
                        {p.tag}
                      </Badge>
                    ) : null}
                  </dt>
                  <dd className="text-small text-fg-secondary">{p.body}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="text-h3 text-fg">GPU and platforms</h3>
            <Callout
              variant="warning"
              title="GPU detection and optional offload — untested on hardware"
            >
              CPU is the verified path. Implemented: detection of NVIDIA (nvidia-smi), AMD and Intel
              (DRM) and Apple GPUs; a device preference of <code>auto</code>, <code>cpu</code> or{' '}
              <code>gpu:N</code>; layer offload (<code>-ngl</code>) with GPU builds of llama.cpp.
            </Callout>
            <ul className="divide-y divide-border border-y border-border">
              {PLATFORMS.map((p) => (
                <li key={p.name} className="flex items-center gap-3 py-2.5">
                  <p.icon aria-hidden="true" className={`size-4 shrink-0 ${p.tone}`} />
                  <span className="min-w-0 flex-1 text-small font-medium text-fg">{p.name}</span>
                  <span className="text-right text-small text-fg-secondary">{p.state}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
