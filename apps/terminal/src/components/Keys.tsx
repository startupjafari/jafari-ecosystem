import { cn, Kbd } from '@jafari/design-system';
import { KEY_NAMES } from '../content/facts';

/**
 * A key combination as keycaps: <Keys keys={['Ctrl', 'Shift', 'P']} />.
 * Screen readers hear the spoken form ("Shift+Command+P"), not the symbols.
 */
export function Keys({ keys, className }: { keys: readonly string[]; className?: string }) {
  const spoken = keys.map((key) => KEY_NAMES[key] ?? key).join('+');
  return (
    <kbd className={cn('inline-flex items-center gap-1 font-mono', className)}>
      <span aria-hidden="true" className="inline-flex items-center gap-1">
        {keys.map((key, index) => (
          <Kbd key={`${key}-${index}`} className="min-w-6 px-1.5">
            {key}
          </Kbd>
        ))}
      </span>
      <span className="sr-only">{spoken}</span>
    </kbd>
  );
}
