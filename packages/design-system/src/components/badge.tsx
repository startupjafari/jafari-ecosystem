import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

export type BadgeVariant =
  'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends ComponentProps<'span'> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** Leading status dot in the badge colour. */
  dot?: boolean;
  /** Set the label in Geist Mono (versions, codes). */
  mono?: boolean;
}

const variants: Record<BadgeVariant, string> = {
  neutral: 'border-border bg-bg-subtle text-fg-secondary',
  accent: 'border-accent/25 bg-accent-soft text-accent-soft-text',
  success: 'border-success/25 bg-success-soft text-success-text',
  warning: 'border-warning/25 bg-warning-soft text-warning-text',
  danger: 'border-danger/25 bg-danger-soft text-danger-text',
  info: 'border-info/25 bg-info-soft text-info-text',
  outline: 'border-border-strong bg-transparent text-fg-secondary',
};

const sizes: Record<BadgeSize, string> = {
  sm: 'h-5 gap-1 px-1.5 text-[11px]',
  md: 'h-6 gap-1.5 px-2 text-xs',
};

export function badgeClasses(
  variant: BadgeVariant = 'neutral',
  size: BadgeSize = 'md',
  className?: string,
) {
  return cn(
    'inline-flex shrink-0 items-center whitespace-nowrap rounded-sm border font-medium leading-none tnum',
    '[&_svg]:size-3 [&_svg]:shrink-0',
    sizes[size],
    variants[variant],
    className,
  );
}

/** Small label for status, category or version. Not interactive. */
export function Badge({
  variant = 'neutral',
  size = 'md',
  dot,
  mono,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span className={badgeClasses(variant, size, cn(mono && 'font-mono', className))} {...props}>
      {dot ? (
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      ) : null}
      {children}
    </span>
  );
}
