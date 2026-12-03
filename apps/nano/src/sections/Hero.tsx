import { Badge, Button, Container, StatusBadge } from '@jafari/design-system';
import {
  ArrowRight,
  CircleCheck,
  CircleDashed,
  Github,
  Lock,
  TriangleAlert,
  type Icon,
} from '@jafari/icons';
import { NANO, REPO } from '../content/facts';
import { CoreVisual } from './hero/CoreVisual';

interface Fact {
  term: string;
  value: string;
  detail: string;
  icon: Icon;
  tone: string;
}

/** What is true today, in the first screen (brief §0). Words carry the meaning; icons support. */
const FACTS: readonly Fact[] = [
  {
    term: 'Stage',
    value: 'In development · v0.1.0-dev',
    detail: 'No release, installer or Docker image.',
    icon: CircleDashed,
    tone: 'text-info-text',
  },
  {
    term: 'Verified',
    value: 'Linux x86_64, CPU',
    detail: 'Engine, CLI, HTTP API and SDKs, tested against a real llama-server.',
    icon: CircleCheck,
    tone: 'text-success-text',
  },
  {
    term: 'Not verified',
    value: 'GPU, Windows, macOS, ARM',
    detail: 'Never run on that hardware.',
    icon: TriangleAlert,
    tone: 'text-warning-text',
  },
  {
    term: 'Readiness',
    value: 'Not production-ready',
    detail: 'Fit for an internal pilot: a local engine or a headless worker over HTTP.',
    icon: TriangleAlert,
    tone: 'text-warning-text',
  },
  {
    term: 'Licence',
    value: 'Not chosen yet',
    detail: 'Source-available, all rights reserved.',
    icon: Lock,
    tone: 'text-fg-tertiary',
  },
];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="nano-hero-grid pointer-events-none absolute inset-0" />
      <Container className="relative grid grid-cols-1 items-center gap-12 pt-12 pb-14 sm:pt-16 lg:grid-cols-12 lg:gap-10 lg:pt-20 lg:pb-20">
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* Stacked below sm on purpose: at ~390 px the badges sit on their wrap point, so a font swap would rewrap them (layout shift). */}
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <StatusBadge
              stage={NANO.status.stage}
              label="In development"
              version={NANO.status.version}
            />
            <Badge variant="outline" mono>
              Linux x86_64 · CPU
            </Badge>
          </div>

          <h1 id="hero-title" className="text-display text-fg">
            Small footprint.
            <br />
            <span className="text-fg-secondary lg:whitespace-nowrap">Powerful intelligence.</span>
          </h1>

          <p className="max-w-xl text-lead text-fg-secondary">
            A CPU-first local AI engine that answers each request by the cheapest path that is good
            enough: algorithms, specialists, local knowledge, then compact models. The metric is
            quality per unit of CPU, RAM and latency, not tokens per second.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <a href="#get-started" data-cta="primary">
                Get started
                <ArrowRight aria-hidden="true" />
              </a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href={REPO} target="_blank" rel="noopener noreferrer">
                <Github aria-hidden="true" />
                View on GitHub
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          </div>

          <p className="text-caption text-fg-tertiary">
            No release yet: build from source on Linux x86_64. Source-available, licence to be
            decided.
          </p>
        </div>

        <div className="lg:col-span-5">
          <CoreVisual className="mx-auto w-full max-w-[540px]" />
        </div>
      </Container>

      <div className="relative border-y border-border bg-bg-subtle/70">
        <Container>
          <dl className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5">
            {FACTS.map((fact, i) => (
              <div
                key={fact.term}
                className={
                  'flex flex-col gap-1 py-4 sm:py-5 sm:pr-5 ' +
                  (i > 0 ? 'lg:border-l lg:border-border lg:pl-5 ' : '') +
                  (i >= 2 ? 'sm:border-t sm:border-border lg:border-t-0 ' : '') +
                  (i === 4 ? 'sm:col-span-2 lg:col-span-1' : '')
                }
              >
                <dt className="eyebrow flex items-center gap-1.5 text-fg-tertiary">
                  <fact.icon aria-hidden="true" className={`size-3.5 ${fact.tone}`} />
                  {fact.term}
                </dt>
                <dd className="text-small font-medium text-fg">{fact.value}</dd>
                <dd className="text-caption text-fg-secondary">{fact.detail}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </div>
    </section>
  );
}
