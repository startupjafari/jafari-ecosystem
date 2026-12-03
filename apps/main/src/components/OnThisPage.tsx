import type { ReactNode } from 'react';

export interface TocItem {
  id: string;
  label: string;
  /** Optional leading visual (e.g. a product mark). */
  icon?: ReactNode;
}

/**
 * In-page navigation. Below lg it is a row of chips above the content; from lg
 * a sticky column. It is always visible, so every link can be used.
 */
export function OnThisPage({
  items,
  label = 'On this page',
}: {
  items: readonly TocItem[];
  label?: string;
}) {
  return (
    <nav aria-label={label} className="min-w-0 lg:sticky lg:top-24 lg:self-start">
      <p className="eyebrow text-fg-tertiary">{label}</p>
      <ul className="mt-3 flex flex-wrap gap-2 lg:mt-4 lg:flex-col lg:gap-0 lg:border-l lg:border-border">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="inline-flex min-h-9 items-center gap-2 rounded-sm border border-border px-3 text-small text-fg-secondary transition-jf hover:border-border-strong hover:text-fg lg:-ml-px lg:min-h-8 lg:rounded-none lg:border-0 lg:border-l lg:border-transparent lg:px-4 lg:hover:border-fg-secondary"
            >
              {item.icon}
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
