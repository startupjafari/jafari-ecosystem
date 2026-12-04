import { useEffect } from 'react';
import { initReveal } from './reveal';
import { initPointer } from './pointer';

/**
 * Cross-document view transitions: the hero block (`data-vt="hero"`) has its own transition
 * group. When the page is left from further down, that hero is off-screen, and its snapshot
 * would flash over the visible content while it fades. Un-name it then, so only what the
 * visitor sees cross-fades. Names come back when the page returns from the back/forward cache.
 */
function initHeroSwap() {
  const named: HTMLElement[] = [];
  const reset = () => {
    for (const el of named.splice(0)) el.style.viewTransitionName = '';
  };
  const onSwap = (event: Event) => {
    if (!(event as Event & { viewTransition?: unknown }).viewTransition) return;
    for (const el of document.querySelectorAll<HTMLElement>('[data-vt="hero"]')) {
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) continue;
      el.style.viewTransitionName = 'none';
      named.push(el);
    }
  };
  addEventListener('pageswap', onSwap);
  addEventListener('pageshow', reset);
  return () => {
    removeEventListener('pageswap', onSwap);
    removeEventListener('pageshow', reset);
    reset();
  };
}

/**
 * Mount once per page (App does). Starts the shared reveal observer and the delegated
 * pointer effects, and marks `<html>` with `motion-ready` once hiding-before-reveal is safe.
 */
export function MotionSetup() {
  useEffect(() => {
    const stopReveal = initReveal();
    const stopPointer = initPointer();
    const stopHeroSwap = initHeroSwap();
    return () => {
      stopReveal();
      stopPointer();
      stopHeroSwap();
    };
  }, []);
  return null;
}
