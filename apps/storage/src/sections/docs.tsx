import { Section } from '@jafari/design-system';
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  Package,
  ShieldCheck,
  Table,
  Clock,
} from '@jafari/icons';
import { external, RELEASES, repoFile, repoTree } from '../lib/links';
import type { IconComponent } from './console/ui';

const DOCS: readonly {
  icon: IconComponent;
  title: string;
  body: string;
  path: string;
  href: string;
}[] = [
  {
    icon: BookOpen,
    title: 'README',
    body: 'What works today, quick start, the CLI and configuration.',
    path: 'README.md',
    href: repoFile('README.md'),
  },
  {
    icon: FileText,
    title: 'Documentation',
    body: 'Architecture, the JTP protocol, deployment, security and benchmarks.',
    path: 'docs/',
    href: repoTree('docs'),
  },
  {
    icon: Table,
    title: 'S3 compatibility',
    body: 'Every operation, its status and how it is verified.',
    path: 'docs/api/s3-compatibility.md',
    href: repoFile('docs/api/s3-compatibility.md'),
  },
  {
    icon: ShieldCheck,
    title: 'Security policy',
    body: 'How to report a vulnerability, supported versions and the security model.',
    path: 'SECURITY.md',
    href: repoFile('SECURITY.md'),
  },
  {
    icon: Clock,
    title: 'Changelog',
    body: 'What changed in each release, 0.2.0 included.',
    path: 'CHANGELOG.md',
    href: repoFile('CHANGELOG.md'),
  },
  {
    icon: Package,
    title: 'Releases',
    body: 'Release notes, Linux archives and SHA256SUMS.',
    path: 'github.com/startupjafari/jafari-storage/releases',
    href: RELEASES,
  },
];

export function Docs() {
  return (
    <Section
      id="docs"
      eyebrow="Documentation"
      title="Everything lives in the repository"
      description="There is no separate documentation site yet. The README, the docs folder and the compatibility table are the reference."
      tone="subtle"
    >
      <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {DOCS.map((doc) => (
          <li key={doc.title} className="flex">
            <a
              href={doc.href}
              {...external}
              className="group/doc flex w-full flex-col gap-3 bg-bg-subtle p-5 transition-jf hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:p-6"
            >
              <span className="flex items-center justify-between gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-8 items-center justify-center rounded-md border border-border bg-bg text-accent-text"
                >
                  <doc.icon className="size-4" />
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 text-fg-tertiary transition-jf group-hover/doc:-translate-y-px group-hover/doc:translate-x-px group-hover/doc:text-fg"
                />
              </span>
              <span className="text-base font-semibold tracking-[-0.01em] text-fg">
                {doc.title}
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
              <span className="text-small text-fg-secondary">{doc.body}</span>
              <span className="mt-auto truncate pt-1 font-mono text-xs text-fg-tertiary">
                {doc.path}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
