import { cn, useFieldControlProps } from '@jafari/design-system';

export interface ToggleSwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id?: string;
  'aria-describedby'?: string;
  className?: string;
}

/**
 * On/off switch (`role="switch"`, Space/Enter toggle), styled like the
 * design-system Switch (size sm). Site-local to keep Radix Switch out of the
 * bundle; it reads the surrounding Field for its id, so the Field label names it.
 */
export function ToggleSwitch({ checked, onCheckedChange, className, ...props }: ToggleSwitchProps) {
  const merged = useFieldControlProps(props);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-state={checked ? 'checked' : 'unchecked'}
      onClick={() => onCheckedChange(!checked)}
      id={merged.id}
      aria-describedby={merged['aria-describedby']}
      className={cn(
        'group/switch relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full border transition-jf',
        'border-control-border bg-bg-subtle light:bg-surface-hover hover:border-fg-secondary',
        'data-[state=checked]:border-accent data-[state=checked]:bg-accent',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none block size-2.5 translate-x-[2px] rounded-full bg-fg-secondary shadow-sm transition-jf',
          'group-data-[state=checked]/switch:translate-x-[14px] group-data-[state=checked]/switch:bg-accent-fg',
        )}
      />
    </button>
  );
}
