import { StatusBadge } from '@jafari/design-system';
import { product, VERSION } from '../content/facts';

/** Release stage + version of Jafari Terminal, from the product registry. */
export function ReleaseBadge({ className }: { className?: string }) {
  return <StatusBadge stage={product.status.stage} version={VERSION} className={className} />;
}
