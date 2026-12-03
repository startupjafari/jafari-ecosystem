import { Check, Copy, X } from 'lucide-react';
import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { copyToClipboard } from '../lib/clipboard';
import { cn } from '../lib/cn';

type CopyState = 'idle' | 'copied' | 'error';

export interface CopyButtonProps extends Omit<
  ComponentProps<'button'>,
  'value' | 'children' | 'onClick' | 'onCopy'
> {
  /** Text to copy, or a function that returns it at click time. */
  value: string | (() => string);
  /** Accessible (and, with showLabel, visible) label. */
  label?: string;
  copiedLabel?: string;
  errorLabel?: string;
  /** Show the label next to the icon. Icon-only otherwise (still named). */
  showLabel?: boolean;
  size?: 'sm' | 'md';
  /** How long the "copied" feedback stays, in ms. */
  feedbackDuration?: number;
  onCopied?: (value: string) => void;
  onCopyError?: (error: unknown) => void;
}

/**
 * Copies text and confirms it visually (icon → check) and to screen readers
 * (polite live region). Works without the async Clipboard API via a fallback.
 */
export function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  errorLabel = 'Copy failed',
  showLabel = false,
  size = 'sm',
  feedbackDuration = 2000,
  onCopied,
  onCopyError,
  className,
  type = 'button',
  ...props
}: CopyButtonProps) {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleClick() {
    const text = typeof value === 'function' ? value() : value;
    clearTimeout(timer.current);
    try {
      await copyToClipboard(text);
      setState('copied');
      onCopied?.(text);
    } catch (error) {
      setState('error');
      onCopyError?.(error);
    }
    timer.current = setTimeout(() => setState('idle'), feedbackDuration);
  }

  const current = state === 'copied' ? copiedLabel : state === 'error' ? errorLabel : label;
  const Icon = state === 'copied' ? Check : state === 'error' ? X : Copy;

  return (
    <>
      <button
        type={type}
        onClick={handleClick}
        aria-label={showLabel ? undefined : current}
        data-state={state}
        className={cn(
          'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm font-medium text-fg-secondary transition-jf',
          'hover:bg-surface-hover hover:text-fg',
          'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent',
          'disabled:pointer-events-none disabled:opacity-50',
          'data-[state=copied]:text-success-text data-[state=error]:text-danger-text',
          size === 'sm' ? 'h-7 text-xs [&_svg]:size-3.5' : 'h-8 text-sm [&_svg]:size-4',
          showLabel ? 'px-2' : size === 'sm' ? 'w-7' : 'w-8',
          className,
        )}
        {...props}
      >
        <Icon aria-hidden="true" />
        {showLabel ? <span>{current}</span> : null}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {state === 'copied' ? 'Copied to clipboard' : state === 'error' ? errorLabel : ''}
      </span>
    </>
  );
}
