import { Callout, Section, Stat, TextLink, cn } from '@jafari/design-system';
import { MEASURED, repoFile } from '../content/facts';

interface Bar {
  name: string;
  value: number;
  nano: boolean;
}

interface Comparison {
  title: string;
  bars: readonly [Bar, Bar];
  delta: string;
  cpu: string;
  cpuDetail?: string;
}

/** Jafari Mix v1 dev (380 tasks), brief §8. Only the figures the brief allows. */
const COMPARISONS: readonly Comparison[] = [
  {
    title: 'Standard mode vs one model',
    bars: [
      { name: 'Nano Standard', value: 76.6, nano: true },
      { name: 'B-0 · Qwen3.5-2B alone', value: 66.1, nano: false },
    ],
    delta: '+10.5 pp',
    cpu: '1.26× less',
    cpuDetail: '5.20 vs 6.55 CPU-seconds',
  },
  {
    title: 'Fast mode vs one model',
    bars: [
      { name: 'Nano Fast', value: 62.6, nano: true },
      { name: 'B-0 · Qwen3.5-0.8B alone', value: 48.7, nano: false },
    ],
    delta: '+13.9 pp',
    cpu: '1.36× less',
  },
];

function ComparisonPanel({ comparison }: { comparison: Comparison }) {
  return (
    <figure className="m-0 flex flex-col gap-5 rounded-lg border border-border bg-surface p-5 shadow-edge sm:p-6 light:shadow-sm">
      <figcaption className="text-base font-semibold text-fg">{comparison.title}</figcaption>
      <div className="flex flex-col gap-4">
        <p className="eyebrow text-fg-tertiary">Correct answers</p>
        <ul className="flex flex-col gap-3">
          {comparison.bars.map((bar) => (
            <li key={bar.name} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5">
              <span
                className={cn('text-small', bar.nano ? 'font-medium text-fg' : 'text-fg-secondary')}
              >
                {bar.name}
              </span>
              <span className="text-small font-semibold text-fg tnum">{bar.value.toFixed(1)}%</span>
              <span
                aria-hidden="true"
                className="col-span-2 h-2 overflow-hidden rounded-full bg-bg-subtle ring-1 ring-border ring-inset"
              >
                <span
                  className={cn(
                    'block h-full rounded-full',
                    bar.nano ? 'bg-accent' : 'bg-fg-tertiary/55',
                  )}
                  style={{ width: `${bar.value}%` }}
                />
              </span>
            </li>
          ))}
        </ul>
        <p className="text-caption text-fg-secondary">
          Difference <span className="font-medium text-fg tnum">{comparison.delta}</span>
        </p>
      </div>
      <div className="flex flex-col gap-1 border-t border-border pt-4">
        <p className="eyebrow text-fg-tertiary">CPU per correct answer</p>
        <p className="text-h3 font-semibold text-fg tnum">{comparison.cpu}</p>
        {comparison.cpuDetail ? (
          <p className="text-caption text-fg-secondary tnum">{comparison.cpuDetail}</p>
        ) : null}
      </div>
    </figure>
  );
}

const REPORT = repoFile('docs/REPORT.md');

export function Performance() {
  return (
    <Section
      id="performance"
      tone="subtle"
      eyebrow="Performance"
      title="Measured, with caveats attached"
      description={`Every number below comes from ${MEASURED.source}: ${MEASURED.machine}, with ${MEASURED.profiles}. None of it is a general claim about other hardware.`}
    >
      <div className="flex flex-col gap-12">
        <Callout variant="warning" title="The efficiency hypothesis is not confirmed">
          The goal is 3× fewer CPU-seconds per correct answer than a single model (B-0) at no lower
          quality. The measured result is 1.26× in Standard mode and 1.36× in Fast mode.
        </Callout>

        <div className="flex flex-col gap-5">
          <div className="flex max-w-3xl flex-col gap-1.5">
            <h3 className="text-h3 text-fg">Jafari Mix v1, dev split, 380 tasks</h3>
            <p className="text-small text-fg-secondary">
              B-0 is one model answering every task on its own: Qwen3.5-2B for the Standard
              comparison, Qwen3.5-0.8B for Fast.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {COMPARISONS.map((comparison) => (
              <ComparisonPanel key={comparison.title} comparison={comparison} />
            ))}
          </div>
          <p className="max-w-3xl text-small text-fg-secondary">
            <span className="font-medium text-fg">Read with care.</span> Every Mix task asks for a
            short answer, so these results do not carry over to open questions. It is the dev split,
            run on one machine, and the hypothesis above is not confirmed.
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <h3 className="text-h3 text-fg">Footprint and latency</h3>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-4 bg-bg p-5 sm:p-6">
              <Stat
                value="768–776"
                unit="MiB"
                label="Peak memory of the whole daemon in profile A"
                caveat="Docker, 2 vCPU / 2 GiB, with Qwen3.5-0.8B loaded; 0 OOM"
              />
              <div className="flex flex-col gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-1.5 overflow-hidden rounded-full bg-bg-subtle ring-1 ring-border ring-inset"
                >
                  <span className="block h-full w-[55%] rounded-full bg-accent" />
                </span>
                <p className="text-caption text-fg-tertiary">
                  55% of the 1.4 GB budget, as reported
                </p>
              </div>
            </div>
            <div className="bg-bg p-5 sm:p-6">
              <Stat
                value="≈ 1"
                unit="ms"
                label="Algorithmic answer in profile A"
                caveat="Wall time; CPU time about 10 ms or less per answer"
              />
            </div>
            <div className="bg-bg p-5 sm:p-6">
              <Stat
                value="0.9–2.4"
                unit="s"
                label="Answer from Qwen3.5-0.8B in profile A"
                caveat="Translation, explanation and classification requests"
              />
            </div>
            <div className="bg-bg p-5 sm:p-6">
              <Stat
                value="230"
                unit="µs"
                label="Router decision, p99"
                caveat="99.61% effective routing accuracy on 1,296 test items"
              />
            </div>
            <div className="bg-bg p-5 sm:p-6">
              <Stat
                value="100"
                unit="%"
                label="Algorithmic Engine on 532 test tasks"
                caveat="0 wrong answers on 116 trap tasks; p99 0.105 ms"
              />
            </div>
            <div className="bg-bg p-5 sm:p-6">
              <Stat
                value="27"
                unit="MiB"
                label="Release binary"
                caveat="Bare CLI resident memory 4.0 MiB"
              />
            </div>
          </div>
          <p className="text-caption text-fg-tertiary">
            Measured on {MEASURED.machine}; {MEASURED.profiles}. Profile A = Docker with 2 vCPU and
            2 GiB. Source:{' '}
            <TextLink href={REPORT} external variant="subtle">
              {MEASURED.source}
            </TextLink>
            . There are no measurements on GPU, Windows, macOS or ARM.
          </p>
        </div>
      </div>
    </Section>
  );
}
