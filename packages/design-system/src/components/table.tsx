import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

export interface TableProps extends ComponentProps<'table'> {
  /**
   * Accessible name of the scroll container. When set, the wrapper becomes a
   * focusable, labelled region so keyboard users can scroll wide tables.
   */
  label?: string;
  /** Hairline frame around the table (default true). */
  bordered?: boolean;
  containerClassName?: string;
}

/** Semantic table in a horizontally scrolling wrapper. */
export function Table({
  label,
  bordered = true,
  className,
  containerClassName,
  ...props
}: TableProps) {
  return (
    <div
      className={cn(
        'relative w-full overflow-x-auto',
        bordered && 'rounded-lg border border-border',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        containerClassName,
      )}
      {...(label ? { role: 'region', 'aria-label': label, tabIndex: 0 } : {})}
    >
      <table
        className={cn('w-full caption-bottom border-collapse text-small', className)}
        {...props}
      />
    </div>
  );
}

export function TableHeader({ className, ...props }: ComponentProps<'thead'>) {
  return (
    <thead
      className={cn('bg-bg-subtle [&_tr]:border-b [&_tr]:border-border', className)}
      {...props}
    />
  );
}

export function TableBody({ className, ...props }: ComponentProps<'tbody'>) {
  return <tbody className={cn('[&_tr:last-child]:border-0', className)} {...props} />;
}

export function TableFooter({ className, ...props }: ComponentProps<'tfoot'>) {
  return (
    <tfoot
      className={cn('border-t border-border bg-bg-subtle font-medium text-fg', className)}
      {...props}
    />
  );
}

export function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  return (
    <tr
      className={cn(
        'border-b border-border transition-jf hover:bg-surface-hover/50 data-[state=selected]:bg-accent-soft',
        className,
      )}
      {...props}
    />
  );
}

export interface TableHeadProps extends ComponentProps<'th'> {
  numeric?: boolean;
}

export function TableHead({ className, scope = 'col', numeric, ...props }: TableHeadProps) {
  return (
    <th
      scope={scope}
      className={cn(
        'h-10 whitespace-nowrap px-4 text-left align-middle text-xs font-medium text-fg-secondary',
        numeric && 'text-right',
        className,
      )}
      {...props}
    />
  );
}

export interface TableCellProps extends ComponentProps<'td'> {
  numeric?: boolean;
}

export function TableCell({ className, numeric, ...props }: TableCellProps) {
  return (
    <td
      className={cn(
        'px-4 py-3 align-middle text-fg-secondary first:text-fg',
        numeric && 'text-right font-mono text-xs tnum',
        className,
      )}
      {...props}
    />
  );
}

export function TableCaption({ className, ...props }: ComponentProps<'caption'>) {
  return (
    <caption
      className={cn('px-4 py-3 text-left text-caption text-fg-tertiary', className)}
      {...props}
    />
  );
}
