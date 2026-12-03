import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface DividerProps extends ComponentProps<'div'> {
  orientation?: 'horizontal' | 'vertical';
  /** Text in the middle of a horizontal divider ("or", a date…). */
  label?: ReactNode;
  /** `fade` fades out at both ends. */
  variant?: 'solid' | 'fade';
  /**
   * Decorative dividers are hidden from assistive tech (default). Set false when
   * the divider separates content semantically (role="separator").
   */
  decorative?: boolean;
}

export function Divider({
  orientation = 'horizontal',
  label,
  variant = 'solid',
  decorative = true,
  className,
  ...props
}: DividerProps) {
  const a11y = decorative
    ? { role: 'none' as const }
    : { role: 'separator' as const, 'aria-orientation': orientation };
  const line = variant === 'fade' ? 'gradient-hairline' : 'bg-border';

  if (orientation === 'vertical') {
    return <div className={cn('w-px self-stretch', line, className)} {...a11y} {...props} />;
  }
  if (label) {
    return (
      <div className={cn('flex items-center gap-3', className)} {...a11y} {...props}>
        <span className={cn('h-px flex-1', line)} />
        <span className="eyebrow text-fg-tertiary">{label}</span>
        <span className={cn('h-px flex-1', line)} />
      </div>
    );
  }
  return <div className={cn('h-px w-full', line, className)} {...a11y} {...props} />;
}
