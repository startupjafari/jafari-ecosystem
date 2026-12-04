import { prefersReducedMotion } from './prefers';

/**
 * Declarative reveal system, driven by one shared IntersectionObserver.
 *
 *   <div data-reveal>…</div>                      fade-up (default)
 *   <div data-reveal="mask|scale|blur|fade|left|right|words">…</div>
 *   <ul data-reveal-stagger>…</ul>                  children reveal one after another
 *   <ul data-reveal-stagger="mask">…</ul>           …with a variant for the children
 *   style={{ '--reveal-delay': '120ms' }}           extra delay for one element
 *
 * Content is visible in the server HTML and without JavaScript. Hiding only starts once
 * `html.motion-ready` is set here, and only for elements that are still below the fold, so
 * nothing the visitor has already seen disappears. Revealed elements get `data-revealed`
 * (`="in"` when they animate in, empty when they were already on screen).
 *
 * Loops (beams, pulses) pause off-screen: put `data-loop` on their container; it gets
 * `data-inview` while visible, and the CSS pauses every animation inside it otherwise.
 */
const SELECTOR = '[data-reveal],[data-reveal-stagger]';
let observer: IntersectionObserver | undefined;
let loops: IntersectionObserver | undefined;
let mutations: MutationObserver | undefined;
let users = 0;

function reveal(el: Element, animate = false) {
  el.setAttribute('data-revealed', animate ? 'in' : '');
  observer?.unobserve(el);
}

function indexChildren(el: Element) {
  if (!el.hasAttribute('data-reveal-stagger')) return;
  let i = 0;
  for (const child of el.children)
    if (!(child as HTMLElement).style.getPropertyValue('--reveal-i'))
      (child as HTMLElement).style.setProperty('--reveal-i', String(i++));
}

function track(root: ParentNode) {
  const found = [
    ...(root instanceof Element && root.matches(SELECTOR) ? [root] : []),
    ...root.querySelectorAll(SELECTOR),
  ];
  const fold = innerHeight;
  for (const el of found) {
    if (el.hasAttribute('data-revealed') || el.hasAttribute('data-reveal-tracked')) continue;
    el.setAttribute('data-reveal-tracked', '');
    indexChildren(el);
    // Already on screen (or above it) at start: show as is, without animating it away first.
    if (!observer || el.getBoundingClientRect().top < fold * 0.92) reveal(el);
    else observer.observe(el);
  }
  if (loops) {
    if (root instanceof Element && root.matches('[data-loop]')) loops.observe(root);
    root.querySelectorAll('[data-loop]').forEach((el) => loops!.observe(el));
  }
}

/** Start the reveal system (idempotent; returns a cleanup). Called once by `MotionSetup`. */
export function initReveal(): () => void {
  users++;
  if (users > 1) return release;
  const html = document.documentElement;
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    track(document);
    return release;
  }
  observer = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && reveal(e.target, true)),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.01 },
  );
  loops = new IntersectionObserver((entries) =>
    entries.forEach((e) => e.target.toggleAttribute('data-inview', e.isIntersecting)),
  );
  track(document);
  html.classList.add('motion-ready');
  // Elements rendered later (lazy demos, state changes) join automatically.
  mutations = new MutationObserver((records) => {
    for (const r of records) for (const n of r.addedNodes) if (n instanceof Element) track(n);
  });
  mutations.observe(document.body, { childList: true, subtree: true });
  return release;
}

function release() {
  users = Math.max(0, users - 1);
  if (users) return;
  observer?.disconnect();
  loops?.disconnect();
  mutations?.disconnect();
  observer = loops = undefined;
  mutations = undefined;
  document.documentElement.classList.remove('motion-ready');
  document
    .querySelectorAll('[data-reveal-tracked]')
    .forEach((el) => el.removeAttribute('data-reveal-tracked'));
}

/** Reveal an element (and its stagger children) right away, e.g. when it is shown by a tab. */
export function revealNow(el: Element | null) {
  if (el) reveal(el, !!observer);
}
