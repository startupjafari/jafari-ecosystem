import type { CSSProperties } from 'react';
import { MARKS, type MarkGeometry } from '@jafari/icons';
import { PRODUCTS, type ProductId } from '@jafari/shared-utils';

/**
 * Hero construction drawing for jafari.tech.
 *
 * A 480 × 480 plate = 24 × 24 cells of 20 units: the brand's 24-unit grid at
 * plate scale. The JAFARI monogram sits on the centre 6 × 6 cells; the four
 * product marks sit on 4 × 4 tiles, each connected to the core by one path
 * with a single mitred turn (a pinwheel: four independent arms, no path
 * between products). One module travels each path once, then the drawing
 * is still. Motion lives in styles.css under prefers-reduced-motion:
 * no-preference; the markup itself is the final state.
 */

type Point = readonly [number, number];

interface Leg {
  x: number;
  y: number;
  w: number;
  h: number;
  axis: 'x' | 'y';
  origin: string;
}

interface Arm {
  id: ProductId;
  tile: Point;
  start: Point;
  corner: Point;
  end: Point;
  legs: readonly [Leg, Leg];
  label: { x: number; y: number; anchor: 'start' | 'end' };
}

const STROKE = 2;
const TILE = 80;
const CORE = { x: 180, y: 180, size: 120 };

/** Builds the two legs of an orthogonal path with a sharp (mitred) corner. */
function legsFor(start: Point, corner: Point, end: Point): [Leg, Leg] {
  const h = STROKE / 2;
  const leg = (from: Point, to: Point, extendEnd: boolean): Leg => {
    const horizontal = from[1] === to[1];
    const [x0, x1] = [Math.min(from[0], to[0]), Math.max(from[0], to[0])];
    const [y0, y1] = [Math.min(from[1], to[1]), Math.max(from[1], to[1])];
    // The first leg runs past the corner by half a stroke so the turn is square.
    const growsPositive = horizontal ? to[0] > from[0] : to[1] > from[1];
    const pad = extendEnd ? h : 0;
    if (horizontal) {
      return {
        x: growsPositive ? x0 : x0 - pad,
        y: from[1] - h,
        w: x1 - x0 + pad,
        h: STROKE,
        axis: 'x',
        origin: growsPositive ? 'left center' : 'right center',
      };
    }
    return {
      x: from[0] - h,
      y: growsPositive ? y0 : y0 - pad,
      w: STROKE,
      h: y1 - y0 + pad,
      axis: 'y',
      origin: growsPositive ? 'center top' : 'center bottom',
    };
  };
  return [leg(start, corner, true), leg(corner, end, false)];
}

function arm(
  id: ProductId,
  tile: Point,
  start: Point,
  corner: Point,
  end: Point,
  label: Arm['label'],
): Arm {
  return { id, tile, start, corner, end, legs: legsFor(start, corner, end), label };
}

// Pinwheel: each arm leaves the core on a different side and turns once.
const ARMS: readonly Arm[] = [
  arm('charts', [60, 60], [200, 180], [200, 100], [140, 100], { x: 60, y: 46, anchor: 'start' }),
  arm('storage', [340, 60], [300, 200], [380, 200], [380, 140], { x: 420, y: 46, anchor: 'end' }),
  arm('terminal', [340, 340], [280, 300], [280, 380], [340, 380], {
    x: 420,
    y: 444,
    anchor: 'end',
  }),
  arm('nano', [60, 340], [180, 280], [100, 280], [100, 340], { x: 60, y: 444, anchor: 'start' }),
];

type Vars = CSSProperties & Record<`--hf-${string}`, string>;

const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

/** Static class names so Tailwind sees them (product accents adapt to the theme). */
const FILL: Record<ProductId, string> = {
  charts: 'fill-charts',
  storage: 'fill-storage',
  nano: 'fill-nano',
  terminal: 'fill-terminal',
};

function Port({ at, className, style }: { at: Point; className?: string; style?: CSSProperties }) {
  return (
    <rect
      x={at[0] - 3}
      y={at[1] - 3}
      width={6}
      height={6}
      rx={1}
      className={className}
      style={style}
    />
  );
}

interface MarkDrawingProps {
  mark: MarkGeometry;
  x: number;
  y: number;
  scale: number;
  pathClass: string;
  moduleClass: string;
  moduleStyle?: CSSProperties;
}

function MarkDrawing({ mark, x, y, scale, pathClass, moduleClass, moduleStyle }: MarkDrawingProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={mark.path} fillRule="evenodd" className={pathClass} />
      <path d={mark.module} className={moduleClass} style={moduleStyle} />
    </g>
  );
}

