import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/** Keyboard key. For combinations, render one Kbd per key: <Kbd>⌘</Kbd><Kbd>K</Kbd>. */
export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-xs border border-border-strong bg-surface px-1',
        'font-mono text-[11px] font-medium leading-none text-fg-secondary',
        'shadow-[inset_0_-1px_0_var(--jf-border-strong)]',
        className,
      )}
      {...props}
    />
  );
}
