import { cn, IconButton } from '@jafari/design-system';
import { ArrowLeft } from '@jafari/icons';
import type { ComponentType, ReactNode } from 'react';

/**
 * Small building blocks of the console preview, modelled on the console's
 * shared/ui (page-header, section-panel, metric-tile, data-display) and drawn
 * with JAFARI tokens.
 */

export type IconComponent = ComponentType<{ className?: string }>;

/**
 * The page header strip: [back] accent bar, title and subtitle, then tabs and
 * actions on the right. The title is the screen's heading (h3 inside the
 * page's h2 section) and takes focus after in-preview navigation.
 */
export function ScreenHeader({
  title,
  subtitle,
  onBack,
  backLabel,
  aside,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  onBack?: () => void;
  backLabel?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 border-b border-border bg-bg-subtle px-4 py-2.5 md:px-5">
      {onBack && backLabel ? (
        <IconButton aria-label={backLabel} size="sm" onClick={onBack} className="-ml-1.5">
          <ArrowLeft />
        </IconButton>
      ) : null}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span aria-hidden="true" className="h-8 w-1 shrink-0 rounded-full bg-accent" />
        <div className="min-w-0">
          <h3
            data-console-title=""
            tabIndex={-1}
            className="truncate text-[15px] font-semibold leading-tight tracking-[-0.01em] text-fg outline-none"
          >
            {title}
          </h3>
          {subtitle ? (
            <p className="mt-0.5 text-xs leading-snug text-fg-secondary">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {aside ? <div className="flex max-w-full items-center gap-2">{aside}</div> : null}
    </div>
  );
}

/** A titled panel (the console's SectionPanel). */
export function Panel({
  title,
  subtitle,
  actions,
  className,
  bodyClassName,
  children,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-edge light:shadow-sm',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-fg">{title}</h4>
          {subtitle ? <p className="mt-0.5 text-xs text-fg-secondary">{subtitle}</p> : null}
        </div>
        {actions}
      </div>
      <div className={cn('min-w-0', bodyClassName ?? 'p-4')}>{children}</div>
    </div>
  );
}

/** A thin horizontal bar; decorative, the value is always written next to it. */
export function Meter({ value, className }: { value: number; className?: string }) {
  const width = `${Math.max(0, Math.min(1, value)) * 100}%`;
  return (
    <span
      aria-hidden="true"
      className={cn('block h-1.5 w-full overflow-hidden rounded-full bg-border', className)}
    >
      <span className="block h-full rounded-full bg-accent" style={{ width }} />
    </span>
  );
}

/** A figure tile (the console's MetricTile). */
export function MetricTile({
  icon: Icon,
  label,
  value,
  hint,
  progress,
}: {
  icon: IconComponent;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  progress?: number;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-surface p-3.5 shadow-edge light:shadow-sm">
      <p className="flex items-center gap-2 text-xs font-medium text-fg-secondary">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-sm border border-border bg-bg-subtle text-accent-text">
          <Icon className="size-3.5" />
        </span>
        <span className="truncate">{label}</span>
      </p>
      <p className="text-xl font-semibold leading-none tracking-[-0.02em] text-fg tnum">{value}</p>
      {progress !== undefined ? <Meter value={progress} /> : null}
      {hint ? <p className="text-xs leading-snug text-fg-tertiary">{hint}</p> : null}
    </div>
  );
}

/** Label / value rows (the console's Facts). */
export function Facts({ items }: { items: readonly (readonly [string, ReactNode])[] }) {
  return (
    <dl className="divide-y divide-border text-sm">
      {items.map(([label, value]) => (
        <div
          key={label}
          className="grid grid-cols-1 gap-x-4 gap-y-0.5 py-2.5 sm:grid-cols-[10rem_minmax(0,1fr)]"
        >
          <dt className="text-fg-secondary">{label}</dt>
          <dd className="min-w-0 break-words text-fg sm:text-right">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Monospace value (keys, ids, hashes). */
export function Code({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <code className={cn('font-mono text-[12px] text-fg [overflow-wrap:anywhere]', className)}>
      {children}
    </code>
  );
}

/** A small group heading inside a dialog tab. */
export function Group({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-0.5">
        <p className="eyebrow text-fg-tertiary">{title}</p>
        {hint ? <p className="text-xs text-fg-secondary">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}
