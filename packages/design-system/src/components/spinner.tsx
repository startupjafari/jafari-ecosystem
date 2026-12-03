import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

export interface SpinnerProps extends Omit<ComponentProps<'svg'>, 'children'> {
  /**
   * Accessible label. When set, the spinner is announced as a status;
   * when omitted it is decorative (inside a button that has aria-busy).
   */
  label?: string;
  size?: number;
}

/** Indeterminate progress indicator. Keeps turning (slower) under reduced motion. */
export function Spinner({ label, size = 16, className, ...props }: SpinnerProps) {
  const svg = (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0 animate-jf-spin motion-reduce:[animation-duration:1.6s]', className)}
      {...props}
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
      <path
        d="M14.25 8A6.25 6.25 0 0 0 8 1.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
  if (!label) return svg;
  return (
    <span role="status" className="inline-flex items-center">
      {svg}
      <span className="sr-only">{label}</span>
    </span>
  );
}
