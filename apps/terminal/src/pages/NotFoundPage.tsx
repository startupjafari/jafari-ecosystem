import { Button, Container } from '@jafari/design-system';
import { ArrowLeft, Github } from '@jafari/icons';
import { REPO } from '../content/facts';

export function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-title" className="section-y-lg">
      <Container size="prose">
        <p className="eyebrow text-accent-text">404</p>
        <h1 id="not-found-title" className="mt-3 text-h1 text-fg">
          Page not found
        </h1>
        <p className="mt-4 text-lead text-fg-secondary">
          There is nothing at this address. The JAFARI Terminal site is a single page.
        </p>
        <pre className="mt-8 overflow-x-auto rounded-lg border border-border bg-code-bg px-4 py-3 font-mono text-code text-fg-secondary">
          <span className="text-fg-tertiary select-none">$ </span>
          <span className="text-fg">echo $?</span>
          {'\n'}3<span className="text-fg-tertiary"> # not found</span>
        </pre>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <a href="/">
              <ArrowLeft aria-hidden="true" />
              Back to JAFARI Terminal
            </a>
          </Button>
          <Button asChild variant="secondary">
            <a href={REPO} target="_blank" rel="noopener noreferrer">
              <Github aria-hidden="true" />
              View on GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Button>
        </div>
      </Container>
    </section>
  );
}
