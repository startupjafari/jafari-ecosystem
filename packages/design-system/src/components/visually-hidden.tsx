import { Slot } from '@radix-ui/react-slot';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

export interface VisuallyHiddenProps extends ComponentProps<'span'> {
  asChild?: boolean;
  /** Become visible when focused (skip links). */
  focusable?: boolean;
}

/** Content for screen readers only. */
export function VisuallyHidden({ asChild, focusable, className, ...props }: VisuallyHiddenProps) {
  const Comp = asChild ? Slot : 'span';
  return (
    <Comp
      className={cn(
        'sr-only',
        focusable && 'focus:not-sr-only focus-visible:not-sr-only',
        className,
      )}
      {...props}
    />
  );
}
