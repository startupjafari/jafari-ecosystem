import type { ReactNode } from 'react';
import { Container } from '@jafari/design-system';

export interface PageHeaderProps {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  /** Buttons under the lead. */
  actions?: ReactNode;
  /** Small print under the lead (e.g. "Last updated"). */
  meta?: ReactNode;
}

/**
 * The top of every secondary page: eyebrow, the page's single <h1>, lead and
 * optional actions. On wide screens a quiet construction drawing (a path that
 * ends in a module) sits on a faded grid to the right, away from the text.
 */
export function PageHeader({ eyebrow, title, lead, actions, meta }: PageHeaderProps) {
  return (
    <section
      aria-labelledby="page-title"
      className="relative overflow-hidden border-b border-border"
    >
      <div
        aria-hidden="true"
        className="site-grid site-grid-fade-right absolute inset-0 hidden lg:block"
      />
      <Container className="relative pt-14 pb-14 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20">
        <PathAndModule className="pointer-events-none absolute top-1/2 right-(--jf-gutter) hidden -translate-y-1/2 xl:block" />
        <p className="eyebrow text-fg-tertiary">{eyebrow}</p>
        <h1 id="page-title" className="mt-4 max-w-3xl text-h1 text-fg">
          {title}
        </h1>
        {lead ? <p className="mt-5 max-w-2xl text-lead text-fg-secondary">{lead}</p> : null}
        {meta ? <div className="mt-5 text-small text-fg-tertiary">{meta}</div> : null}
        {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}
      </Container>
    </section>
  );
}

/** Decorative: one path with mitred turns, ending in the module. 20-unit grid. */
function PathAndModule({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 200" width="240" height="200" aria-hidden="true" className={className}>
      <path
        d="M10 170H90V90H170V50"
        fill="none"
        strokeWidth="2"
        strokeLinejoin="miter"
        strokeLinecap="butt"
        className="stroke-border-strong"
      />
      <rect x="6" y="166" width="8" height="8" rx="1.5" className="fill-border-strong" />
      <rect x="160" y="20" width="20" height="20" rx="4" className="fill-accent" />
    </svg>
  );
}
