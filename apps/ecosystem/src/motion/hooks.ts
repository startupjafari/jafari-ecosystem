import { useEffect, useRef, useState, type RefObject } from 'react';
import { prefersReducedMotion } from './prefers';

/**
 * `true` once the element has entered the viewport (or immediately without
 * IntersectionObserver). With `once: false` it follows visibility, e.g. to pause loops.
 */
export function useInView<T extends Element>(
  ref: RefObject<T | null>,
  { once = true, rootMargin = '0px 0px -10% 0px' } = {},
): boolean {
  // Without IntersectionObserver (very old browsers) everything counts as visible.
  const [inView, setInView] = useState(
    () => typeof window !== 'undefined' && !('IntersectionObserver' in window),
  );
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        setInView(e.isIntersecting);
        if (e.isIntersecting && once) io.disconnect();
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, rootMargin]);
  return inView;
}

/**
 * Count a number up to `value` when the element scrolls into view.
 * The server HTML and the no-JS page show the final value; reduced motion skips the tween.
 * The element must contain only the formatted number as text.
 *
 *   const ref = useCountUp<HTMLSpanElement>(4, { format: (n) => String(Math.round(n)).padStart(2, '0') });
 *   <span ref={ref}>04</span>
 */
export function useCountUp<T extends HTMLElement>(
  value: number,
  {
    duration = 900,
    from = 0,
    format = (n: number) => String(Math.round(n)),
  }: { duration?: number; from?: number; format?: (n: number) => string } = {},
): RefObject<T | null> {
  const ref = useRef<T>(null);
  const formatRef = useRef(format);
  useEffect(() => {
    formatRef.current = format;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
    // Write into React's own text node, so later renders keep working.
    const node = el.firstChild;
    if (!(node instanceof Text)) return;
    const final = formatRef.current(value);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 4);
          node.nodeValue = p < 1 ? formatRef.current(from + (value - from) * eased) : final;
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    // Start below the fold only: a number already on screen is not reset.
    if (el.getBoundingClientRect().top > innerHeight) {
      node.nodeValue = formatRef.current(from);
      io.observe(el);
    }
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      node.nodeValue = final;
    };
  }, [value, duration, from]);
  return ref;
}

/**
 * Writes `--progress` (0 → 1) on the element while it travels through the viewport:
 * 0 when its top meets the viewport bottom, 1 when its bottom meets the viewport top.
 * Positions are measured on resize only; scrolling reads `scrollY` and nothing else, and the
 * listener is attached only while the element is near the viewport.
 * Prefer the CSS `[data-parallax]` / `animation-timeline: view()` utilities where they fit.
 */
export function useScrollProgress<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
    let top = 0;
    let height = 0;
    let raf = 0;
    const measure = () => {
      const r = el.getBoundingClientRect();
      top = r.top + scrollY;
      height = r.height;
      update();
    };
    const update = () => {
      raf = 0;
      const total = innerHeight + height;
      const p = Math.min(1, Math.max(0, (scrollY + innerHeight - top) / total));
      el.style.setProperty('--progress', p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) {
        measure();
        addEventListener('scroll', onScroll, { passive: true });
      } else removeEventListener('scroll', onScroll);
    });
    const ro = new ResizeObserver(measure);
    io.observe(el);
    ro.observe(document.body);
    return () => {
      io.disconnect();
      ro.disconnect();
      removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return ref;
}
