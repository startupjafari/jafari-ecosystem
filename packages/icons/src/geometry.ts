/**
 * JAFARI brand geometry — the single source of truth for every mark.
 *
 * The React components, the static SVG exports in documentation/brand and the
 * favicons / social images (scripts/brand/render-assets.mjs) are all drawn from
 * the path data computed here, so they can never drift apart.
 *
 * Construction system (see BRAND_BOOK.md §4):
 * - Marks sit on a 24-unit grid with a 2-unit safe margin (artwork in 2–22).
 * - Every mark is "a path + a module": a continuous stroke (process, flow) and
 *   one square module (the unit the product works on: an object, a data point,
 *   a compute core, a cursor).
 * - Product marks use one stroke weight (STROKE). The JAFARI monogram is one
 *   step heavier (MONOGRAM_STROKE) because it carries no colour of its own.
 * - Paths end flat (butt caps) and turn with sharp mitres; curves are circular
 *   arcs; only the module has a small corner radius (MODULE_RADIUS).
 * - Everything is emitted as filled outlines, so marks render identically in
 *   browsers, design tools and rasterisers, with no stroke scaling issues.
 *
 * This file has no imports and uses only erasable TypeScript, so Node can load
 * it directly (`node scripts/brand/render-assets.mjs`).
 */

export type MarkId = 'jafari' | 'charts' | 'storage' | 'nano' | 'terminal';

/** One mark = the path part and the module part (each one `<path>`). */
export interface MarkGeometry {
  /** Outline of the continuous stroke. Render with fill-rule="evenodd". */
  path: string;
  /** Outline of the square module. */
  module: string;
  /** The module's box in grid units (for motion origins, glows, guides). */
  moduleBox: { x: number; y: number; width: number; height: number };
}

export const GRID = 24;
/** Safe margin inside the 24-unit grid. */
export const MARGIN = 2;
/** Stroke weight of product marks, in grid units. */
export const STROKE = 3.5;
/** Stroke weight of the JAFARI monogram. */
export const MONOGRAM_STROKE = 4;
/** Side of the square module. */
export const MODULE = 5;
export const MODULE_RADIUS = 1;

type Point = readonly [number, number];

/** Rounds to 3 decimals and drops trailing zeros: stable, compact output. */
export function fmt(n: number): string {
  const v = Math.round(n * 1000) / 1000;
  return Object.is(v, -0) ? '0' : String(v);
}

function polygon(points: readonly Point[]): string {
  return `M${points.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join(' L')} Z`;
}

/** Rounded rectangle as a clockwise path. */
export function roundedRect(x: number, y: number, w: number, h: number, r: number): string {
  if (r <= 0)
    return polygon([
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ]);
  const R = fmt(r);
  return (
    `M${fmt(x + r)} ${fmt(y)} H${fmt(x + w - r)} A${R} ${R} 0 0 1 ${fmt(x + w)} ${fmt(y + r)} ` +
    `V${fmt(y + h - r)} A${R} ${R} 0 0 1 ${fmt(x + w - r)} ${fmt(y + h)} H${fmt(x + r)} ` +
    `A${R} ${R} 0 0 1 ${fmt(x)} ${fmt(y + h - r)} V${fmt(y + r)} A${R} ${R} 0 0 1 ${fmt(x + r)} ${fmt(y)} Z`
  );
}

/** A module: its outline plus its box. */
function moduleAt(x: number, y: number, size: number, r = MODULE_RADIUS) {
  return {
    module: roundedRect(x, y, size, size, r),
    moduleBox: { x, y, width: size, height: size },
  };
}

/**
 * Outline of an open polyline stroked with width `w`: butt caps, mitre joins.
 * Mitre point = p + h·(n1 + n2) / (1 + n1·n2) for unit normals n1, n2.
 */
