import { Slot } from '@radix-ui/react-slot';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { Spinner } from './spinner';

export type IconButtonVariant = 'ghost' | 'secondary' | 'primary';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends Omit<ComponentProps<'button'>, 'aria-label'> {
  /** Required: an icon-only button has no visible text, so it must be named. */
  'aria-label': string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  asChild?: boolean;
  loading?: boolean;
}

const variants: Record<IconButtonVariant, string> = {
  ghost: 'text-fg-secondary hover:bg-surface-hover hover:text-fg',
  secondary:
    'border border-border-strong bg-surface text-fg-secondary shadow-edge hover:border-control-border hover:bg-surface-hover hover:text-fg light:shadow-sm',
  primary: 'bg-accent text-accent-fg hover:bg-accent-hover',
};

const sizes: Record<IconButtonSize, string> = {
  sm: 'size-7 rounded-sm [&_svg]:size-3.5',
  md: 'size-9 rounded-md [&_svg]:size-4',
  lg: 'size-11 rounded-md [&_svg]:size-5',
};

export function iconButtonClasses(
  variant: IconButtonVariant = 'ghost',
  size: IconButtonSize = 'md',
  className?: string,
): string {
  return cn(
    'inline-flex shrink-0 items-center justify-center transition-jf select-none',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
    '[&_svg]:shrink-0',
    sizes[size],
    variants[variant],
    className,
  );
}

/** Square, icon-only button. Pair it with a Tooltip when the icon is not self-evident. */
export function IconButton({
  variant = 'ghost',
  size = 'md',
  asChild = false,
  loading = false,
  className,
  type,
  disabled,
  children,
  ...props
}: IconButtonProps) {
  const Comp = asChild ? Slot : 'button';
  const stateProps = asChild
    ? { 'aria-disabled': disabled || loading || undefined }
    : { type: type ?? 'button', disabled: disabled || loading };
  return (
    <Comp
      className={iconButtonClasses(variant, size, className)}
      aria-busy={loading || undefined}
      {...stateProps}
      {...props}
    >
      {loading && !asChild ? <Spinner /> : children}
    </Comp>
  );
}
