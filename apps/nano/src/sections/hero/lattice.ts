/**
 * Geometry of the hero "compute core": a honeycomb of pointy-top hexagonal
 * cells (the Nano mark's hexagon) arranged in five concentric rings around one
 * core cell. Computed once at module load; values are rounded so the server
 * and the browser print identical attributes.
 */
import { SESSION, type RecordedRun } from '../../content/recorded';

/** Cell circumradius in user units. */
export const CELL = 24;
/** Gap between neighbouring cells. */
const GAP = 2.75;
/** Rings around the core: 1 cache, 2 algorithms, 3 specialists, 4 knowledge, 5 compact models. */
export const RINGS = 5;
const PAD = 14;
const SQRT3 = Math.sqrt(3);

export const WIDTH = round((2 * RINGS + 1) * SQRT3 * CELL + 2 * PAD);
export const HEIGHT = round(2 * 1.5 * CELL * RINGS + 2 * CELL + 2 * PAD);
export const CX = round(WIDTH / 2);
export const CY = round(HEIGHT / 2);

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

export interface Cell {
  key: string;
  q: number;
  r: number;
  ring: number;
  x: number;
  y: number;
  /** SVG points attribute of the cell outline. */
  points: string;
}

/** Pointy-top hexagon outline around (x, y). */
export function hexPoints(x: number, y: number, radius: number): string {
  return Array.from({ length: 6 }, (_, k) => {
    const a = ((60 * k - 90) * Math.PI) / 180;
    return `${round(x + radius * Math.cos(a))},${round(y + radius * Math.sin(a))}`;
  }).join(' ');
}

function buildCells(): Cell[] {
  const cells: Cell[] = [];
  for (let r = -RINGS; r <= RINGS; r += 1) {
    for (let q = -RINGS; q <= RINGS; q += 1) {
      const ring = (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2;
      if (ring > RINGS) continue;
      const x = round(CX + SQRT3 * CELL * (q + r / 2));
      const y = round(CY + 1.5 * CELL * r);
      cells.push({ key: `${q},${r}`, q, r, ring, x, y, points: hexPoints(x, y, CELL - GAP) });
    }
  }
  return cells;
}

export const CELLS: readonly Cell[] = buildCells();

/** Ring labels, inner to outer. */
export const RING_NAMES = [
  'cache',
  'algorithms',
  'specialists',
  'knowledge',
  'compact models',
] as const;

/** Cells on the row to the right of the core carry the ring numbers 1–5. */
export const LABEL_CELLS: readonly Cell[] = CELLS.filter((c) => c.r === 0 && c.q > 0);

/** Direction (degrees, y pointing down) each recorded request travels in. */
const DIRECTIONS: Record<number, number> = {
  1: 240, // algorithms, up-left
  2: 120, // algorithms, down-left
  3: 300, // algorithms, up-right
  4: 36, // model, right and down
  5: 162, // model, left
  6: 264, // model, up
  7: 240, // cache: the repeat of request 1 stops one ring earlier, same direction
};

export interface Flight {
  run: RecordedRun;
  cell: Cell;
  /** Offset from the target cell back to the core (start of the flight). */
  dx: number;
  dy: number;
  /** Start delay in ms. */
  delay: number;
}

function closestCell(ring: number, degrees: number): Cell {
  const wanted = (degrees * Math.PI) / 180;
  let best: Cell | undefined;
  let bestDelta = Infinity;
  for (const cell of CELLS) {
    if (cell.ring !== ring || cell.r === 0) continue;
    const angle = Math.atan2(cell.y - CY, cell.x - CX);
    const delta = Math.abs(Math.atan2(Math.sin(angle - wanted), Math.cos(angle - wanted)));
    if (delta < bestDelta) {
      bestDelta = delta;
      best = cell;
    }
  }
  if (!best) throw new Error(`no cell on ring ${ring}`);
  return best;
}

/** First flight starts after this many ms; each next one STEP ms later. */
export const FLIGHT_START = 500;
export const FLIGHT_STEP = 820;

export const FLIGHTS: readonly Flight[] = SESSION.map((run, i) => {
  const cell = closestCell(run.tier, DIRECTIONS[run.n] ?? 0);
  return {
    run,
    cell,
    dx: round(CX - cell.x),
    dy: round(CY - cell.y),
    delay: FLIGHT_START + i * FLIGHT_STEP,
  };
});

/** Total replay length in ms (last flight + its travel and settle). */
export const REPLAY_MS = FLIGHT_START + (FLIGHTS.length - 1) * FLIGHT_STEP + 900;
