import '@testing-library/jest-dom/vitest';
import { act, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProductSubnav } from './product-subnav';

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  readonly callback: IntersectionObserverCallback;
  readonly targets = new Set<Element>();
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

afterEach(() => {
  vi.unstubAllGlobals();
  MockIntersectionObserver.instances = [];
});

describe('ProductSubnav', () => {
  it('is a labelled navigation with the product lockup and default sections', () => {
    render(<ProductSubnav product="charts" currentPath="/" />);
    const nav = screen.getByRole('navigation', { name: 'JAFARI Charts sections' });
    expect(within(nav).getByRole('link', { name: 'JAFARI Charts' })).toHaveAttribute(
      'href',
      'https://charts.jafari.tech/',
    );
    expect(
      within(nav)
        .getAllByRole('link')
        .slice(1, 4)
        .map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['Features', '/#features'],
      ['Examples', '/#examples'],
      ['Documentation', '/#docs'],
    ]);
  });

  it('links GitHub externally: new tab, rel noopener, announced', () => {
    render(<ProductSubnav product="storage" />);
    const github = screen.getByRole('link', { name: /GitHub/ });
    expect(github).toHaveAttribute('href', 'https://github.com/startupjafari/jafari-storage');
    expect(github).toHaveAttribute('target', '_blank');
    expect(github.getAttribute('rel')).toMatch(/\bnoopener\b/);
    expect(github).toHaveAccessibleName(/^GitHub\s*\(opens in a new tab\)$/);
  });

  it('accepts custom sections and repository', () => {
    render(
      <ProductSubnav
        product="nano"
        items={[{ label: 'Pipeline', href: '/#pipeline' }]}
        github="https://github.com/startupjafari/jafari-nano/tree/main/docs"
      />,
    );
    expect(screen.getByRole('link', { name: 'Pipeline' })).toHaveAttribute('href', '/#pipeline');
    expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/startupjafari/jafari-nano/tree/main/docs',
    );
  });

  it('highlights the section in view (IntersectionObserver)', () => {
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    document.body.insertAdjacentHTML(
      'beforeend',
      '<section id="features"></section><section id="examples"></section>',
    );
    try {
      render(<ProductSubnav product="terminal" currentPath="/" />);
      const observer = MockIntersectionObserver.instances.at(-1);
      expect(observer?.targets.size).toBe(2);
      const features = screen.getByRole('link', { name: 'Features' });
      const examples = screen.getByRole('link', { name: 'Examples' });
      expect(features).not.toHaveAttribute('aria-current');

      act(() => observer?.report(document.getElementById('examples')!, true));
      expect(examples).toHaveAttribute('aria-current', 'true');
      expect(features).not.toHaveAttribute('aria-current');

      // The tail of "features" still in the band does not steal the highlight.
      act(() => observer?.report(document.getElementById('features')!, true));
      expect(examples).toHaveAttribute('aria-current', 'true');
      expect(features).not.toHaveAttribute('aria-current');

      // Scrolling back up: only "features" left in the band.
      act(() => observer?.report(document.getElementById('examples')!, false));
      expect(features).toHaveAttribute('aria-current', 'true');
      expect(examples).not.toHaveAttribute('aria-current');

      act(() => observer?.report(document.getElementById('features')!, false));
      expect(features).not.toHaveAttribute('aria-current');
      expect(examples).not.toHaveAttribute('aria-current');
    } finally {
      document.getElementById('features')?.remove();
      document.getElementById('examples')?.remove();
    }
  });
});
