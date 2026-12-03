import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface StatProps extends ComponentProps<'div'> {
  value: ReactNode;
  label: ReactNode;
  /** Unit after the value ("ms", "×", "MB"). */
  unit?: ReactNode;
  /** Measurement conditions, e.g. "Ryzen 7 5800H, 8 threads, 02.12.2026". */
  caveat?: ReactNode;
  /** Where the number comes from, e.g. a doc or benchmark file. */
  source?: ReactNode;
  size?: 'md' | 'lg';
}

/**
 * A figure with its label and, when it is a measurement, its caveat and source.
 * Honesty rule: numbers are shown with their conditions, never alone.
 * Screen readers hear "label: value"; the value is shown first visually.
 */
export function Stat({
  value,
  label,
  unit,
  caveat,
  source,
  size = 'md',
  className,
  ...props
}: StatProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)} {...props}>
      <dl className="flex flex-col-reverse gap-1">
        <dt className="text-small text-fg-secondary">{label}</dt>
        <dd
          className={cn(
            'flex items-baseline gap-1 font-semibold tracking-[-0.03em] text-fg tnum',
            size === 'lg' ? 'text-h1' : 'text-h2',
          )}
        >
          {value}
          {unit ? (
            <span className="text-lead font-medium tracking-normal text-fg-secondary">{unit}</span>
          ) : null}
        </dd>
      </dl>
      {caveat || source ? (
        <p className="text-caption text-fg-tertiary">
          {caveat}
          {caveat && source ? ' · ' : null}
          {source ? <>Source: {source}</> : null}
        </p>
      ) : null}
    </div>
  );
}
