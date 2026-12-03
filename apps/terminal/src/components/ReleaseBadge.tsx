import { StatusBadge } from '@jafari/design-system';
import { stageLabel } from '@jafari/shared-utils';
import { product, VERSION } from '../content/facts';

/**
 * The shared StatusBadge with the version at full strength. Its own `version`
 * slot is dimmed with opacity-80, which drops the amber text below 4.5:1 on
 * the light theme, so the version goes in as children here instead.
 */
export function ReleaseBadge({ className }: { className?: string }) {
  const { stage } = product.status;
  return (
    <StatusBadge stage={stage} className={className}>
      {stageLabel(stage)}
      <span className="font-mono">v{VERSION}</span>
    </StatusBadge>
  );
}
