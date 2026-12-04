import { MARKS } from '../../../packages/icons/src/geometry';
import type { ProductId } from './routing';
export function Mark({
  product,
  size = 28,
  className = '',
}: {
  product?: ProductId;
  size?: number;
  className?: string;
}) {
  const mark = MARKS[product || 'jafari'];
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-product={product}
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d={mark.path} fillRule="evenodd" />
      <path className="brand-module" d={mark.module} />
    </svg>
  );
}
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <span className="wordmark">
      <Mark size={size} />
      <span>JAFARI</span>
    </span>
  );
}
