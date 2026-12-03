import { ChevronDown } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { useFieldControlProps } from './field';
import { controlClasses, type ControlSize } from './input';

export interface SelectProps extends Omit<ComponentProps<'select'>, 'size'> {
  size?: ControlSize;
  invalid?: boolean;
  /** Class for the wrapper (width, margins). */
  containerClassName?: string;
}

/**
 * Native <select>, styled. Native keeps full keyboard, screen-reader and mobile
 * picker support; use DropdownMenu for actions, not for form values.
 */
export function Select({
  size = 'md',
  invalid,
  className,
  containerClassName,
  children,
  ...props
}: SelectProps) {
  const merged = useFieldControlProps(props, invalid);
  return (
    <span className={cn('relative flex w-full', containerClassName)}>
      <select
        className={controlClasses(size, cn('cursor-pointer appearance-none pr-9', className))}
        {...merged}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-fg-tertiary"
      />
    </span>
  );
}
