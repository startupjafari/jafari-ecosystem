/**
 * @jafari/animations — the JAFARI motion system.
 *
 * - Motion tokens (re-exported from @jafari/design-tokens) and small helpers.
 * - `useReducedMotion`, `useInView`: SSR-safe hooks.
 * - `Reveal`: scroll reveal that never hides content before hydration.
 * - `motion.css` (loaded by @jafari/design-system/styles.css): keyframes and
 *   `jf-*` utilities, all disabled under `prefers-reduced-motion: reduce`.
 *
 * No animation library. See README.md.
 */
export {
  motion,
  duration,
  easing,
  durationVar,
  easingVar,
  transition,
  stagger,
  STAGGER_STEP,
  type MotionDuration,
  type MotionEasing,
} from './tokens';
export { useReducedMotion, prefersReducedMotion, REDUCED_MOTION_QUERY } from './use-reduced-motion';
export { useInView, type UseInViewOptions } from './use-in-view';
export { Reveal, type RevealProps, type RevealVariant } from './reveal';
