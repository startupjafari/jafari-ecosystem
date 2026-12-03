import { cn } from '@jafari/design-system';
import { CPU_SPARK, SPARK_SLOTS, TONE_TEXT, type Metric } from './metrics';

const W = 32;
const H = 12;

/** The CPU chip's mini line: the last minute of samples, newest at the right. */
export function Sparkline({
  values = CPU_SPARK,
  className,
}: {
  values?: readonly number[];
  className?: string;
}) {
  const step = W / (SPARK_SLOTS - 1);
  const points = values
    .map(
      (v, i) =>
        `${(i * step).toFixed(1)},${(H - 1 - (Math.min(100, Math.max(0, v)) / 100) * (H - 2)).toFixed(1)}`,
    )
    .join(' ');
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${W} ${H}`}
      className={cn('h-3 w-8 shrink-0 overflow-visible', className)}
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** What a chip shows: label, value in its threshold colour, sparkline for CPU. */
export function ChipBody({ metric }: { metric: Metric }) {
  return (
    <>
      {/* The space keeps "RAM 61%" two words for screen readers; flex hides it. */}
      {metric.label ? <span className="text-fg-secondary">{metric.label}</span> : null}{' '}
      <span className={cn('font-medium', TONE_TEXT[metric.tone])}>{metric.value}</span>
      {metric.id === 'cpu' ? <Sparkline className={TONE_TEXT[metric.tone]} /> : null}
    </>
  );
}

export const CHIP_BOX =
  'inline-flex h-6 shrink-0 items-center gap-1 rounded-sm px-2 whitespace-nowrap tnum';
