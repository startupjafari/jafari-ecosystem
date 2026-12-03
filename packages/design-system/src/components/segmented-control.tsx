import { useId, useState, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /** Required when `label` is not text (icon-only segments). */
  'aria-label'?: string;
}

export interface SegmentedControlProps<T extends string = string> {
  options: readonly SegmentedOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** Name of the group for assistive tech. */
  'aria-label'?: string;
  'aria-labelledby'?: string;
  /** Form field name (generated when omitted). */
  name?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

/**
 * A small set of mutually exclusive options (theme, view mode, period).
 * Built on native radio inputs: Tab enters the group, arrow keys change the
 * selection, and forms receive the value. For switching panels use Tabs.
 */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  size = 'md',
  disabled = false,
  fullWidth = false,
  className,
  ...aria
}: SegmentedControlProps<T>) {
  const autoName = useId();
  const [inner, setInner] = useState<T | undefined>(defaultValue ?? options[0]?.value);
  const current = value ?? inner;

  return (
    <div
      role="radiogroup"
      aria-label={aria['aria-label']}
      aria-labelledby={aria['aria-labelledby']}
      aria-disabled={disabled || undefined}
      className={cn(
        'inline-flex items-center gap-0.5 rounded-md border border-border bg-bg-subtle p-0.5',
        fullWidth && 'flex w-full',
        className,
      )}
    >
      {options.map((option) => {
        const isDisabled = disabled || option.disabled;
        return (
          <label
            key={option.value}
            className={cn(
              'relative inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-transparent font-medium text-fg-secondary transition-jf',
              'hover:text-fg',
              'has-[:checked]:border-border has-[:checked]:bg-surface has-[:checked]:text-fg has-[:checked]:shadow-sm',
              'light:has-[:checked]:border-border-strong',
              'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-accent',
              'has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50',
              '[&_svg]:size-3.5 [&_svg]:shrink-0',
              size === 'sm' ? 'h-6 px-2 text-xs' : 'h-7 px-2.5 text-sm',
              fullWidth && 'flex-1',
            )}
          >
            <input
              type="radio"
              className="sr-only"
              name={name ?? autoName}
              value={option.value}
              checked={current === option.value}
              disabled={isDisabled}
              aria-label={option['aria-label']}
              onChange={() => {
                setInner(option.value);
                onValueChange?.(option.value);
              }}
            />
            {option.icon}
            {option.label}
          </label>
        );
      })}
    </div>
  );
}
