import type { CSSProperties, ReactNode } from 'react';
import type { ProductId } from '../routing';
export const external = { target: '_blank', rel: 'noopener noreferrer' };
export const org = 'https://github.com/startupjafari';
export function Accent({
  product,
  children,
  className = '',
}: {
  product?: ProductId;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={className}
      data-product={product}
      style={product ? ({ '--accent': `var(--${product})` } as CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}
