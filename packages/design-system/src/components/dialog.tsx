import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { IconButton } from './icon-button';

/** Root: controls open state (`open`/`onOpenChange` or uncontrolled). */
export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export type DialogSize = 'sm' | 'md' | 'lg';

export interface DialogContentProps extends Omit<
  ComponentProps<typeof DialogPrimitive.Content>,
  'title'
> {
  /** Required: the dialog's accessible name (rendered as its heading). */
  title: ReactNode;
  /** Required: the dialog's accessible description. Use `hideDescription` to keep it for screen readers only. */
  description: ReactNode;
  hideDescription?: boolean;
  size?: DialogSize;
  /** Action row at the bottom (buttons). Primary action last. */
  footer?: ReactNode;
  hideClose?: boolean;
  closeLabel?: string;
}

const sizes: Record<DialogSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

/**
 * Modal dialog (Radix): focus is trapped inside and returns to the trigger on
 * close, Escape and outside click close it, the page behind is inert and the
 * title/description are wired to aria-labelledby/aria-describedby.
 */
export function DialogContent({
  title,
  description,
  hideDescription = false,
  size = 'md',
  footer,
  hideClose = false,
  closeLabel = 'Close',
  className,
  children,
  ...props
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className={cn(
          'fixed inset-0 z-(--jf-z-dialog) bg-overlay',
          'data-[state=open]:animate-jf-fade-in data-[state=closed]:animate-jf-fade-out motion-reduce:animate-none',
        )}
      />
      <DialogPrimitive.Content
        className={cn(
          'fixed left-1/2 top-1/2 z-(--jf-z-dialog) flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col',
          'overflow-hidden rounded-lg border border-border bg-surface-elevated text-fg shadow-[var(--jf-edge-highlight),var(--jf-shadow-lg)]',
          'focus-visible:outline-hidden',
          'data-[state=open]:animate-jf-dialog-in data-[state=closed]:animate-jf-dialog-out motion-reduce:animate-none',
          sizes[size],
          className,
        )}
        {...props}
      >
        <div className={cn('flex flex-col gap-1.5 px-6 pt-6', !hideClose && 'pr-14')}>
          <DialogPrimitive.Title className="text-h4 text-fg">{title}</DialogPrimitive.Title>
          <DialogPrimitive.Description
            className={cn('text-small text-fg-secondary', hideDescription && 'sr-only')}
          >
            {description}
          </DialogPrimitive.Description>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 text-small text-fg-secondary">
          {children}
        </div>
        {footer ? (
          <div className="flex flex-col-reverse gap-2 border-t border-border bg-bg-subtle/60 px-6 py-4 sm:flex-row sm:justify-end">
            {footer}
          </div>
        ) : null}
        {hideClose ? null : (
          <DialogPrimitive.Close asChild>
            <IconButton aria-label={closeLabel} size="sm" className="absolute right-3 top-3">
              <X />
            </IconButton>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
