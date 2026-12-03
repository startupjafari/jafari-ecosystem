import '@testing-library/jest-dom/vitest';
import { act, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Reveal } from './reveal';

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  readonly callback: IntersectionObserverCallback;
  readonly targets = new Set<Element>();
  disconnected = false;
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.instances.push(this);
  }
  observe(target: Element) {
    this.targets.add(target);
  }
  unobserve(target: Element) {
    this.targets.delete(target);
  }
  disconnect() {
    this.disconnected = true;
    this.targets.clear();
  }
  takeRecords() {
    return [];
  }
  report(target: Element, isIntersecting: boolean) {
    this.callback(
      [{ target, isIntersecting } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
}

function placeBelowTheFold() {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    top: window.innerHeight + 400,
    bottom: window.innerHeight + 600,
    left: 0,
    right: 100,
    width: 100,
    height: 200,
    x: 0,
    y: window.innerHeight + 400,
    toJSON: () => ({}),
  });
}

function prefersReducedMotion(reduce: boolean) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: query === '(prefers-reduced-motion: reduce)' ? reduce : false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  MockIntersectionObserver.instances = [];
});

describe('Reveal — server output', () => {
  it('puts the content in the server HTML in its final, visible state', () => {
    const html = renderToString(
      <Reveal as="section" delay={120} className="grid" id="features">
        <h2>Features</h2>
        <p>Readable without JavaScript.</p>
      </Reveal>,
    );
    expect(html).toContain('<h2>Features</h2>');
    expect(html).toContain('<p>Readable without JavaScript.</p>');
    expect(html).toMatch(/^<section /);
    expect(html).toContain('class="jf-reveal grid"');
    expect(html).toContain('id="features"');
    expect(html).toContain('--jf-reveal-delay:120ms');
    // Nothing that hides it: no reveal state, no opacity, no hidden attribute.
    expect(html).not.toMatch(/data-reveal="/);
    expect(html).not.toMatch(/opacity|visibility|hidden/);
  });

  it('defaults to a div with the fade-up variant', () => {
    const html = renderToString(<Reveal>Text</Reveal>);
    expect(html).toBe('<div class="jf-reveal" data-reveal-variant="fade-up">Text</div>');
  });
});

describe('Reveal — client', () => {
  it('leaves content that is already on screen untouched', () => {
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    render(<Reveal data-testid="r">Visible</Reveal>);
    expect(screen.getByTestId('r')).not.toHaveAttribute('data-reveal');
    expect(MockIntersectionObserver.instances).toHaveLength(0);
  });

  it('prepares only below-the-fold content and reveals it once in view', () => {
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    prefersReducedMotion(false);
    placeBelowTheFold();
    render(<Reveal data-testid="r">Later</Reveal>);
    const element = screen.getByTestId('r');
    expect(element).toHaveAttribute('data-reveal', 'pending');

    const observer = MockIntersectionObserver.instances[0]!;
    act(() => observer.report(element, true));
    expect(element).toHaveAttribute('data-reveal', 'in');
    expect(observer.disconnected).toBe(true);
  });

  it('never hides anything under prefers-reduced-motion', () => {
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    prefersReducedMotion(true);
    placeBelowTheFold();
    render(<Reveal data-testid="r">Calm</Reveal>);
    expect(screen.getByTestId('r')).not.toHaveAttribute('data-reveal');
  });

  it('does nothing without IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    placeBelowTheFold();
    render(<Reveal data-testid="r">Old browser</Reveal>);
    expect(screen.getByTestId('r')).not.toHaveAttribute('data-reveal');
  });

  it('does not leave a pending element hidden after unmount', () => {
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    prefersReducedMotion(false);
    placeBelowTheFold();
    const { unmount } = render(<Reveal data-testid="r">Bye</Reveal>);
    const element = screen.getByTestId('r');
    expect(element).toHaveAttribute('data-reveal', 'pending');
    unmount();
    expect(element).not.toHaveAttribute('data-reveal');
  });
});
