import { stageLabel, type ReleaseStage } from '@jafari/shared-utils';
import { Badge, type BadgeProps, type BadgeVariant } from './badge';

const STAGE_VARIANT: Record<ReleaseStage, BadgeVariant> = {
  released: 'success',
  'pre-release': 'warning',
  'in-development': 'info',
};

export interface StatusBadgeProps extends Omit<BadgeProps, 'variant' | 'dot'> {
  /** Release stage from the product registry (`PRODUCTS[id].status.stage`). */
  stage: ReleaseStage;
  /** Override the stage label, e.g. `PRODUCTS[id].status.label`. Defaults to stageLabel(stage). */
  label?: string;
  /** Optional version shown after the label in mono, e.g. "0.1.0" → "v0.1.0". */
  version?: string;
}

/**
 * Honest release-stage badge: green Released, amber Pre-release, blue In development.
 * Colour is never the only cue: the label always states the stage.
 */
export function StatusBadge({ stage, label, version, children, ...props }: StatusBadgeProps) {
  return (
    <Badge variant={STAGE_VARIANT[stage]} dot data-stage={stage} {...props}>
      {children ?? label ?? stageLabel(stage)}
      {version ? (
        <span className="font-mono opacity-80">
          {version.startsWith('v') ? version : `v${version}`}
        </span>
      ) : null}
    </Badge>
  );
}
