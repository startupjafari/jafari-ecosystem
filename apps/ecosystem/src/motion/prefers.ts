import { useSyncExternalStore } from 'react';

/** Media queries the motion system reacts to. */
export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
export const FINE_POINTER = '(hover: hover) and (pointer: fine)';

const canMatch = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function';

/** True when the visitor asked for reduced motion. Always false on the server. */
export function prefersReducedMotion(): boolean {
  return canMatch() && matchMedia(REDUCED_MOTION).matches;
}

/** True for a mouse or trackpad: pointer effects (spotlight, magnetic, tilt) only run then. */
export function hasFinePointer(): boolean {
  return canMatch() && matchMedia(FINE_POINTER).matches;
}

function subscribeTo(query: string) {
  return (listener: () => void) => {
    if (!canMatch()) return () => {};
    const mq = matchMedia(query);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  };
}
const subscribeReduced = subscribeTo(REDUCED_MOTION);

/**
 * Live `prefers-reduced-motion: reduce` value. Server render and hydration assume `false`
 * (no motion-dependent markup differences), then the real value is used.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReduced, prefersReducedMotion, () => false);
}
