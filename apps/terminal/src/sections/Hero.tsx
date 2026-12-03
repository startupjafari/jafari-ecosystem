import { Button, Container } from '@jafari/design-system';
import { ArrowRight, Github } from '@jafari/icons';
import { REPO } from '../content/facts';
import { AppPreview } from './preview/AppPreview';
import { ReleaseBadge } from '../components/ReleaseBadge';

const SPEC: readonly { term: string; value: string; note?: string }[] = [
  { term: 'Desktop', value: 'Tauri 2 · React · xterm.js' },
  { term: 'CLI', value: 'jafari' },
  { term: 'Core', value: 'Rust · russh · portable-pty' },
  { term: 'Data', value: 'SQLite on your machine' },
  { term: 'Builds', value: 'Linux · Windows · macOS', note: 'Windows and macOS: CI builds only' },
  { term: 'Licence', value: 'Not chosen yet', note: 'Source-available, all rights reserved' },
];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <Container className="relative pt-14 pb-12 sm:pt-20 sm:pb-16 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end xl:gap-20">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <ReleaseBadge />
              <span className="text-small text-fg-secondary">Not published yet</span>
            </div>
            <h1 id="hero-title" className="mt-6 max-w-[13ch] text-display text-fg sm:max-w-[15ch]">
              Your infrastructure. One control plane.
            </h1>
            <p className="mt-6 max-w-[38rem] text-lead text-fg-secondary">
              Local-first terminals, SSH, SFTP and tunnels on one Rust core — desktop and CLI.
            </p>
            <p className="mt-3 font-mono text-small text-fg">No accounts, no cloud, no AI.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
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
          </div>

          <dl className="hidden border-t border-border lg:block">
            {SPEC.map((row) => (
              <div
                key={row.term}
                className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 border-b border-border py-2.5"
              >
                <dt className="eyebrow pt-0.5 text-fg-tertiary">{row.term}</dt>
                <dd className="min-w-0">
                  <span className="font-mono text-small text-fg">{row.value}</span>
                  {row.note ? (
                    <span className="block text-caption text-fg-tertiary">{row.note}</span>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>

      <div className="relative">
        <div
          aria-hidden="true"
          className="hero-grid pointer-events-none absolute inset-x-0 -top-10 h-[420px]"
        />
        <Container size="wide" className="relative pb-16 sm:pb-24">
          <AppPreview />
        </Container>
      </div>
    </section>
  );
}
