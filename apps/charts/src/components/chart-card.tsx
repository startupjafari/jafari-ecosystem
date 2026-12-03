import { Badge, cn } from '@jafari/design-system';
import type { ReactNode } from 'react';

export interface ChartCardProps {
  /** Card title (the chart's subject). */
  title: ReactNode;
  /** Mono label under or next to the title, e.g. the component name. */
  code?: ReactNode;
  /** Short description under the title. */
  description?: ReactNode;
  /** Right side of the header (badges, controls). */
  aside?: ReactNode;
  headingLevel?: 'h3' | 'h4';
  footer?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

/**
 * Surface for a live chart. The chart root has no background of its own; this
 * card supplies it (and `chart-surface` tells the chart which colour to ring
 * markers with and to use in exports).
 */
export function ChartCard({
  title,
  code,
  description,
  aside,
  headingLevel: Heading = 'h3',
  footer,
  className,
  bodyClassName,
  children,
}: ChartCardProps) {
  return (
    <div
      className={cn(
        'chart-surface flex min-w-0 flex-col rounded-lg border border-border bg-surface shadow-edge light:shadow-sm',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="flex min-w-0 flex-col gap-1">
          <Heading className="text-sm font-semibold tracking-[-0.01em] text-fg">{title}</Heading>
          {code ? <p className="truncate font-mono text-xs text-accent-text">{code}</p> : null}
          {description ? <p className="text-caption text-fg-secondary">{description}</p> : null}
        </div>
        {aside ? <div className="flex shrink-0 items-center gap-2">{aside}</div> : null}
      </div>
      <div className={cn('chart-slot px-3 pt-3 pb-3 sm:px-4 sm:pb-4', bodyClassName)}>
        {children}
      </div>
      {footer ? (
        <div className="mt-auto border-t border-border px-4 py-2.5 font-mono text-[11px] text-fg-tertiary sm:px-5">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

/** The honest label for generated data. */
export function SampleBadge({ children = 'Sample data' }: { children?: ReactNode }) {
  return (
    <Badge variant="outline" size="sm">
      {children}
    </Badge>
  );
}
