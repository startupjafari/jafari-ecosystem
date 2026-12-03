import { Badge, FeatureCard, Section } from '@jafari/design-system';
import { ArrowUpRight, BookOpen, FileText, Network, Waypoints } from '@jafari/icons';
import { repoFile, repoTree } from '../content/facts';

const DOCUMENTS = [
  {
    icon: <BookOpen />,
    title: 'README',
    body: 'Status, quick start and a map of the crates.',
    path: 'README.md',
  },
  {
    icon: <Network />,
    title: 'Architecture',
    body: 'Principles, the life of a request, the routes and every component.',
    path: 'docs/ARCHITECTURE.md',
  },
  {
    icon: <Waypoints />,
    title: 'HTTP API',
    body: 'Endpoints, errors, authentication, streaming, jobs and cancellation.',
    path: 'docs/api/README.md',
  },
  {
    icon: <FileText />,
    title: 'Report',
    body: 'What phases 1–12 delivered, every measurement, the limits and production readiness.',
    path: 'docs/REPORT.md',
  },
] as const;

const EXAMPLES = [
  {
    name: 'Storage',
    path: 'examples/storage',
    body: 'Index text files through /v1/embeddings for semantic search.',
  },
  {
    name: 'Terminal',
    path: 'examples/terminal',
    body: 'Start, stop and check the daemon from Rust.',
  },
  {
    name: 'StudentHub',
    path: 'examples/studenthub',
    body: 'A queue and a worker pool across Nano instances, with Retry-After backoff.',
  },
  {
    name: 'Charts',
    path: 'examples/charts',
    body: 'Sample /metrics into rows for @startupjafari/charts.',
  },
  {
    name: 'Streaming',
    path: 'examples/streaming',
    body: 'Server-sent events from curl, Node and Python.',
  },
  {
    name: 'Headless',
    path: 'examples/headless',
    body: 'A systemd user service with an API key.',
  },
] as const;

export function Docs() {
  return (
    <Section
      id="docs"
      tone="subtle"
      eyebrow="Documentation"
      title="The documentation lives in the repository"
      description="Four documents cover the engine end to end. They are currently written in Russian."
    >
      <div className="flex flex-col gap-14">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DOCUMENTS.map((doc) => (
            <FeatureCard
              key={doc.path}
              icon={doc.icon}
              title={doc.title}
              href={repoFile(doc.path)}
              external
              linkLabel="Open on GitHub"
            >
              <p>{doc.body}</p>
              <p className="mt-3 flex flex-wrap items-center gap-2">
                <code className="font-mono text-xs text-fg-tertiary">{doc.path}</code>
                <Badge size="sm" variant="outline">
                  Russian
                </Badge>
              </p>
            </FeatureCard>
          ))}
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex max-w-3xl flex-col gap-1.5">
            <h3 className="text-h3 text-fg">Integration examples</h3>
            <p className="text-small text-fg-secondary">
              Small programs in <code className="font-mono text-[0.9em] text-fg">examples/</code>{' '}
              that talk to <code className="font-mono text-[0.9em] text-fg">jafari-nano serve</code>{' '}
              over HTTP. They are examples, not integrations shipped in other JAFARI products.
            </p>
          </div>
          <ul className="grid grid-cols-1 border-t border-border sm:grid-cols-2 lg:grid-cols-3">
            {EXAMPLES.map((example) => (
              <li key={example.path} className="border-b border-border">
                <a
                  href={repoTree(example.path)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full flex-col gap-1 py-4 pr-4 transition-jf hover:bg-surface-hover/40 sm:px-4"
                >
                  <span className="flex items-center gap-2 text-small font-medium text-fg">
                    {example.name}
                    <span className="font-mono text-xs font-normal text-fg-tertiary">
                      {example.path}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="ml-auto size-4 text-fg-tertiary transition-transform duration-(--jf-duration-fast) group-hover:-translate-y-px group-hover:translate-x-px"
                    />
                  </span>
                  <span className="text-small text-fg-secondary">{example.body}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
