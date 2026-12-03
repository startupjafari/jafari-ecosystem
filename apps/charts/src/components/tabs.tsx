import { cn } from '@jafari/design-system';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: ReactNode;
  content: ReactNode;
}

export interface LightTabsProps {
  items: readonly TabItem[];
  /** Accessible name of the tab list. */
  label: string;
  variant?: 'underline' | 'segmented';
  className?: string;
  listClassName?: string;
  triggerClassName?: string;
  panelClassName?: string;
}

/**
 * WAI-ARIA tabs (automatic activation) without a dependency: arrow keys, Home and
 * End move between tabs. Visually identical to the design-system Tabs.
 *
 * Site-local because the design-system Tabs (Radix, with roving focus and a
 * collection) costs about 5 KB gzip, which this page cannot afford next to the
 * whole chart library. Unlike Radix, every panel is in the server HTML
 * (inactive ones are `hidden`), so the code samples exist without JavaScript.
 */
export function LightTabs({
  items,
  label,
  variant = 'underline',
  className,
  listClassName,
  triggerClassName,
  panelClassName,
}: LightTabsProps) {
  const base = useId();
  const [active, setActive] = useState(items[0]?.id ?? '');
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = items.findIndex((item) => item.id === active);
    const count = items.length;
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const item = items[next];
    if (!item) return;
    setActive(item.id);
    refs.current[next]?.focus();
  }

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn(
          variant === 'underline'
            ? 'flex items-center gap-6 overflow-x-auto border-b border-border [scrollbar-width:none]'
            : 'inline-flex w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-md border border-border bg-bg-subtle p-0.5',
          listClassName,
        )}
      >
        {items.map((item, i) => {
          const selected = item.id === active;
          return (
            <button
              key={item.id}
              ref={(node) => {
                refs.current[i] = node;
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${base}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              data-state={selected ? 'active' : 'inactive'}
              onClick={() => setActive(item.id)}
              className={cn(
                'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap font-medium text-fg-secondary transition-jf',
                'hover:text-fg focus-visible:outline-2 focus-visible:outline-accent',
                variant === 'underline'
                  ? 'relative -mb-px h-10 border-b-2 border-transparent px-0.5 text-sm focus-visible:-outline-offset-2 data-[state=active]:border-accent data-[state=active]:text-fg'
                  : 'h-7 rounded-sm border border-transparent px-3 text-sm focus-visible:outline-offset-1 data-[state=active]:border-border data-[state=active]:bg-surface data-[state=active]:text-fg data-[state=active]:shadow-sm light:data-[state=active]:border-border-strong',
                triggerClassName,
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${base}-panel-${item.id}`}
          aria-labelledby={`${base}-tab-${item.id}`}
          hidden={item.id !== active}
          tabIndex={0}
          className={cn(
            'min-w-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent',
            panelClassName,
          )}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
