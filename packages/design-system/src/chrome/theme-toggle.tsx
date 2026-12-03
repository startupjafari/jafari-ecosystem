import { Monitor, Moon, Sun, type Icon } from '@jafari/icons';
import type { ThemePreference } from '@jafari/shared-utils';
import { useId } from 'react';
import { cn } from '../lib/cn';
import { useThemePreference } from './use-theme-preference';

const OPTIONS: readonly { value: ThemePreference; label: string; Icon: Icon }[] = [
  { value: 'system', label: 'System', Icon: Monitor },
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
];

export interface ThemeToggleProps {
  /** Show text labels next to the icons (used in the mobile menu). Default false. */
  showLabels?: boolean;
  /** Accessible group name. Default "Theme". */
  label?: string;
  className?: string;
}

/**
 * System / Light / Dark theme switch: a native radio group (arrow keys move
 * the selection, Tab enters/leaves it). The server renders it with nothing
 * selected; the stored preference is read right after hydration.
 */
export function ThemeToggle({ showLabels = false, label = 'Theme', className }: ThemeToggleProps) {
  const [preference, select] = useThemePreference();
  const name = useId();

  return (
    <fieldset
      className={cn(
        'inline-flex shrink-0 items-center gap-0.5 rounded-full border border-border bg-surface p-0.5',
        showLabels && 'flex w-full',
        className,
      )}
      data-preference={preference ?? undefined}
    >
      <legend className="sr-only">{label}</legend>
      {OPTIONS.map(({ value, label: optionLabel, Icon }) => (
        <label
          key={value}
          title={showLabels ? undefined : optionLabel}
          className={cn(
            'relative inline-flex cursor-pointer select-none items-center justify-center gap-2 rounded-full text-fg-tertiary',
            'transition-colors duration-150 ease-standard hover:text-fg',
            'has-[:checked]:bg-surface-hover has-[:checked]:text-fg has-[:checked]:shadow-sm',
            'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-accent',
            showLabels ? 'h-10 flex-1 px-3 text-sm font-medium' : 'size-10 lg:size-8',
          )}
        >
          <input
            type="radio"
            name={name}
            value={value}
            checked={preference === value}
            onChange={() => select(value)}
            className="sr-only"
          />
          <Icon aria-hidden className="size-4" strokeWidth={2} />
          <span className={showLabels ? undefined : 'sr-only'}>{optionLabel}</span>
        </label>
      ))}
    </fieldset>
  );
}
