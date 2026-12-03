import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

export interface SkeletonProps extends ComponentProps<'div'> {
  shape?: 'block' | 'text' | 'circle';
}

const shapes = {
  block: 'rounded-md',
  text: 'h-[0.75em] rounded-xs',
  circle: 'rounded-full',
} as const;

/**
 * Loading placeholder. Decorative (aria-hidden): mark the loading region with
 * aria-busy="true" and give it a VisuallyHidden "Loading…" text.
 * The shimmer stops under prefers-reduced-motion.
 */
export function Skeleton({ shape = 'block', className, ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'bg-surface-hover bg-[length:200%_100%] bg-no-repeat',
        'bg-[linear-gradient(90deg,transparent_30%,color-mix(in_srgb,var(--jf-text)_6%,transparent)_50%,transparent_70%)]',
        'motion-safe:animate-jf-shimmer',
        shapes[shape],
        className,
      )}
      {...props}
    />
  );
}
