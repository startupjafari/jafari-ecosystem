import { useEffect, useState, type RefObject } from 'react';

export interface UseInViewOptions {
  /** Stop observing after the element has been in view once. Default false. */
  once?: boolean;
  /** IntersectionObserver rootMargin. Default `'0px'`. */
  rootMargin?: string;
  /** IntersectionObserver threshold(s). Default `0`. */
  threshold?: number | readonly number[];
  /**
   * Value returned on the server, before the observer reports, and in
   * environments without IntersectionObserver. Default false.
   */
  initial?: boolean;
}

/**
 * Whether `ref`'s element intersects the viewport. SSR-safe: renders `initial`
 * on the server and during hydration; the observer is created in an effect.
 *
 * Never use a `false` result to hide content that must be readable without
 * JavaScript — render it visible and only *enhance* when in view.
 */
export function useInView(
  ref: RefObject<Element | null>,
  { once = false, rootMargin = '0px', threshold = 0, initial = false }: UseInViewOptions = {},
): boolean {
  const [inView, setInView] = useState(initial);
  const thresholdKey = typeof threshold === 'number' ? String(threshold) : threshold.join(',');

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { rootMargin, threshold: thresholdKey.split(',').map(Number) },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, once, rootMargin, thresholdKey]);

  return inView;
}
