import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/** Code in running text: identifiers, file names, short commands. */
export function InlineCode({ className, ...props }: ComponentProps<'code'>) {
  return (
    <code
      className={cn(
        'rounded-xs border border-border bg-bg-subtle px-[0.35em] py-[0.1em] font-mono text-[0.85em] text-fg',
        'break-words [overflow-wrap:anywhere]',
        className,
      )}
      {...props}
    />
  );
}
