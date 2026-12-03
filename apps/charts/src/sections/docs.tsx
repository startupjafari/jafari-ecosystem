import { Callout, FeatureCard, Section } from '@jafari/design-system';
import { BookOpen, FileText, GitBranch, Github, Package } from '@jafari/icons';
import type { ReactNode } from 'react';
import { LINKS } from '../data/facts';

interface DocLink {
  title: string;
  href: string;
  icon: ReactNode;
  description: string;
  linkLabel: string;
}

const DOCS: readonly DocLink[] = [
  {
    title: 'README',
    href: LINKS.readme,
    icon: <BookOpen />,
    description:
      'The reference today: install, quick start, every common prop, axes, series, theming, export, accessibility, Next.js and server rendering.',
    linkLabel: 'Read on GitHub',
  },
  {
    title: 'Changelog',
    href: LINKS.changelog,
    icon: <FileText />,
    description: 'What changed in each release. Until 1.0 a minor version may change the API.',
    linkLabel: 'CHANGELOG.md',
  },
  {
    title: 'Roadmap',
    href: LINKS.roadmap,
    icon: <GitBranch />,
    description:
      'Project status and planned work, such as an SVG string renderer, OffscreenCanvas rendering and Vue and Svelte adapters.',
    linkLabel: 'ROADMAP.md',
  },
  {
    title: 'npm package',
    href: LINKS.npm,
    icon: <Package />,
    description: '@startupjafari/charts 0.1.0, published 27 November 2026 under the MIT licence.',
    linkLabel: 'npmjs.com',
  },
  {
    title: 'Source code',
    href: LINKS.repository,
    icon: <Github />,
    description:
      'The monorepo: math core, React layer, themes, Canvas renderer, export module, benchmarks and tests.',
    linkLabel: 'github.com/startupjafari/jafari-charts',
  },
];

export function Docs() {
  return (
    <Section
      id="docs"
      eyebrow="Documentation"
      title="Read the source of truth"
      description="Documentation lives with the code, in the repository."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DOCS.map((doc) => (
          <FeatureCard
            key={doc.title}
            icon={doc.icon}
            title={doc.title}
            description={doc.description}
            href={doc.href}
            linkLabel={doc.linkLabel}
            external
          />
        ))}
        <Callout title="A hosted documentation site is not available yet" className="self-start">
          The library has a documentation app in its repository, but it is not deployed. Until it
          is, the README on GitHub is the reference for every prop.
        </Callout>
      </div>
    </Section>
  );
}