export function polylineOutline(points: readonly Point[], w: number): string {
  const h = w / 2;
  const normals: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i]!;
    const [x1, y1] = points[i + 1]!;
    const len = Math.hypot(x1 - x0, y1 - y0);
    normals.push([-(y1 - y0) / len, (x1 - x0) / len]);
  }
  const offset = (side: 1 | -1): Point[] =>
    points.map(([x, y], i) => {
      const a = normals[Math.max(0, i - 1)]!;
      const b = normals[Math.min(normals.length - 1, i)]!;
      const k = (side * h) / (1 + a[0] * b[0] + a[1] * b[1]);
      return [x + (a[0] + b[0]) * k, y + (a[1] + b[1]) * k];
    });
  return polygon([...offset(1), ...offset(-1).reverse()]);
}

// ---------------------------------------------------------------------------
// The JAFARI monogram: an uppercase J whose top bar is split into a module and
// a bar. Path = bar + stem + semicircular hook; module = the detached block.
// The module column lines up with the hook's terminal column.
// ---------------------------------------------------------------------------
function monogram(): MarkGeometry {
  const s = MONOGRAM_STROKE;
  const top = MARGIN;
  const bottom = GRID - MARGIN;
  const right = 18.5;
  const ro = 7; // outer radius of the hook
  const ri = ro - s;
  const left = right - 2 * ro; // 4.5
  const cy = bottom - ro; // hook centre
  const terminal = cy - 2.5; // top of the hook's terminal
  const gap = 2.5;
  const barStart = left + s + gap;
  const path =
    `M${fmt(barStart)} ${fmt(top)} H${fmt(right)} V${fmt(cy)} ` +
    `A${fmt(ro)} ${fmt(ro)} 0 0 1 ${fmt(left)} ${fmt(cy)} V${fmt(terminal)} H${fmt(left + s)} V${fmt(cy)} ` +
    `A${fmt(ri)} ${fmt(ri)} 0 0 0 ${fmt(right - s)} ${fmt(cy)} V${fmt(top + s)} H${fmt(barStart)} Z`;
  return { path, ...moduleAt(left, top, s, MODULE_RADIUS * 0.75) };
}

// Every product is a legible J. The hook carries its product character;
// the detached top-left module and shared 24-unit grid unify the family.
function charts(): MarkGeometry {
  return {
    path: 'M10.5 2 H20 V15.5 L14 22 L4.5 17.5 V12 H8 V15.5 L13.5 18 L16.5 14.5 V5.5 H10.5 Z',
    ...moduleAt(4.5, 2, 3.5, 0.65),
  };
}
function storage(): MarkGeometry {
  return {
    path: 'M10.5 2 H20 V17 Q20 22 15 22 H9 Q4 22 4 17 V12 H7.5 V17 Q7.5 18.5 9 18.5 H15 Q16.5 18.5 16.5 17 V5.5 H10.5 Z',
    ...moduleAt(4, 2, 3.5, 0.65),
  };
}
function nano(): MarkGeometry {
  return {
    path: 'M10.5 2 H20 V17 L15 22 H9 L4 17 V12 H7.5 V15.5 L10.5 18.5 H13.5 L16.5 15.5 V5.5 H10.5 Z',
    ...moduleAt(4, 2, 3.5, 0.65),
  };
}
function terminal(): MarkGeometry {
  return {
    path: 'M10.5 2 H20 V22 H4 V12 H7.5 V18.5 H16.5 V5.5 H10.5 Z',
    ...moduleAt(4, 2, 3.5, 0),
  };
}

export const MARKS: Readonly<Record<MarkId, MarkGeometry>> = {
  jafari: monogram(),
  charts: charts(),
  storage: storage(),
  nano: nano(),
  terminal: terminal(),
};

// ---------------------------------------------------------------------------
// The JAFARI wordmark. Uppercase, monoline, drawn on a cap height of 100 units.
// Stems are WORD_STEM wide; horizontals are optically thinner (WORD_BAR).
// Bowls and hooks are circular; diagonals keep the stem's perpendicular width.
// ---------------------------------------------------------------------------

export const CAP_HEIGHT = 100;
export const WORD_STEM = 17;
export const WORD_BAR = 15.5;
/** Round shapes overshoot the baseline slightly so they look aligned. */
const OVERSHOOT = 1.5;

