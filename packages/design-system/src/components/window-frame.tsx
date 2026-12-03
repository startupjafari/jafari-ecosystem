import type { AccentId } from '@jafari/design-tokens';
import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { DemoLabel } from './callout';

export interface WindowFrameProps extends Omit<ComponentProps<'figure'>, 'title'> {
  /** Window title (app name, file, host…). Also names the figure for screen readers. */
  title: ReactNode;
  /** Right side of the title bar: tabs, buttons, a status badge. */
  toolbar?: ReactNode;
  /**
   * Demo label in the title bar. `true` shows the standard
   * "Interface preview · sample data"; a node replaces the text; omit for none.
   */
  label?: ReactNode | true;
  /** Force a theme inside the frame; `inherit` follows the page (default). */
  theme?: 'inherit' | 'dark' | 'light';
  /** Force an accent inside the frame (otherwise inherited). */
  accent?: AccentId;
  /** Window controls on the left of the title bar. */
  controls?: 'dots' | 'none';
  /** Footer bar (status line) in mono. */
  statusBar?: ReactNode;
  /** Visible caption under the frame. */
  caption?: ReactNode;
  bodyClassName?: string;
}

/**
 * App-window frame for interface previews (Storage console, Nano CLI, Terminal).
 * Purely presentational: it does nothing that pretends to be the real product.
 */
export function WindowFrame({
  title,
  toolbar,
  label,
  theme = 'inherit',
  accent,
  controls = 'dots',
  statusBar,
  caption,
  className,
  bodyClassName,
  children,
  ...props
}: WindowFrameProps) {
  const titleId = `${useId()}-title`;
  return (
    <figure
      className={cn('m-0 flex flex-col gap-3', className)}
      aria-labelledby={titleId}
      {...props}
    >
      <div
        data-theme={theme === 'inherit' ? undefined : theme}
        data-accent={accent}
        className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border-strong bg-bg text-fg shadow-lg"
      >
        <div className="flex h-10 shrink-0 items-center gap-3 border-b border-border bg-bg-subtle px-3">
          {controls === 'dots' ? (
            <span aria-hidden="true" className="flex shrink-0 gap-1.5">
              <span className="size-2.5 rounded-full bg-border-strong" />
              <span className="size-2.5 rounded-full bg-border-strong" />
              <span className="size-2.5 rounded-full bg-border-strong" />
            </span>
          ) : null}
          <span
            id={titleId}
            className="min-w-0 flex-1 truncate font-mono text-xs text-fg-secondary"
          >
            {title}
          </span>
          {label ? (
            <DemoLabel className="hidden sm:inline-flex">
              {label === true ? undefined : label}
            </DemoLabel>
          ) : null}
          {toolbar ? <div className="flex shrink-0 items-center gap-1">{toolbar}</div> : null}
        </div>
        {label ? (
          <div className="border-b border-border bg-bg-subtle px-3 pb-2 sm:hidden">
            <DemoLabel>{label === true ? undefined : label}</DemoLabel>
          </div>
        ) : null}
        <div className={cn('relative min-h-0 flex-1', bodyClassName)}>{children}</div>
        {statusBar ? (
          <div className="flex h-7 shrink-0 items-center gap-4 border-t border-border bg-bg-subtle px-3 font-mono text-[11px] text-fg-tertiary">
            {statusBar}
          </div>
        ) : null}
      </div>
      {caption ? (
        <figcaption className="text-caption text-fg-tertiary">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
