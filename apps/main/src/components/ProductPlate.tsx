import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@jafari/design-system';
import { Check } from '@jafari/icons';
import type { ProductId } from '@jafari/shared-utils';

/**
 * Small figures for the ecosystem overview. One plate size and one grid for
 * all four; a different composition in each, drawn from the product's own
 * motif (BRAND_BOOK §11). They are illustrations, labelled "fig." like a
 * construction drawing; the one sample session is labelled as such. Each plate
 * is a single image for assistive technology, named by its `label`.
 */

interface PlateProps {
  fig: string;
  caption: string;
  label: string;
  children: ReactNode;
}

function Plate({ fig, caption, label, children }: PlateProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className="relative h-56 overflow-hidden rounded-lg border border-border bg-bg-subtle sm:h-60"
    >
      <div aria-hidden="true" className="site-grid site-grid-fade-center absolute inset-0" />
      <p className="absolute top-3 left-4 font-mono text-[11px] leading-none text-fg-tertiary">
        fig. {fig} <span aria-hidden="true">·</span> {caption}
      </p>
      <div className="absolute inset-x-4 top-10 bottom-4">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ Charts */

// Illustrative shapes only: no axis values, so nothing reads as a measurement.
const BARS = [22, 28, 25, 34, 31, 40, 37, 46, 43, 52, 49, 58];
const SERIES_A = [38, 42, 40, 50, 48, 58, 55, 64, 62, 72, 70, 84];
const SERIES_B = [30, 31, 35, 33, 38, 41, 39, 44, 47, 46, 51, 54];

const columnCentre = (i: number) => ((i + 0.5) / BARS.length) * 100;
const points = (series: readonly number[]) =>
  series.map((v, i) => `${columnCentre(i).toFixed(3)},${(100 - v).toFixed(3)}`).join(' ');

function ChartsPlate() {
  const last = SERIES_A.length - 1;
  const lastX = columnCentre(last);
  const lastY = 100 - SERIES_A[last]!;
  const at: CSSProperties = { left: `${lastX}%`, top: `${lastY}%` };
  return (
    <Plate
      fig="01"
      caption="series + latest point"
      label="Illustration: a line series and a dashed second series over bars, ending at a highlighted latest point."
    >
      <div className="absolute inset-x-1 top-3 bottom-1 border-b border-border-strong">
        {[25, 50, 75].map((y) => (
          <div
            key={y}
            className="absolute inset-x-0 border-t border-dashed border-border"
            style={{ top: `${y}%` }}
          />
        ))}
        <div className="absolute inset-0 grid grid-cols-12 items-end">
          {BARS.map((h, i) => (
            <div key={i} className="flex h-full items-end justify-center">
              <div className="w-[42%] rounded-t-[2px] bg-fg/10" style={{ height: `${h}%` }} />
            </div>
          ))}
        </div>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          <polyline
            points={points(SERIES_B)}
            fill="none"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
            className="stroke-fg-tertiary"
          />
          <polyline
            points={points(SERIES_A)}
            fill="none"
            strokeWidth="2"
            strokeLinejoin="miter"
            vectorEffect="non-scaling-stroke"
            className="stroke-accent"
          />
        </svg>
        <div
          className="absolute bottom-0 border-l border-dashed border-accent/50"
          style={{ left: `${lastX}%`, top: `${lastY}%` }}
        />
        <div
          className="absolute size-6 -translate-x-1/2 -translate-y-1/2 rounded-[4px] bg-accent/20"
          style={at}
        />
        <div
          className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-[2px] bg-accent"
          style={at}
        />
      </div>
    </Plate>
  );
}

/* ----------------------------------------------------------------- Storage */

const SHELVES: readonly { prefix: string; objects: number; highlight?: number }[] = [
  { prefix: 'avatars/', objects: 6 },
  { prefix: 'posts/', objects: 8, highlight: 2 },
  { prefix: 'docs/', objects: 4 },
  { prefix: 'backups/', objects: 2 },
];

function StoragePlate() {
  return (
    <Plate
      fig="02"
      caption="bucket / prefix / object"
      label="Illustration: the bucket studenthub holding three key prefixes of objects; the object posts/123/photo.jpg is highlighted."
    >
      <div className="flex h-full flex-col justify-center">
        <p className="font-mono text-[11px] leading-none text-fg-secondary">
          <span className="text-fg-tertiary">s3://</span>
          <span className="text-fg">studenthub</span>
        </p>
        <div className="mt-2.5 flex flex-col gap-2 rounded-b-xl border-x-2 border-b-2 border-border-strong px-3 pt-3 pb-3">
          {SHELVES.map((shelf) => (
            <div
              key={shelf.prefix}
              className="flex items-center gap-3 border-b border-dashed border-border pb-2 last:border-b-0 last:pb-0"
            >
              <span className="w-16 shrink-0 font-mono text-[11px] leading-none text-fg-tertiary">
                {shelf.prefix}
              </span>
              <span className="flex min-w-0 gap-1 overflow-hidden sm:gap-1.5">
                {Array.from({ length: shelf.objects }, (_, i) => (
                  <span
                    key={i}
                    className={cn(
                      'size-2.5 shrink-0 rounded-[2px] sm:size-3',
                      i === shelf.highlight ? 'bg-accent' : 'border border-border-strong bg-fg/5',
                    )}
                  />
                ))}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-2.5 truncate font-mono text-[11px] leading-none text-fg-secondary">
          posts <span className="text-fg-tertiary">/</span> 123{' '}
          <span className="text-fg-tertiary">/</span>{' '}
          <span className="text-accent-text">photo.jpg</span>
          <span className="hidden text-fg-tertiary sm:inline"> · intent social-feed</span>
        </p>
      </div>
    </Plate>
  );
}

/* -------------------------------------------------------------------- Nano */

const TIERS: readonly { name: string; width: string }[] = [
  { name: 'algorithms', width: '44%' },
  { name: 'specialists', width: '58%' },
  { name: 'knowledge', width: '72%' },
  { name: 'compact models', width: '86%' },
];

function Hexagon({ core }: { core: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3 shrink-0">
      <path
        d="M12 2.5 20.2 7.25v9.5L12 21.5 3.8 16.75v-9.5Z"
        fill="none"
        strokeWidth="2.5"
        strokeLinejoin="miter"
        className={core ? 'stroke-accent' : 'stroke-fg-tertiary'}
      />
      {core ? <rect x="9.5" y="9.5" width="5" height="5" rx="1" className="fill-accent" /> : null}
    </svg>
  );
}

function NanoPlate() {
  return (
    <Plate
      fig="03"
      caption="cheapest path first"
      label="Illustration: a request climbs a cost ladder of algorithms, specialists, knowledge and compact models. 'What is 17% of 2450?' is answered at the first rung by an algorithm: 416.5."
    >
      <div className="flex h-full flex-col">
        <p className="truncate font-mono text-[11px] leading-none text-fg">
          <span className="text-fg-tertiary">run </span>"What is 17% of 2450?"
        </p>
        <ol className="mt-3 flex flex-1 flex-col justify-end gap-1.5">
          {TIERS.map((tier, i) => (
            <li key={tier.name} className="flex items-center gap-3">
              <span
                className={cn(
                  'flex h-6 shrink-0 items-center gap-2 rounded-[4px] border px-2 font-mono text-[11px] leading-none',
                  i === 0
                    ? 'border-accent bg-accent-soft text-fg'
                    : 'border-dashed border-border-strong text-fg-tertiary',
                )}
                style={{ width: tier.width }}
              >
                <Hexagon core={i === 0} />
                <span className="truncate">
                  {i + 1} {tier.name}
                </span>
              </span>
              {i === 0 ? (
                <span className="truncate font-mono text-[11px] leading-none text-fg">
                  416.5
                  <span className="hidden text-fg-tertiary sm:inline"> · algorithmic</span>
                </span>
              ) : null}
            </li>
          ))}
        </ol>
        <p className="mt-2.5 flex justify-between font-mono text-[10px] leading-none text-fg-tertiary">
          <span>cheapest</span>
          <span>cost →</span>
        </p>
      </div>
    </Plate>
  );
}

/* ---------------------------------------------------------------- Terminal */

const DIAGNOSE_STEPS = ['dns', 'tcp', 'ssh server', 'host key', 'auth methods'];

function TerminalPlate() {
  return (
    <Plate
      fig="04"
      caption="sample session"
      label="Sample session: the command jafari diagnose prod checks DNS, TCP, the SSH server, the host key and the auth methods without logging in, then waits at the prompt."
    >
      <div className="flex h-full flex-col overflow-hidden rounded-md border border-border-strong bg-bg">
        <div className="flex-1 space-y-1.5 px-3 py-2.5 font-mono text-[11.5px] leading-[1.45]">
          <p className="truncate text-fg">
            <span className="text-fg-tertiary">~ $ </span>jafari diagnose prod
          </p>
          <p className="flex flex-wrap gap-x-3 gap-y-0.5 text-fg-secondary">
            {DIAGNOSE_STEPS.map((step) => (
              <span key={step} className="inline-flex items-center gap-1 whitespace-nowrap">
                <Check aria-hidden="true" className="size-3 text-success-text" strokeWidth={2.5} />
                {step}
              </span>
            ))}
          </p>
          <p className="truncate text-fg-tertiary"># checked without logging in</p>
          <p className="flex items-center text-fg">
            <span className="text-fg-tertiary">~ $&nbsp;</span>
            <span className="inline-block h-[1.15em] w-[0.6em] bg-accent" />
          </p>
        </div>
        <div className="flex h-6 shrink-0 items-center gap-3 border-t border-border bg-bg-subtle px-3 font-mono text-[10px] leading-none text-fg-tertiary">
          <span className="inline-flex items-center gap-1.5 text-fg-secondary">
            <span className="size-1.5 rounded-full bg-success" />
            deploy@prod
          </span>
          <span className="inline-flex items-center gap-1">
            CPU
            <svg viewBox="0 0 18 8" aria-hidden="true" className="h-2 w-[18px]">
              <polyline
                points="0,7 4,5 8,6 12,3 18,1"
                fill="none"
                strokeWidth="1.25"
                className="stroke-fg-secondary"
              />
            </svg>
            34 %
          </span>
          <span className="ml-auto hidden sm:inline">UTF-8 · bash</span>
        </div>
      </div>
    </Plate>
  );
}

const PLATES: Record<ProductId, () => ReactNode> = {
  charts: ChartsPlate,
  storage: StoragePlate,
  nano: NanoPlate,
  terminal: TerminalPlate,
};

export function ProductPlate({ product }: { product: ProductId }) {
  const Component = PLATES[product];
  return <Component />;
}
