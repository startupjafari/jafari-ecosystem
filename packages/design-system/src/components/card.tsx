import { Slot } from '@radix-ui/react-slot';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

export type CardVariant = 'default' | 'subtle' | 'elevated' | 'outline';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends ComponentProps<'div'> {
  variant?: CardVariant;
  padding?: CardPadding;
  /**
   * Hover/focus affordance for cards that are links. Use with `asChild` and an
   * <a> child so the whole card is one link, or with a stretched link inside.
   */
  interactive?: boolean;
  asChild?: boolean;
}

const variants: Record<CardVariant, string> = {
  default: 'border border-border bg-surface shadow-edge light:shadow-sm',
  subtle: 'border border-border bg-bg-subtle',
  elevated: 'border border-border bg-surface-elevated shadow-md',
  outline: 'border border-border bg-transparent',
};

const paddings: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function cardClasses({
  variant = 'default',
  padding = 'md',
  interactive = false,
  className,
}: Pick<CardProps, 'variant' | 'padding' | 'interactive' | 'className'> = {}) {
  return cn(
    'relative flex flex-col gap-4 rounded-lg text-fg',
    variants[variant],
    paddings[padding],
    interactive &&
      'transition-jf hover:border-border-strong hover:bg-surface-hover/40 light:hover:shadow-md ' +
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ' +
        'has-[a[data-card-link]:focus-visible]:outline-2 has-[a[data-card-link]:focus-visible]:outline-offset-2 has-[a[data-card-link]:focus-visible]:outline-accent',
    className,
  );
}

export function Card({ variant, padding, interactive, asChild, className, ...props }: CardProps) {
  const Comp = asChild ? Slot : 'div';
  return <Comp className={cardClasses({ variant, padding, interactive, className })} {...props} />;
}

export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-col gap-1.5', className)} {...props} />;
}

export interface CardTitleProps extends ComponentProps<'h3'> {
  as?: 'h2' | 'h3' | 'h4' | 'p';
}

export function CardTitle({ as: Heading = 'h3', className, ...props }: CardTitleProps) {
  return (
    <Heading
      className={cn('text-base font-semibold tracking-[-0.01em] text-fg', className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('text-small text-fg-secondary', className)} {...props} />;
}

export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('text-small text-fg-secondary', className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div className={cn('mt-auto flex flex-wrap items-center gap-3 pt-1', className)} {...props} />
  );
}