interface Glyph {
  width: number;
  d: string;
}

function glyphJ(): Glyph {
  const W = 64;
  const t = WORD_STEM;
  const ro = W / 2;
  const cy = CAP_HEIGHT - ro + OVERSHOOT;
  const rx = ro - t;
  const ry = ro - WORD_BAR;
  const terminal = cy - 12;
  return {
    width: W,
    d:
      `M${fmt(W - t)} 0 H${fmt(W)} V${fmt(cy)} A${fmt(ro)} ${fmt(ro)} 0 0 1 0 ${fmt(cy)} ` +
      `V${fmt(terminal)} H${fmt(t)} V${fmt(cy)} A${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(W - t)} ${fmt(cy)} Z`,
  };
}

function glyphA(): Glyph {
  const W = 88;
  const H = CAP_HEIGHT;
  const apex = 15; // width of the flat apex
  const ax = (W - apex) / 2;
  const tx = WORD_STEM * Math.sqrt(1 + (ax / H) ** 2); // horizontal width of a diagonal
  const xoL = (y: number) => ax * (1 - y / H);
  const xiL = (y: number) => xoL(y) + tx;
  const xiR = (y: number) => W - xoL(y) - tx;
  const barTop = 63;
  const barBottom = barTop + WORD_BAR;
  const innerApex = H * (1 - (W - 2 * tx) / (2 * ax));
  const counterTop = Math.max(innerApex, 22);
  const outer = polygon([
    [0, H],
    [ax, 0],
    [W - ax, 0],
    [W, H],
    [W - tx, H],
    [xiR(barBottom), barBottom],
    [xiL(barBottom), barBottom],
    [tx, H],
  ]);
  const counter = polygon([
    [xiL(barTop), barTop],
    [xiR(barTop), barTop],
    [xiR(counterTop), counterTop],
    [xiL(counterTop), counterTop],
  ]);
  return { width: W, d: `${outer} ${counter}` };
}

function glyphF(): Glyph {
  const W = 60;
  const t = WORD_STEM;
  const midTop = 43;
  const midW = 54;
  return {
    width: W,
    d: polygon([
      [0, 0],
      [W, 0],
      [W, WORD_BAR],
      [t, WORD_BAR],
      [t, midTop],
      [midW, midTop],
      [midW, midTop + WORD_BAR],
      [t, midTop + WORD_BAR],
      [t, CAP_HEIGHT],
      [0, CAP_HEIGHT],
    ]),
  };
}

function glyphR(): Glyph {
  const W = 68;
  const t = WORD_STEM;
  const b = WORD_BAR;
  const H = CAP_HEIGHT;
  const bowlW = 64;
  const bowlH = 58;
  const ro = bowlH / 2;
  const rx = ro - t;
  const ry = ro - b;
  const outer =
    `M0 0 H${fmt(bowlW - ro)} A${fmt(ro)} ${fmt(ro)} 0 0 1 ${fmt(bowlW)} ${fmt(ro)} ` +
    `A${fmt(ro)} ${fmt(ro)} 0 0 1 ${fmt(bowlW - ro)} ${fmt(bowlH)} H${fmt(t)} V${fmt(H)} H0 Z`;
  const inner =
    `M${fmt(t)} ${fmt(b)} V${fmt(bowlH - b)} H${fmt(bowlW - ro)} ` +
    `A${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(bowlW - t)} ${fmt(ro)} ` +
    `A${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(bowlW - ro)} ${fmt(b)} Z`;
  // Leg: from the bowl's lower bar to the bottom-right corner.
  const xa = 31;
  let tx = WORD_STEM;
  for (let i = 0; i < 4; i++) {
    const tan = (W - tx / 2 - xa) / (H - bowlH + b / 2);
    tx = (WORD_STEM + 0.5) * Math.sqrt(1 + tan * tan);
  }
  const leg = polygon([
    [xa - tx / 2, bowlH - b],
    [xa + tx / 2, bowlH - b],
    [W, H],
    [W - tx, H],
  ]);
  return { width: W, d: `${outer} ${inner} ${leg}` };
}

