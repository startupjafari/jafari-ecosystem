/** Small building blocks shared by the chrome components (not exported publicly). */
import type { ProductStatus, ReleaseStage } from '@jafari/shared-utils';
import { cn } from '../lib/cn';

/** "Planned" tag for services that do not exist yet. Never wrap it in a link. */
export function PlannedTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 shrink-0 items-center rounded-full border border-border-strong px-1.5 text-[11px] font-medium leading-none text-fg-tertiary',
        className,
      )}
    >
      Planned
    </span>
  );
}

const stageDot: Record<ReleaseStage, string> = {
  released: 'bg-success',
  'pre-release': 'bg-warning',
  'in-development': 'bg-info',
};

/** Release status of a product, worded exactly as the registry states it. */
export function StatusLabel({
  status,
  text,
  className,
}: {
  status: ProductStatus;
  /** Defaults to `status.label` (e.g. "v0.1.0 on npm"). */
  text?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs leading-none text-fg-tertiary',
        className,
      )}
    >
      <span aria-hidden className={cn('size-1.5 shrink-0 rounded-full', stageDot[status.stage])} />
      {text ?? status.label}
    </span>
  );
}

/** Suffix announced by screen readers on links that open a new tab. */
export function NewTabHint() {
  return <span className="sr-only"> (opens in a new tab)</span>;
}
