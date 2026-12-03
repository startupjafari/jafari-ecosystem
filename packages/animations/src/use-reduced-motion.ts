import { useSyncExternalStore } from 'react';

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function mediaQuery(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
  return window.matchMedia(REDUCED_MOTION_QUERY);
}

function subscribe(onChange: () => void): () => void {
  const query = mediaQuery();
  if (!query) return () => {};
  if (typeof query.addEventListener === 'function') {
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }
  // Safari < 14
  query.addListener(onChange);
  return () => query.removeListener(onChange);
}

/** Non-reactive check, for use inside effects and event handlers. */
export function prefersReducedMotion(): boolean {
  return mediaQuery()?.matches ?? false;
}

/**
 * Motion is opt-in: on the server and during hydration nothing is known about
 * the visitor, so the hook reports `true` (reduce) until the client has read
 * the media query. Effects that start JS animations therefore never run a
 * frame of motion for someone who asked for less.
 */
const getServerSnapshot = (): boolean => true;

/**
 * `true` when the visitor asked for reduced motion. Live: follows changes of
 * the OS setting. SSR-safe (see `getServerSnapshot`).
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, getServerSnapshot);
}
