/*
 * CONTRACT STUB — replaced by the brand track. The exported names and props
 * below are the contract other packages rely on; keep them.
 */
import type { SVGProps } from 'react';
import type { ProductId } from '@jafari/shared-utils';

export interface MarkProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  /** Accessible name. Omit for decorative use (aria-hidden is set). */
  title?: string;
  size?: number;
}

/** The JAFARI monogram. */
export function JafariMark({ title, size = 24, ...props }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M14 6v8a4 4 0 0 1-8 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface LogoProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  title?: string;
  /** Height in px; width follows the aspect ratio. */
  height?: number;
}

/** Monogram + JAFARI wordmark lockup. */
export function JafariLogo({ title = 'JAFARI', height = 24, ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 120 24" height={height} role="img" {...props}>
      <title>{title}</title>
      <text x="0" y="18" fontSize="18" fontWeight="700" fill="currentColor" letterSpacing="2">
        JAFARI
      </text>
    </svg>
  );
}

export interface ProductMarkProps extends MarkProps {
  product: ProductId;
}

/** Product symbol, drawn in the product accent (currentColor by default). */
export function ProductMark({ product, title, size = 24, ...props }: ProductMarkProps) {
  return <JafariMark title={title ?? product} size={size} {...props} />;
}
