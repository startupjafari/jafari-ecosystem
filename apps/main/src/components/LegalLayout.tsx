import type { ReactNode } from 'react';
import { Container } from '@jafari/design-system';
import { PageHeader } from './PageHeader';

export const LAST_UPDATED = { iso: '2026-12-03', label: '3 December 2026' } as const;

export interface LegalLayoutProps {
  title: string;
  lead: string;
  /** Short plain-language summary shown before the full text. */
  summary: readonly string[];
  children: ReactNode;
}

/** Shared frame for the privacy policy and the terms: header, summary, prose. */
export function LegalLayout({ title, lead, summary, children }: LegalLayoutProps) {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title={title}
        lead={lead}
        meta={
          <p>
            Last updated: <time dateTime={LAST_UPDATED.iso}>{LAST_UPDATED.label}</time>
          </p>
        }
      />
      <Container className="grid gap-12 py-16 sm:py-20 lg:grid-cols-12 lg:gap-8 lg:py-24">
        <aside
          aria-labelledby="summary-title"
          className="lg:col-span-4 lg:col-start-9 lg:row-start-1"
        >
          <div className="rounded-lg border border-border bg-bg-subtle p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 id="summary-title" className="eyebrow text-fg-tertiary">
              In short
            </h2>
            <ul className="mt-4 space-y-3">
              {summary.map((line) => (
                <li key={line} className="flex gap-3 text-small text-fg-secondary">
                  <span
                    aria-hidden="true"
                    className="mt-2 size-1.5 shrink-0 rounded-[1px] bg-accent"
                  />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </aside>
        <article className="prose-jf min-w-0 lg:col-span-7 lg:row-start-1">{children}</article>
      </Container>
    </>
  );
}
