import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { useFieldControlProps } from './field';

export type ControlSize = 'sm' | 'md' | 'lg';

/** Shared look of text-like controls (Input, Textarea, Select). */
export function controlClasses(size: ControlSize = 'md', className?: string) {
  return cn(
    'w-full min-w-0 rounded-md border border-border-strong bg-bg-subtle text-fg light:bg-surface',
    'shadow-edge transition-jf placeholder:text-fg-tertiary',
    'hover:border-control-border',
    'focus-visible:outline-hidden focus:border-accent focus:ring-3 focus:ring-focus-ring',
    'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-border-strong',
    'read-only:bg-bg read-only:focus:ring-0',
    'aria-[invalid=true]:border-danger aria-[invalid=true]:focus:ring-danger/25',
    size === 'sm' && 'h-8 px-2.5 text-sm',
    size === 'md' && 'h-10 px-3 text-sm',
    size === 'lg' && 'h-12 px-4 text-base',
    className,
  );
}

export interface InputProps extends Omit<ComponentProps<'input'>, 'size'> {
  size?: ControlSize;
  /** Marks the input invalid (aria-invalid); a surrounding Field with `error` does this too. */
  invalid?: boolean;
}

export function Input({ size = 'md', invalid, className, type = 'text', ...props }: InputProps) {
  const merged = useFieldControlProps(props, invalid);
  return (
    <input
      type={type}
      className={controlClasses(
        size,
        cn(
          'file:mr-3 file:h-full file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-fg',
          className,
        ),
      )}
      {...merged}
    />
  );
}
