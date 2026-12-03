import {
  useEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { REDUCED_MOTION_QUERY } from './use-reduced-motion';

export type RevealVariant = 'fade-up' | 'fade-in' | 'scale-in';

export interface RevealProps extends HTMLAttributes<HTMLElement> {
  /** Element to render. An intrinsic tag (default `div`) or a component that forwards `ref`. */
  as?: ElementType;
  /** Delay before the entrance starts, in ms (use `stagger(i)` for groups). */
  delay?: number;
  /** Entrance style. Default `fade-up`. Only opacity and transform are animated. */
  variant?: RevealVariant;
  children?: ReactNode;
}

type RevealStyle = CSSProperties & { '--jf-reveal-delay'?: string };

/**
 * Scroll reveal that can never hide content by mistake.
 *
 * - The server HTML is the final, visible state: no inline opacity, no hidden
 *   class. Without JavaScript, or before hydration, the content simply shows.
 * - After hydration, an element is prepared for its entrance **only if it is
 *   still below the fold** — out of sight, so nothing the visitor can see ever
 *   disappears. When it scrolls into view it fades/slides in once.
 * - Under `prefers-reduced-motion: reduce` nothing is ever prepared.
 * - transform/opacity only: zero layout shift.
 *
 * State lives on `data-reveal` (`pending` → `in`), styled in motion.css.
 */
export function Reveal({
  as = 'div',
  delay = 0,
  variant = 'fade-up',
  className,
  style,
  children,
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia(REDUCED_MOTION_QUERY).matches
    ) {
      return;
    }
    // Already on screen (or above it): leave it exactly as rendered.
    if (element.getBoundingClientRect().top < window.innerHeight) return;

    element.dataset.reveal = 'pending';
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      element.dataset.reveal = 'in';
      observer.disconnect();
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      // Never leave an element hidden behind (unmount, StrictMode re-run).
      if (element.dataset.reveal === 'pending') delete element.dataset.reveal;
    };
  }, []);

  const revealStyle: RevealStyle | undefined =
    delay > 0 ? { ...style, '--jf-reveal-delay': `${Math.round(delay)}ms` } : style;

  const Tag = as;
  return (
    <Tag
      {...rest}
      ref={ref}
      className={className ? `jf-reveal ${className}` : 'jf-reveal'}
      data-reveal-variant={variant}
      style={revealStyle}
    >
      {children}
    </Tag>
  );
}
