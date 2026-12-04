import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SplitText } from './SplitText';
import { initReveal } from './reveal';
import { transitionTheme } from './theme-transition';

afterEach(() => {
  document.documentElement.className = '';
  vi.restoreAllMocks();
});

describe('SplitText', () => {
  it('gives assistive technology the full text once and never splits a word', () => {
    const text = 'Батыл құрыңыз. Бақылау — сізде';
    render(<SplitText as="h1" text={text} />);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveAccessibleName(text);
    const visual = heading.querySelector('[aria-hidden="true"]')!;
    const words = [...visual.querySelectorAll('.kinetic-word')].map((w) => w.textContent);
    expect(words).toEqual(['Батыл', 'құрыңыз.', 'Бақылау', '—', 'сізде']);
    expect(visual.textContent).toBe(text);
  });

  it('keeps no-break-space groups together and numbers words across lines', () => {
    render(<SplitText as="h2" lines={['4 products', 'one system']} trigger="reveal" />);
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveAttribute('data-reveal', 'words');
    const spans = [...heading.querySelectorAll<HTMLElement>('.kinetic-word > span')];
    expect(spans.map((s) => s.textContent)).toEqual(['4 products', 'one', 'system']);
    expect(spans.map((s) => s.style.getPropertyValue('--i'))).toEqual(['0', '1', '2']);
    expect(heading.querySelectorAll('.kinetic-line')).toHaveLength(2);
  });
});

describe('reveal system', () => {
  it('reveals on-screen content immediately and marks the document ready', () => {
    document.body.innerHTML =
      '<div data-reveal>a</div><ul data-reveal-stagger><li></li><li></li></ul>';
    const stop = initReveal();
    expect(document.documentElement).toHaveClass('motion-ready');
    // jsdom has no layout: everything counts as on screen, so nothing is left hidden.
    document.querySelectorAll('[data-reveal],[data-reveal-stagger]').forEach((el) => {
      expect(el).toHaveAttribute('data-revealed', '');
    });
    const items = document.querySelectorAll<HTMLElement>('li');
    expect(items[1]!.style.getPropertyValue('--reveal-i')).toBe('1');
    stop();
    expect(document.documentElement).not.toHaveClass('motion-ready');
    document.body.innerHTML = '';
  });

  it('never hides anything under reduced motion', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query.includes('reduce'),
          media: query,
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
    document.body.innerHTML = '<div data-reveal>a</div>';
    const stop = initReveal();
    expect(document.documentElement).not.toHaveClass('motion-ready');
    expect(document.querySelector('[data-reveal]')).toHaveAttribute('data-revealed', '');
    stop();
    document.body.innerHTML = '';
  });
});

describe('theme transition', () => {
  it('applies the change directly without the View Transitions API', () => {
    const apply = vi.fn(() => {
      document.documentElement.dataset.theme = 'light';
    });
    transitionTheme(apply, null);
    expect(apply).toHaveBeenCalledOnce();
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});
