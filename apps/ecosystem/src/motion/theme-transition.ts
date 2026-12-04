import { prefersReducedMotion } from './prefers';

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

/**
 * Switch the colour theme with a circular reveal that grows from `origin` (usually the
 * toggle that was pressed). `apply` must update the DOM synchronously (set `data-theme`).
 * Falls back to an instant change without the View Transitions API or under reduced motion.
 */
export function transitionTheme(apply: () => void, origin?: Element | null) {
  const doc = document as ViewTransitionDocument;
  if (!doc.startViewTransition || prefersReducedMotion()) {
    apply();
    return;
  }
  const r = origin?.getBoundingClientRect();
  const x = r ? r.left + r.width / 2 : innerWidth - 80;
  const y = r ? r.top + r.height / 2 : 32;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const html = document.documentElement;
  html.classList.add('theme-transition');
  const vt = doc.startViewTransition(apply);
  vt.ready
    .then(() =>
      html.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        {
          duration: 560,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      ),
    )
    .catch(() => {});
  vt.finished.finally(() => html.classList.remove('theme-transition')).catch(() => {});
}
