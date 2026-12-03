import { cn, DemoLabel } from '@jafari/design-system';
import type { ReactNode } from 'react';

export interface PreviewPanelProps {
  /** Short mono title in the panel's bar (a dialog name, a host…). */
  title?: ReactNode;
  /** Label text; the standard is "Interface preview". */
  label?: ReactNode;
  /** Visible caption under the panel. */
  caption?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

/**
 * A small framed piece of the app UI (a dialog, a pane, a popover) shown next
 * to the text that explains it. Honesty rule: always labelled as a preview;
 * nothing inside is interactive or pretends to connect.
 */
export function PreviewPanel({
  title,
  label = 'Interface preview',
  caption,
  className,
  bodyClassName,
  children,
}: PreviewPanelProps) {
  return (
    <figure className={cn('m-0 flex min-w-0 flex-col gap-3', className)}>
      <div className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border-strong bg-bg shadow-md">
        <div className="flex h-9 shrink-0 items-center gap-3 border-b border-border bg-bg-subtle px-3">
          <span aria-hidden="true" className="flex shrink-0 gap-1.5">
            <span className="size-2 rounded-full bg-border-strong" />
            <span className="size-2 rounded-full bg-border-strong" />
            <span className="size-2 rounded-full bg-border-strong" />
          </span>
          <span className="min-w-0 flex-1 truncate font-mono text-xs text-fg-secondary">
            {title}
          </span>
          <DemoLabel className="shrink-0">{label}</DemoLabel>
        </div>
        <div className={cn('relative min-w-0', bodyClassName)}>{children}</div>
      </div>
      {caption ? (
        <figcaption className="text-caption text-fg-tertiary">{caption}</figcaption>
      ) : null}
    </figure>
  );
}

/** A button-shaped label inside a preview: looks like the app's button, does nothing. */
export function FakeButton({
  children,
  variant = 'secondary',
  className,
}: {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-sm px-2.5 text-xs font-medium whitespace-nowrap select-none [&_svg]:size-3.5',
        variant === 'primary' && 'bg-accent text-accent-fg',
        variant === 'secondary' && 'border border-border-strong bg-surface text-fg',
        variant === 'danger' && 'border border-danger/40 bg-danger-soft text-danger-text',
        variant === 'ghost' && 'text-fg-secondary',
        className,
      )}
    >
      {children}
    </span>
  );
}
