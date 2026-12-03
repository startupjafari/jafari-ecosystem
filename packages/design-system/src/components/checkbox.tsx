import { Check, Minus } from 'lucide-react';
import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { cn } from '../lib/cn';
import { useFieldControlProps } from './field';

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type' | 'size'> {
  /** Visible label (the whole row is clickable). Omit inside a Field. */
  label?: ReactNode;
  /** Secondary text under the label. */
  description?: ReactNode;
  indeterminate?: boolean;
  invalid?: boolean;
}

/** Native checkbox, styled; keeps native form, keyboard and screen-reader behaviour. */
export function Checkbox({
  label,
  description,
  indeterminate = false,
  invalid,
  className,
  ref,
  ...props
}: CheckboxProps) {
  const inner = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inner.current as HTMLInputElement, []);
  useEffect(() => {
    if (inner.current) inner.current.indeterminate = indeterminate;
  }, [indeterminate]);
  const autoId = useId();
  const merged = useFieldControlProps(props, invalid);
  const id = merged.id ?? autoId;
  const descriptionId = description ? `${id}-description` : undefined;

  const box = (
    <span className="relative inline-flex size-4 shrink-0">
      <input
        ref={inner}
        type="checkbox"
        className={cn(
          'peer size-4 cursor-pointer appearance-none rounded-xs border border-control-border bg-bg-subtle transition-jf light:bg-surface',
          'hover:border-fg-secondary',
          'checked:border-accent checked:bg-accent indeterminate:border-accent indeterminate:bg-accent',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          'disabled:cursor-not-allowed disabled:opacity-50',
          'aria-[invalid=true]:border-danger',
          className,
        )}
        {...merged}
        id={id}
        aria-describedby={
          [merged['aria-describedby'], descriptionId].filter(Boolean).join(' ') || undefined
        }
      />
      <Check
        aria-hidden="true"
        strokeWidth={3}
        className="pointer-events-none absolute inset-0 m-auto size-3 text-accent-fg opacity-0 peer-checked:opacity-100 peer-indeterminate:opacity-0"
      />
      <Minus
        aria-hidden="true"
        strokeWidth={3}
        className="pointer-events-none absolute inset-0 m-auto size-3 text-accent-fg opacity-0 peer-indeterminate:opacity-100"
      />
    </span>
  );

  if (!label) return box;
  return (
    <div className={cn('inline-flex items-start gap-2.5 text-sm', merged.disabled && 'opacity-60')}>
      <span className="mt-0.5 inline-flex">{box}</span>
      <span className="flex flex-col gap-0.5">
        <label
          htmlFor={id}
          className={cn(
            'font-medium text-fg',
            merged.disabled ? 'cursor-not-allowed' : 'cursor-pointer',
          )}
        >
          {label}
        </label>
        {description ? (
          <span id={descriptionId} className="text-caption text-fg-tertiary">
            {description}
          </span>
        ) : null}
      </span>
    </div>
  );
}
