import { StatusBadge } from '@jafari/design-system';
import type { ProductStatus } from '@jafari/shared-utils';

/** Release stage + version from the product registry. */
export function StageBadge({ status }: { status: ProductStatus }) {
  return <StatusBadge stage={status.stage} version={status.version} />;
}
