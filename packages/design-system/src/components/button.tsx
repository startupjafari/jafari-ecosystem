import { Slot, Slottable } from '@radix-ui/react-slot';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { Spinner } from './spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Render the child element (e.g. <a>) with button styles. */
  asChild?: boolean;
  /**
   * Shows a spinner, sets aria-busy and blocks interaction. With `asChild` the
   * child gets aria-disabled instead of the (anchor-invalid) disabled attribute.
   */
  loading?: boolean;
}

const base =
  'relative inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium select-none ' +
  'transition-jf ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 ' +
  '[&_svg]:size-4 [&_svg]:shrink-0';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-accent-fg hover:bg-accent-hover active:translate-y-px ' +
    'shadow-[inset_0_1px_0_rgb(255_255_255/0.14),var(--jf-shadow-sm)]',
  secondary:
    'border border-border-strong bg-surface text-fg shadow-edge hover:border-control-border hover:bg-surface-hover ' +
    'active:translate-y-px light:shadow-sm',
  ghost: 'text-fg-secondary hover:bg-surface-hover hover:text-fg active:bg-surface-hover',
  link: 'h-auto px-0 text-accent-text underline-offset-4 hover:underline',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 rounded-sm px-3 text-sm',
  md: 'h-10 rounded-md px-4 text-sm',
  lg: 'h-12 rounded-md px-5 text-base',
};

/** Button classes for non-button elements (links styled as buttons). */
export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
): string {
  // Variants come after sizes so `link` keeps its inline metrics whatever the size.
  return cn(base, sizes[size], variants[variant], className);
}

export function Button({
  variant = 'primary',
  size = 'md',
  asChild = false,
  loading = false,
  className,
  type,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  const stateProps = asChild
    ? { 'aria-disabled': disabled || loading || undefined }
    : { type: type ?? 'button', disabled: disabled || loading };
  return (
    <Comp
      className={buttonClasses(variant, size, className)}
      aria-busy={loading || undefined}
      data-loading={loading || undefined}
      {...stateProps}
      {...props}
    >
      {loading ? <Spinner /> : null}
      <Slottable>{children}</Slottable>
    </Comp>
  );
}
