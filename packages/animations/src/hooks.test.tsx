import '@testing-library/jest-dom/vitest';
import { act, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { motion as tokenMotion } from '@jafari/design-tokens';
import { duration, easing, motion, stagger, transition } from './tokens';
import { useInView, type UseInViewOptions } from './use-in-view';
import { useReducedMotion } from './use-reduced-motion';

function ReducedMotionProbe() {
  return <p>{useReducedMotion() ? 'reduce' : 'animate'}</p>;
}

function InViewProbe(options: UseInViewOptions) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, options);
  return (
    <div ref={ref} data-testid="target">
      {inView ? 'in view' : 'out of view'}
    </div>
  );
}

/** matchMedia whose "reduce" answer can be flipped, with change events. */
function controllableReducedMotion(initial: boolean) {
  let matches = initial;
  const listeners = new Set<() => void>();
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        get matches() {
          return query === '(prefers-reduced-motion: reduce)' ? matches : false;
        },
        media: query,
        onchange: null,
        addListener: (fn: () => void) => listeners.add(fn),
        removeListener: (fn: () => void) => listeners.delete(fn),
        addEventListener: (_: string, fn: () => void) => listeners.add(fn),
        removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList,
  );
  return (next: boolean) => {
    matches = next;
    for (const fn of listeners) fn();
  };
}

class MockIntersectionObserver {
  static last: MockIntersectionObserver | null = null;
  readonly callback: IntersectionObserverCallback;
  readonly options: IntersectionObserverInit | undefined;
  disconnected = false;
  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.callback = callback;
    this.options = options;
    MockIntersectionObserver.last = this;
  }
  observe() {}
  unobserve() {}
  disconnect() {
    this.disconnected = true;
  }
  takeRecords() {
    return [];
  }
  report(isIntersecting: boolean) {
    this.callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  MockIntersectionObserver.last = null;
});

describe('useReducedMotion', () => {
  it('is SSR-safe and assumes reduced motion on the server', () => {
    expect(renderToString(<ReducedMotionProbe />)).toBe('<p>reduce</p>');
  });

  it('reads the media query on the client and follows changes', () => {
    const setReduce = controllableReducedMotion(false);
    render(<ReducedMotionProbe />);
    expect(screen.getByText('animate')).toBeInTheDocument();
    act(() => setReduce(true));
    expect(screen.getByText('reduce')).toBeInTheDocument();
  });
});

describe('useInView', () => {
  it('renders the initial value on the server', () => {
    expect(renderToString(<InViewProbe />)).toContain('out of view');
    expect(renderToString(<InViewProbe initial />)).toContain('in view');
  });

  it('follows the IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    render(<InViewProbe rootMargin="0px 0px -10% 0px" threshold={[0, 0.5]} />);
    const observer = MockIntersectionObserver.last!;
    expect(observer.options).toEqual({ rootMargin: '0px 0px -10% 0px', threshold: [0, 0.5] });
    act(() => observer.report(true));
    expect(screen.getByTestId('target')).toHaveTextContent('in view');
    act(() => observer.report(false));
    expect(screen.getByTestId('target')).toHaveTextContent('out of view');
  });

  it('stops observing after the first hit with `once`', () => {
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    render(<InViewProbe once />);
    const observer = MockIntersectionObserver.last!;
    act(() => observer.report(true));
    expect(observer.disconnected).toBe(true);
    expect(screen.getByTestId('target')).toHaveTextContent('in view');
  });
});

describe('motion tokens', () => {
  it('re-exports the design tokens unchanged', () => {
    expect(motion).toBe(tokenMotion);
    expect(duration.base).toBe(220);
    expect(easing.standard).toBe('cubic-bezier(0.2, 0, 0, 1)');
  });

  it('builds token-based transitions and capped stagger delays', () => {
    expect(transition(['opacity', 'transform'], 'fast')).toBe(
      'opacity var(--jf-duration-fast) var(--jf-ease-standard), transform var(--jf-duration-fast) var(--jf-ease-standard)',
    );
    expect(transition('opacity')).toBe('opacity var(--jf-duration-base) var(--jf-ease-standard)');
    expect(stagger(0)).toBe(0);
    expect(stagger(3)).toBe(180);
    expect(stagger(50)).toBe(480);
    expect(stagger(2, 100)).toBe(200);
  });
});
