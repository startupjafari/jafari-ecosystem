import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { useFieldControlProps } from './field';
import { controlClasses } from './input';

export interface TextareaProps extends ComponentProps<'textarea'> {
  invalid?: boolean;
  /** Allow vertical resizing (default true). */
  resizable?: boolean;
}

export function Textarea({
  invalid,
  resizable = true,
  className,
  rows = 4,
  ...props
}: TextareaProps) {
  const merged = useFieldControlProps(props, invalid);
  return (
    <textarea
      rows={rows}
      className={controlClasses(
        'md',
        cn(
          'h-auto min-h-20 py-2 leading-relaxed',
          resizable ? 'resize-y' : 'resize-none',
          className,
        ),
      )}
      {...merged}
    />
  );
}