function glyphI(): Glyph {
  return { width: WORD_STEM, d: roundedRect(0, 0, WORD_STEM, CAP_HEIGHT, 0) };
}

/** Letter spacing of the wordmark, in cap-height units. */
export const WORD_TRACKING = 30;
/** Optical kerning on top of the tracking. */
const KERNING: Readonly<Record<string, number>> = { JA: -10, AF: -2, FA: -14, AR: -2, RI: 2 };

export interface Wordmark {
  /** Width in cap-height units (height is CAP_HEIGHT plus OVERSHOOT). */
  width: number;
  height: number;
  /** One path per letter, already translated into place. */
  letters: readonly { char: string; d: string; evenodd: boolean }[];
}

function translate(d: string, dx: number): string {
  // Only absolute commands are used above (M L H V A Z), so shifting x is safe.
  return d
    .replace(/([MLHVAZ])([^MLHVAZ]*)/g, (_m, cmd: string, args: string) => {
      const n = args.trim().length
        ? args
            .trim()
            .split(/[\s,]+/)
            .map(Number)
        : [];
      switch (cmd) {
        case 'M':
        case 'L':
          return `${cmd}${fmt(n[0]! + dx)} ${fmt(n[1]!)} `;
        case 'H':
          return `H${fmt(n[0]! + dx)} `;
        case 'A':
          return `A${n.slice(0, 5).map(fmt).join(' ')} ${fmt(n[5]! + dx)} ${fmt(n[6]!)} `;
        case 'Z':
          return 'Z ';
        default:
          return `${cmd}${n.map(fmt).join(' ')} `;
      }
    })
    .trim();
}

function wordmark(): Wordmark {
  const glyphs: Record<string, Glyph> = {
    J: glyphJ(),
    A: glyphA(),
    F: glyphF(),
    R: glyphR(),
    I: glyphI(),
  };
  const text = 'JAFARI';
  let x = 0;
  const letters: { char: string; d: string; evenodd: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (i > 0) x += WORD_TRACKING + (KERNING[text[i - 1]! + c] ?? 0);
    letters.push({ char: c, d: translate(glyphs[c]!.d, x), evenodd: c === 'A' });
    x += glyphs[c]!.width;
  }
  return { width: x, height: CAP_HEIGHT + OVERSHOOT, letters };
}

export const WORDMARK: Wordmark = wordmark();

// ---------------------------------------------------------------------------
// Horizontal logo lockup: monogram + wordmark, in monogram grid units.
// The artwork is cropped to the monogram's height (2–22), so a lockup drawn at
// `height` px has a monogram exactly `height` px tall.
// ---------------------------------------------------------------------------

/** Cap height of the wordmark in the lockup, in grid units (monogram art = 20). */
export const LOCKUP_CAP = 11.5;
/** Space between the monogram and the wordmark, in grid units. */
export const LOCKUP_GAP = 6.5;

export interface Lockup {
  /** viewBox string, e.g. "4.5 2 86 20". */
  viewBox: string;
  width: number;
  height: number;
  /** Transform that places the wordmark (cap-height units) into grid units. */
  wordmarkTransform: string;
}

function lockup(): Lockup {
  const left = 4.5; // monogram artwork starts here
  const right = 18.5;
  const scale = LOCKUP_CAP / CAP_HEIGHT;
  const x = right + LOCKUP_GAP;
  const y = GRID / 2 - LOCKUP_CAP / 2;
  const width = x + WORDMARK.width * scale - left;
  return {
    viewBox: `${fmt(left)} ${MARGIN} ${fmt(width)} ${GRID - 2 * MARGIN}`,
    width,
    height: GRID - 2 * MARGIN,
    wordmarkTransform: `translate(${fmt(x)} ${fmt(y)}) scale(${fmt(scale)})`,
  };
}

export const LOCKUP: Lockup = lockup();
