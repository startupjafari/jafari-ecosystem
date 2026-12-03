import { motion } from '@jafari/design-tokens';

/** Motion tokens, re-exported from the design tokens (single source of truth). */
export { motion };

export type MotionDuration = keyof typeof motion.duration;
export type MotionEasing = keyof typeof motion.easing;

/** Durations in milliseconds, for JS-driven motion (Web Animations API, timers). */
export const duration = motion.duration;

/** Easing curves as CSS `cubic-bezier()` strings. */
export const easing = motion.easing;

/**
 * The same tokens as CSS custom properties. Prefer these in styles: under
 * `prefers-reduced-motion: reduce` the duration variables collapse to 0ms.
 */
export const durationVar: Readonly<Record<MotionDuration, string>> = {
  instant: 'var(--jf-duration-instant)',
  fast: 'var(--jf-duration-fast)',
  base: 'var(--jf-duration-base)',
  slow: 'var(--jf-duration-slow)',
  slower: 'var(--jf-duration-slower)',
};

export const easingVar: Readonly<Record<MotionEasing, string>> = {
  standard: 'var(--jf-ease-standard)',
  emphasized: 'var(--jf-ease-emphasized)',
  exit: 'var(--jf-ease-exit)',
  linear: 'linear',
};

/**
 * CSS `transition` value built from tokens, e.g.
 * `transition(['opacity', 'transform'], 'base')` →
 * `opacity var(--jf-duration-base) var(--jf-ease-standard), transform …`.
 * Only animate `opacity` and `transform` on marketing pages.
 */
export function transition(
  properties: string | readonly string[],
  speed: MotionDuration = 'base',
  curve: MotionEasing = 'standard',
): string {
  const list = typeof properties === 'string' ? [properties] : properties;
  return list.map((property) => `${property} ${durationVar[speed]} ${easingVar[curve]}`).join(', ');
}

/** Default gap between items of a staggered group, in ms. */
export const STAGGER_STEP = 60;

/**
 * Delay (ms) for the `index`-th item of a staggered group. Capped so long
 * lists never make the last item wait noticeably.
 */
export function stagger(index: number, step: number = STAGGER_STEP, maxItems = 8): number {
  return Math.max(0, Math.min(index, maxItems)) * step;
}
