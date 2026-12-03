import { FeatureCard, Section } from '@jafari/design-system';
import { BookOpen, FileCode, FileText, Layers, Shield, Terminal } from '@jafari/icons';
import type { ReactNode } from 'react';
import { DOCS, repoFile } from '../content/facts';

const ICONS: Record<string, ReactNode> = {
  'User guide': <BookOpen />,
  Installation: <FileText />,
  CLI: <Terminal />,
  Troubleshooting: <FileText />,
  'Architecture overview': <Layers />,
  'Architecture decisions': <FileCode />,
  'Threat model': <Shield />,
  'Security audit': <Shield />,
  Changelog: <FileText />,
};

export function Docs() {
  return (
    <Section
      id="docs"
      eyebrow="Documentation"
      title="Read how it works, in the repository."
      description="User guides, architecture, security and the changelog live next to the code on GitHub. The documentation is written in Russian."
      className="border-t border-border"
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DOCS.map((doc) => (
          <li key={doc.path} className="flex">
            <FeatureCard
              className="w-full"
              icon={ICONS[doc.title]}
              title={doc.title}
              description={
                <>
                  {doc.description}
                  <span className="mt-2 block font-mono text-[11px] text-fg-tertiary">
                    {doc.path}
                  </span>
                </>
              }
              href={repoFile(doc.path)}
              external
              linkLabel="Open on GitHub"
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
