import { CircleCheck, Eye, Info, OctagonAlert, TriangleAlert, type LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';

export type CalloutVariant = 'note' | 'info' | 'success' | 'warning' | 'danger' | 'demo';

export interface CalloutProps extends Omit<ComponentProps<'div'>, 'title'> {
  /**
   * `demo` labels interface previews and sample data on product sites
   * ("Interface preview · sample data"); it uses the current accent.
   */
  variant?: CalloutVariant;
  title?: ReactNode;
  /** Custom icon, or false for none. */
  icon?: ReactNode | false;
  /** Single-line pill (for labels on previews, next to headings). */
  compact?: boolean;
}

const styles: Record<CalloutVariant, { box: string; icon: string; Icon: LucideIcon }> = {
  note: { box: 'border-border bg-bg-subtle', icon: 'text-fg-secondary', Icon: Info },
  info: { box: 'border-info/30 bg-info-soft', icon: 'text-info-text', Icon: Info },
  success: {
    box: 'border-success/30 bg-success-soft',
    icon: 'text-success-text',
    Icon: CircleCheck,
  },
  warning: {
    box: 'border-warning/30 bg-warning-soft',
    icon: 'text-warning-text',
    Icon: TriangleAlert,
  },
  danger: { box: 'border-danger/30 bg-danger-soft', icon: 'text-danger-text', Icon: OctagonAlert },
  demo: {
    box: 'border-dashed border-accent/50 bg-accent-soft',
    icon: 'text-accent-soft-text',
    Icon: Eye,
  },
};

/** Inline notice: info, warnings, and the `demo` label for interface previews. */
export function Callout({
  variant = 'note',
  title,
  icon,
  compact = false,
  className,
  children,
  ...props
}: CalloutProps) {
  const s = styles[variant];
  const iconNode = icon === false ? null : (icon ?? <s.Icon aria-hidden="true" />);

  if (compact) {
    return (
      <div
        role="note"
        data-variant={variant}
        className={cn(
          'inline-flex h-6 max-w-full items-center gap-1.5 rounded-sm border px-2 text-xs font-medium',
          '[&_svg]:size-3.5 [&_svg]:shrink-0',
          s.box,
          variant === 'note' ? 'text-fg-secondary' : s.icon,
          className,
        )}
        {...props}
      >
        {iconNode}
        <span className="truncate">
          {title}
          {title && children ? ' · ' : null}
          {children}
        </span>
      </div>
    );
  }

  return (
    <div
      role="note"
      data-variant={variant}
      className={cn('flex gap-3 rounded-md border px-4 py-3 text-small', s.box, className)}
      {...props}
    >
      {iconNode ? (
        <span className={cn('mt-0.5 flex shrink-0 [&_svg]:size-4', s.icon)}>{iconNode}</span>
      ) : null}
      <div className="min-w-0 flex-1 space-y-1">
        {title ? <p className="font-medium text-fg">{title}</p> : null}
        {children ? (
          <div className="text-fg-secondary [&_a]:text-accent-text [&_a]:underline">{children}</div>
        ) : null}
      </div>
    </div>
  );
}

/** Alias: some pages call it a notice. */
export const Notice = Callout;

export interface DemoLabelProps extends Omit<CalloutProps, 'variant' | 'compact'> {
  children?: ReactNode;
}

/**
 * The standard label for interface previews of products that cannot run in the
 * browser. Honesty rule: every such preview carries one.
 */
export function DemoLabel({
  children = 'Interface preview · sample data',
  ...props
}: DemoLabelProps) {
  return (
    <Callout variant="demo" compact {...props}>
      {children}
    </Callout>
  );
}
