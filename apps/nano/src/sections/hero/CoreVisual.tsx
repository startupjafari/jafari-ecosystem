import { useInView } from '@jafari/animations';
import { Button, cn } from '@jafari/design-system';
import { ProductMark, RefreshCw } from '@jafari/icons';
import { useRef, useState, type CSSProperties } from 'react';
import { RECORDING } from '../../content/facts';
import {
  CELL,
  CELLS,
  CX,
  CY,
  FLIGHTS,
  HEIGHT,
  LABEL_CELLS,
  RING_NAMES,
  WIDTH,
  hexPoints,
} from './lattice';

/** The Nano mark's hexagon (radius 10.5 of 24) drawn exactly over the core cell. */
const MARK_SIZE = Math.round(((CELL - 2.75) / 10.5) * 24 * 100) / 100;

type FlightStyle = CSSProperties & { '--delay': string; '--dx': number; '--dy': number };

/**
 * Hero visualisation: the compute core. Five rings of cells around the Nano
 * mark stand for the cost ladder (cache → algorithms → specialists →
 * knowledge → compact models). Seven requests from a recorded session travel
 * out from the core and stop on the ring that answered them.
 *
 * The server HTML is the final, static state. The flights are CSS animations
 * that only exist under `prefers-reduced-motion: no-preference`, play once
 * (no loop), pause while the figure is off-screen and can be replayed.
 */
export function CoreVisual({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { initial: true });
  const [replay, setReplay] = useState(0);

  return (
    <figure
      className={cn('m-0 flex flex-col gap-4', className)}
      aria-labelledby="nano-core-caption"
    >
      <div ref={ref} className="nano-core relative" data-paused={inView ? undefined : ''}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-auto size-1/2 rounded-full nano-core-glow"
        />
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="relative block h-auto w-full"
          role="img"
          aria-labelledby="nano-core-title nano-core-desc"
        >
          <title id="nano-core-title">The compute core and its cost ladder</title>
          <desc id="nano-core-desc">
            A honeycomb of hexagonal cells in five rings around the Nano mark. From the centre
            outwards the rings are: 1 cache, 2 algorithms, 3 specialists, 4 knowledge, 5 compact
            models; each ring costs more to run than the one inside it. Seven recorded requests
            leave the core and stop on the ring that answered them: one on the cache ring, three on
            the algorithms ring and three on the compact-models ring.
          </desc>

          <g className="nano-cells">
            {CELLS.filter((cell) => cell.ring > 0).map((cell) => (
              <polygon key={cell.key} points={cell.points} data-ring={cell.ring} />
            ))}
          </g>

          <g className="nano-ring-digits" aria-hidden="true">
            {LABEL_CELLS.map((cell) => (
              <text key={cell.key} x={cell.x} y={cell.y} dy="0.35em" textAnchor="middle">
                {cell.ring}
              </text>
            ))}
          </g>

          <g key={replay} className="nano-flights">
            {FLIGHTS.map((flight) => {
              const style: FlightStyle = {
                '--delay': `${flight.delay}ms`,
                '--dx': flight.dx,
                '--dy': flight.dy,
              };
              return (
                <g key={flight.run.n} style={style} data-route={flight.run.route}>
                  <line
                    className="nano-trail"
                    x1={CX}
                    y1={CY}
                    x2={flight.cell.x}
                    y2={flight.cell.y}
                    style={{ transformOrigin: `${CX}px ${CY}px` }}
                  />
                  <polygon
                    className="nano-hit"
                    points={hexPoints(flight.cell.x, flight.cell.y, CELL - 2.75)}
                  />
                  <rect
                    className="nano-request"
                    x={flight.cell.x - 4.5}
                    y={flight.cell.y - 4.5}
                    width={9}
                    height={9}
                    rx={1.8}
                  />
                </g>
              );
            })}
          </g>

          <ProductMark
            product="nano"
            size={MARK_SIZE}
            x={CX - MARK_SIZE / 2}
            y={CY - MARK_SIZE / 2}
          />
        </svg>

        <Button
          variant="ghost"
          size="sm"
          className="absolute right-0 bottom-0 motion-reduce:hidden"
          onClick={() => setReplay((n) => n + 1)}
        >
          <RefreshCw aria-hidden="true" />
          Replay
        </Button>
      </div>

      <figcaption id="nano-core-caption" className="flex flex-col gap-3">
        <ol className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[11px] text-fg-secondary">
          {RING_NAMES.map((name, i) => (
            <li key={name} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-flex size-4 items-center justify-center rounded-xs border border-border-strong text-[10px] text-fg-tertiary"
              >
                {i + 1}
              </span>
              <span>
                <span className="sr-only">Ring {i + 1}: </span>
                {name}
              </span>
            </li>
          ))}
        </ol>
        <p className="text-caption text-fg-tertiary">
          Replay of a recorded session ({RECORDING.container}, {RECORDING.date}): 7 requests, 1
          answered from the cache, 3 by algorithms, 3 by Qwen3.5-0.8B.{' '}
          <a
            href="#session"
            className="font-medium text-fg-secondary underline decoration-border-strong underline-offset-4 hover:text-fg"
          >
            See the session
          </a>
        </p>
      </figcaption>
    </figure>
  );
}
