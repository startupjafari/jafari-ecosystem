import { hasFinePointer, prefersReducedMotion } from './prefers';

/**
 * Pointer micro-interactions by attribute, through one delegated listener:
 *
 *   data-spotlight   sets --mx / --my (px, relative to the element) while hovered;
 *                    the `.spotlight` CSS draws a soft light and a lit hairline border from them
 *   data-magnetic    moves the element up to --magnetic-pull (default 6px) toward the pointer
 *   data-tilt        tilts the element up to --tilt-max (default 3deg) around its centre
 *
 * Runs only for fine pointers (mouse/trackpad) and without reduced motion. Writes happen in
 * one requestAnimationFrame per pointer move; nothing runs while the pointer is still.
 */
const SELECTOR = '[data-spotlight],[data-magnetic],[data-tilt]';
let active: HTMLElement[] = [];
let frame = 0;
let last: PointerEvent | undefined;

function apply() {
  frame = 0;
  const e = last;
  if (!e) return;
  for (const el of active) {
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (el.hasAttribute('data-spotlight')) {
      el.style.setProperty('--mx', `${x.toFixed(1)}px`);
      el.style.setProperty('--my', `${y.toFixed(1)}px`);
    }
    const nx = (x / r.width) * 2 - 1;
    const ny = (y / r.height) * 2 - 1;
    if (el.hasAttribute('data-magnetic')) {
      el.style.setProperty('--magnetic-x', nx.toFixed(3));
      el.style.setProperty('--magnetic-y', ny.toFixed(3));
    }
    if (el.hasAttribute('data-tilt')) {
      el.style.setProperty('--tilt-x', (-ny).toFixed(3));
      el.style.setProperty('--tilt-y', nx.toFixed(3));
    }
  }
}

function onMove(e: PointerEvent) {
  if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
  const target = e.target instanceof Element ? e.target : null;
  const chain: HTMLElement[] = [];
  for (let el = target?.closest<HTMLElement>(SELECTOR); el;) {
    chain.push(el);
    el = el.parentElement?.closest<HTMLElement>(SELECTOR) ?? null;
  }
  for (const el of active) if (!chain.includes(el)) leave(el);
  for (const el of chain) el.setAttribute('data-pointer', '');
  active = chain;
  last = e;
  if (chain.length && !frame) frame = requestAnimationFrame(apply);
}

function leave(el: HTMLElement) {
  el.removeAttribute('data-pointer');
  for (const p of ['--magnetic-x', '--magnetic-y', '--tilt-x', '--tilt-y'])
    el.style.removeProperty(p);
}

function onLeaveDocument() {
  active.forEach(leave);
  active = [];
}

/** Start pointer effects (returns a cleanup). Called once by `MotionSetup`. */
export function initPointer(): () => void {
  if (!hasFinePointer() || prefersReducedMotion()) return () => {};
  document.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeaveDocument);
  return () => {
    document.removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeaveDocument);
    cancelAnimationFrame(frame);
    onLeaveDocument();
  };
}
