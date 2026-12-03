import { cn } from '@jafari/design-system';
import type { ReactNode } from 'react';

export interface FeatureItem {
  icon?: ReactNode;
  title: ReactNode;
  body: ReactNode;
}

/**
 * Features as a quiet list separated by hairlines (no cards: brand book §7.6).
 * Titles are h3 under the section's h2.
 */
export function FeatureList({
  items,
  columns = 1,
  className,
}: {
  items: readonly FeatureItem[];
  columns?: 1 | 2 | 3;
  className?: string;
}) {
  return (
    <ul
      className={cn(
        'grid gap-x-10 gap-y-0',
        columns === 2 && 'sm:grid-cols-2',
        columns === 3 && 'sm:grid-cols-2 lg:grid-cols-3',
        className,
      )}
    >
      {items.map((item, index) => (
        <li key={index} className="flex gap-4 border-t border-border py-5">
          {item.icon ? (
            <span
              aria-hidden="true"
              className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-bg-subtle text-accent-text [&_svg]:size-4"
            >
              {item.icon}
            </span>
          ) : null}
          <div className="min-w-0 space-y-1.5">
            <h3 className="text-base font-semibold tracking-[-0.01em] text-fg">{item.title}</h3>
            <div className="text-small text-fg-secondary">{item.body}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Inline technical token (shell name, path, flag) in a compact mono chip. */
export function Token({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <code
      className={cn(
        'inline-flex h-6 items-center rounded-xs border border-border bg-bg-subtle px-1.5 font-mono text-xs text-fg',
        className,
      )}
    >
      {children}
    </code>
  );
}
