import * as SwitchPrimitive from '@radix-ui/react-switch';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { useFieldControlProps } from './field';

export interface SwitchProps extends ComponentProps<typeof SwitchPrimitive.Root> {
  size?: 'sm' | 'md';
}

/**
 * On/off toggle (Radix Switch: role="switch", Space/Enter toggle).
 * Name it with a Field label, aria-label or aria-labelledby.
 */
export function Switch({ size = 'md', className, ...props }: SwitchProps) {
  const merged = useFieldControlProps(props);
  return (
    <SwitchPrimitive.Root
      className={cn(
        'peer relative inline-flex shrink-0 cursor-pointer items-center rounded-full border transition-jf',
        'border-control-border bg-bg-subtle light:bg-surface-hover',
        'hover:border-fg-secondary',
        'data-[state=checked]:border-accent data-[state=checked]:bg-accent',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        'disabled:cursor-not-allowed disabled:opacity-50',
        size === 'md' ? 'h-5 w-9' : 'h-4 w-7',
        className,
      )}
      {...merged}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none block rounded-full bg-fg-secondary shadow-sm transition-jf',
          'data-[state=checked]:bg-accent-fg',
          size === 'md'
            ? 'size-3.5 translate-x-[2px] data-[state=checked]:translate-x-[18px]'
            : 'size-2.5 translate-x-[2px] data-[state=checked]:translate-x-[14px]',
        )}
      />
    </SwitchPrimitive.Root>
  );
}
