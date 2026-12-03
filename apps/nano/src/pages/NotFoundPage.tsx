import { Button, Container } from '@jafari/design-system';
import { ArrowLeft, Github } from '@jafari/icons';
import { REPO } from '../content/facts';
import { CELL, hexPoints } from '../sections/hero/lattice';

const SECTIONS = [
  { label: 'Architecture', href: '/#architecture' },
  { label: 'Performance', href: '/#performance' },
  { label: 'CLI', href: '/#cli' },
  { label: 'API', href: '/#api' },
  { label: 'Build from source', href: '/#get-started' },
] as const;

/** A single empty cell: the request found no route. */
function EmptyCell() {
  const r = CELL * 1.6;
  return (
    <svg viewBox="0 0 96 96" className="size-20" aria-hidden="true">
      <polygon
        points={hexPoints(48, 48, r)}
        fill="none"
        stroke="var(--jf-border-strong)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <rect
        x="42"
        y="42"
        width="12"
        height="12"
        rx="2.4"
        fill="none"
        stroke="var(--jf-accent)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-title" className="section-y-lg">
      <Container className="flex max-w-2xl flex-col items-start gap-6">
        <EmptyCell />
        <p className="eyebrow text-accent-text">404 · not found</p>
        <h1 id="not-found-title" className="text-h1 text-fg">
          No route for this page
        </h1>
        <p className="text-lead text-fg-secondary">
          The address does not exist on nano.jafari.tech. Everything about JAFARI Nano is on one
          page.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <a href="/">
              <ArrowLeft aria-hidden="true" />
              Back to JAFARI Nano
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
        <nav
          aria-label="Sections of the home page"
          className="mt-4 w-full border-t border-border pt-6"
        >
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {SECTIONS.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  className="text-small text-fg-secondary underline-offset-4 hover:text-fg hover:underline"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </section>
  );
}
