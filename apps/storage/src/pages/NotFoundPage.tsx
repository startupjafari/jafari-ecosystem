import { Button, CodeBlock, Container } from '@jafari/design-system';
import { ArrowLeft } from '@jafari/icons';

const ERROR = `
<Error>
  <Code>NoSuchKey</Code>
  <Message>The specified key does not exist.</Message>
</Error>
`;

export function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-title" className="section-y-lg">
      <Container className="grid items-center gap-12 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-5">
          <p className="eyebrow text-accent-text">404</p>
          <h1 id="not-found-title" className="text-h1 text-fg">
            Page not found
          </h1>
          <p className="max-w-md text-lead text-fg-secondary">
            There is nothing at this address on storage.jafari.tech. The page may have moved, or the
            link was mistyped.
          </p>
          <Button asChild>
            <a href="/" data-cta="primary">
              <ArrowLeft aria-hidden="true" />
              Back to JAFARI Storage
            </a>
          </Button>
        </div>
        <CodeBlock
          code={ERROR}
          language="text"
          filename="HTTP 404 · S3-style error"
          copyable={false}
          className="w-full max-w-lg lg:justify-self-end"
        />
      </Container>
    </section>
  );
}