export function HeroGraphic({ className }: { className?: string }) {
  const names = ARMS.map((a) => PRODUCTS[a.id].shortName).join(', ');
  return (
    <svg
      viewBox="0 0 480 480"
      role="img"
      aria-label={`Construction drawing: the JAFARI core on a 24-unit grid, connected by one path each to four independent products: ${names}.`}
      className={['hero-figure block h-auto w-full', className].filter(Boolean).join(' ')}
    >
      <defs>
        <pattern id="jf-hero-cell" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" strokeWidth="1" className="stroke-border" />
        </pattern>
        <radialGradient id="jf-hero-fade" cx="50%" cy="50%" r="50%">
          <stop offset="0.45" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="jf-hero-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="480" height="480">
          <rect width="480" height="480" fill="url(#jf-hero-fade)" />
        </mask>
      </defs>

      {/* Grid, axes and registration marks */}
      <g className="hf-fade" style={delay(0)}>
        <rect width="480" height="480" fill="url(#jf-hero-cell)" mask="url(#jf-hero-mask)" />
        <g
          fill="none"
          strokeWidth="1"
          strokeDasharray="2 4"
          mask="url(#jf-hero-mask)"
          className="stroke-border-strong"
        >
          <path d="M240 20V170M240 310V460M20 240H170M310 240H460" />
          <circle cx="240" cy="240" r="100" />
        </g>
        <g fill="none" strokeWidth="1" className="stroke-fg-tertiary">
          <path d="M30 40H40V30M440 30V40H450M450 440H440V450M40 450V440H30" />
        </g>
      </g>

      {/* Paths: core → product, one per product, never between products */}
      {ARMS.map((a, i) => (
        <g key={a.id} className="fill-border-strong">
          {a.legs.map((leg, j) => (
            <rect
              key={j}
              x={leg.x}
              y={leg.y}
              width={leg.w}
              height={leg.h}
              className={`hf-anim ${leg.axis === 'x' ? 'hf-draw-x' : 'hf-draw-y'}`}
              style={{ transformOrigin: leg.origin, ...delay(420 + i * 140 + j * 300) }}
            />
          ))}
          <Port at={a.start} className="hf-anim hf-pop" style={delay(380 + i * 140)} />
          <Port at={a.end} className="hf-anim hf-pop" style={delay(1020 + i * 140)} />
        </g>
      ))}

      {/* Core: the JAFARI monogram, its module highlighted (a construction drawing, not the logo) */}
      <g className="hf-anim hf-pop" style={delay(120)}>
        <rect
          x={CORE.x}
          y={CORE.y}
          width={CORE.size}
          height={CORE.size}
          rx="10"
          className="fill-surface stroke-border-strong"
        />
        <MarkDrawing
          mark={MARKS.jafari}
          x={CORE.x + 24}
          y={CORE.y + 24}
          scale={3}
          pathClass="fill-fg"
          moduleClass="fill-brand"
        />
      </g>

      {/* Product tiles */}
      {ARMS.map((a, i) => {
        const [tx, ty] = a.tile;
        return (
          <g key={a.id}>
            <g className="hf-anim hf-pop" style={delay(1060 + i * 140)}>
              <rect
                x={tx}
                y={ty}
                width={TILE}
                height={TILE}
                rx="8"
                className="fill-surface stroke-border-strong"
              />
              <MarkDrawing
                mark={MARKS[a.id]}
                x={tx + 16}
                y={ty + 16}
                scale={2}
                pathClass={FILL[a.id]}
                moduleClass={`hf-anim hf-settle ${FILL[a.id]}`}
                moduleStyle={delay(1700 + i * 160)}
              />
            </g>
            <text
              x={a.label.x}
              y={a.label.y}
              textAnchor={a.label.anchor}
              className="hf-fade fill-fg-secondary font-mono"
              style={{ fontSize: 11, letterSpacing: '0.08em', ...delay(1100 + i * 140) }}
            >
              {PRODUCTS[a.id].shortName.toUpperCase()}
            </text>
          </g>
        );
      })}

      {/* One module travels each path once, core → product */}
      {ARMS.map((a, i) => {
        const vars: Vars = {
          '--hf-cx': `${a.corner[0] - a.start[0]}px`,
          '--hf-cy': `${a.corner[1] - a.start[1]}px`,
          '--hf-ex': `${a.end[0] - a.start[0]}px`,
          '--hf-ey': `${a.end[1] - a.start[1]}px`,
          ...delay(1240 + i * 160),
        };
        return (
          <rect
            key={a.id}
            x={a.start[0] - 4}
            y={a.start[1] - 4}
            width="8"
            height="8"
            rx="1.5"
            className={`hf-signal ${FILL[a.id]}`}
            style={vars}
          />
        );
      })}
    </svg>
  );
}
