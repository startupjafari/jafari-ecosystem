import { useSyncExternalStore } from 'react';

const THRESHOLD = 4;

function subscribe(onChange: () => void): () => void {
  window.addEventListener('scroll', onChange, { passive: true });
  return () => window.removeEventListener('scroll', onChange);
}

const getSnapshot = (): boolean => window.scrollY > THRESHOLD;
const getServerSnapshot = (): boolean => false;

/** `true` once the page is scrolled away from the top. `false` on the server. */
export function useScrolled(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
