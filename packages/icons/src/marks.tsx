import type { CSSProperties, HTMLAttributes, SVGProps } from 'react';
import { PRODUCTS, type ProductId } from '@jafari/shared-utils';
import { CAP_HEIGHT, GRID, LOCKUP, MARKS, WORDMARK, type MarkGeometry } from './geometry';

type SvgProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'ref'>;

export interface MarkProps extends SvgProps {
  /** Accessible name. Omit for decorative use (aria-hidden is set). */
  title?: string;
  /** Width and height in px (or any CSS length). Default 24. */
  size?: number | string;
}

/** How a product mark is coloured. */
export type MarkTone = 'accent' | 'current';

/** Geist's cap height as a fraction of the font size (measured: 719/1000). */
export const GEIST_CAP_RATIO = 0.719;

function isHidden(value: SvgProps['aria-hidden']): boolean {
  return value === true || value === 'true';
}

/**
 * Accessibility attributes shared by every brand SVG: a labelled `img` when a
 * title (or an explicit aria-label / aria-labelledby) is given, otherwise
 * hidden from assistive technology.
 */
function a11y(title: string | undefined, props: SvgProps) {
  const named = Boolean(title) || Boolean(props['aria-label']) || Boolean(props['aria-labelledby']);
  const labelled = named && !isHidden(props['aria-hidden']);
  return {
    /** Render a <title> child (tooltip + name in older assistive technology). */
    showTitle: labelled && Boolean(title),
    attrs: labelled
      ? ({ role: 'img', 'aria-label': title || undefined } as const)
      : ({ 'aria-hidden': true, focusable: 'false' } as const),
  };
}

function MarkPaths({ mark }: { mark: MarkGeometry }) {
  return (
    <>
      <path data-part="path" d={mark.path} fillRule="evenodd" />
      <path data-part="module" d={mark.module} />
    </>
  );
}

function WordmarkPaths() {
  return (
    <>
      {WORDMARK.letters.map((letter, i) => (
        <path key={i} d={letter.d} fillRule={letter.evenodd ? 'evenodd' : undefined} />
      ))}
    </>
  );
}

/**
 * The JAFARI monogram: a J whose top bar splits into a path and a module.
 * Drawn in currentColor so it follows the theme.
 */
export function JafariMark({ title, size = 24, ...props }: MarkProps) {
  const { showTitle, attrs } = a11y(title, props);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${GRID} ${GRID}`}
      width={size}
      height={size}
      fill="currentColor"
      data-jafari-mark=""
      {...attrs}
      {...props}
    >
      {showTitle ? <title>{title}</title> : null}
      <MarkPaths mark={MARKS.jafari} />
    </svg>
  );
}

export interface WordmarkProps extends SvgProps {
  /** Accessible name. Pass an empty string, or aria-hidden, for decorative use. */
  title?: string;
  /** Height in px; matches the cap height. Width follows the aspect ratio. */
  height?: number;
}

/** The JAFARI wordmark alone (letterforms drawn as paths, no font needed). */
export function JafariWordmark({ title = 'JAFARI', height = 16, ...props }: WordmarkProps) {
  const { showTitle, attrs } = a11y(title, props);
  const ratio = WORDMARK.width / WORDMARK.height;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${WORDMARK.width.toFixed(3)} ${WORDMARK.height}`}
      height={height}
      width={Number((height * ratio).toFixed(2))}
      fill="currentColor"
      {...attrs}
      {...props}
    >
      {showTitle ? <title>{title}</title> : null}
      <WordmarkPaths />
    </svg>
  );
}

export interface LogoProps extends SvgProps {
  /** Accessible name (default "JAFARI"). Ignored when aria-hidden is set. */
  title?: string;
  /** Height in px; equals the monogram height. Width follows the aspect ratio. */
  height?: number;
}

/** The primary logo: monogram + JAFARI wordmark, one SVG, currentColor. */
export function JafariLogo({ title = 'JAFARI', height = 24, ...props }: LogoProps) {
  const { showTitle, attrs } = a11y(title, props);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={LOCKUP.viewBox}
      height={height}
      width={Number(((height * LOCKUP.width) / LOCKUP.height).toFixed(2))}
      fill="currentColor"
      {...attrs}
      {...props}
    >
      {showTitle ? <title>{title}</title> : null}
      <MarkPaths mark={MARKS.jafari} />
      <g transform={LOCKUP.wordmarkTransform}>
        <WordmarkPaths />
      </g>
    </svg>
  );
}

export interface ProductMarkProps extends MarkProps {
  product: ProductId;
  /**
   * `accent` (default) paints the mark in the product accent, `var(--jf-<product>)`,
   * which already adapts to the light and dark themes. `current` uses currentColor.
   */
  tone?: MarkTone;
}

/** CSS colour of a product accent, with the canonical hex as a fallback. */
export function productAccentVar(product: ProductId): string {
  return `var(--jf-${product}, ${PRODUCTS[product].accent})`;
}

/** The product symbol: one path + one module, from the shared construction grid. */
export function ProductMark({
  product,
  tone = 'accent',
  title,
  size = 24,
  style,
  ...props
}: ProductMarkProps) {
  const { showTitle, attrs } = a11y(title, props);
  const colour: CSSProperties | undefined =
    tone === 'accent' ? { color: productAccentVar(product) } : undefined;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${GRID} ${GRID}`}
      width={size}
      height={size}
      fill="currentColor"
      data-product={product}
      style={colour || style ? { ...colour, ...style } : undefined}
      {...attrs}
      {...props}
    >
      {showTitle ? <title>{title}</title> : null}
      <MarkPaths mark={MARKS[product]} />
    </svg>
  );
}

export interface ProductLockupProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  product: ProductId;
  /** Height of the product mark in px; the type scales with it. Default 24. */
  height?: number;
  /** Colour of the mark. The words always use currentColor. */
  tone?: MarkTone;
  /**
   * Accessible name, default the full product name ("JAFARI Charts").
   * Ignored when aria-hidden is set.
   */
  title?: string;
}

/**
 * Product lockup for headers: product mark + JAFARI wordmark + product name.
 * The product name is set in Geist Sans Medium (the brand typeface); its cap
 * height matches the drawn wordmark, and both are centred on the mark.
 */
export function ProductLockup({
  product,
  height = 24,
  tone = 'accent',
  title,
  style,
  ...props
}: ProductLockupProps) {
  const info = PRODUCTS[product];
  const hidden = isHidden(props['aria-hidden']);
  const cap = height * 0.5;
  const label = title ?? info.name;
  return (
    <span
      role={hidden ? undefined : 'img'}
      aria-label={hidden ? undefined : label}
      data-product={product}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: `${(height * 0.42).toFixed(2)}px`,
        whiteSpace: 'nowrap',
        lineHeight: 1,
        ...style,
      }}
      {...props}
    >
      <ProductMark product={product} tone={tone} size={height} aria-hidden />
      <span
        style={{ display: 'inline-flex', alignItems: 'center', gap: `${(cap * 0.8).toFixed(2)}px` }}
      >
        <JafariWordmark
          height={Number(((cap * WORDMARK.height) / CAP_HEIGHT).toFixed(2))}
          aria-hidden
        />
        <span
          aria-hidden
          style={{
            fontFamily:
              'var(--jf-font-sans, "Geist Variable", "Geist", ui-sans-serif, system-ui, sans-serif)',
            fontSize: `${(cap / GEIST_CAP_RATIO).toFixed(2)}px`,
            fontWeight: 500,
            letterSpacing: '-0.01em',
            lineHeight: 1,
          }}
        >
          {info.shortName}
        </span>
      </span>
    </span>
  );
}
