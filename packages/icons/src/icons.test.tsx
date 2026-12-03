import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PRODUCT_IDS, PRODUCTS } from '@jafari/shared-utils';
import {
  ArrowRight,
  Github,
  JafariLogo,
  JafariMark,
  JafariWordmark,
  LOCKUP,
  MARKS,
  ProductLockup,
  ProductMark,
  WORDMARK,
} from './index';

describe('JafariMark', () => {
  it('has an accessible name when title is set', () => {
    render(<JafariMark title="JAFARI" />);
    const img = screen.getByRole('img', { name: 'JAFARI' });
    expect(img.tagName.toLowerCase()).toBe('svg');
    expect(img).not.toHaveAttribute('aria-hidden');
  });

  it('is hidden from assistive technology when decorative', () => {
    const { container } = render(<JafariMark />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).not.toHaveAttribute('role');
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('honours size and passes SVG props through', () => {
    const { container } = render(<JafariMark size={48} className="mark" />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('width', '48');
    expect(svg).toHaveAttribute('height', '48');
    expect(svg).toHaveClass('mark');
    expect(svg).toHaveAttribute('fill', 'currentColor');
  });
});

describe('JafariLogo', () => {
  it('is named "JAFARI" by default', () => {
    render(<JafariLogo />);
    expect(screen.getByRole('img', { name: 'JAFARI' })).toBeInTheDocument();
  });

  it('drops the role and title when aria-hidden is passed', () => {
    const { container } = render(<JafariLogo height={22} aria-hidden />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg.querySelector('title')).toBeNull();
    expect(svg).toHaveAttribute('height', '22');
    expect(Number(svg.getAttribute('width'))).toBeCloseTo((22 * LOCKUP.width) / LOCKUP.height, 1);
  });

  it('draws the wordmark as paths, not text', () => {
    const { container } = render(<JafariLogo />);
    expect(container.querySelector('text')).toBeNull();
    // monogram path + module + six letters
    expect(container.querySelectorAll('path')).toHaveLength(2 + WORDMARK.letters.length);
  });
});

describe('JafariWordmark', () => {
  it('renders six letter paths with an accessible name', () => {
    render(<JafariWordmark />);
    const img = screen.getByRole('img', { name: 'JAFARI' });
    expect(img.querySelectorAll('path')).toHaveLength(6);
  });
});

describe('ProductMark', () => {
  it.each(PRODUCT_IDS)('renders the %s mark in its accent by default', (product) => {
    const { container } = render(<ProductMark product={product} />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('data-product', product);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg.style.color).toContain(`--jf-${product}`);
    const parts = Array.from(svg.querySelectorAll('path')).map((p) => p.getAttribute('data-part'));
    expect(parts).toEqual(['path', 'module']);
  });

  it.each(PRODUCT_IDS)('gives the %s mark an accessible name from title', (product) => {
    render(<ProductMark product={product} title={PRODUCTS[product].name} />);
    expect(screen.getByRole('img', { name: PRODUCTS[product].name })).toBeInTheDocument();
  });

  it('uses currentColor with tone="current"', () => {
    const { container } = render(<ProductMark product="nano" tone="current" />);
    const svg = container.querySelector('svg')!;
    expect(svg.style.color).toBe('');
    expect(svg).toHaveAttribute('fill', 'currentColor');
  });

  it('lets a caller style override the accent', () => {
    const { container } = render(<ProductMark product="storage" style={{ color: 'red' }} />);
    expect(container.querySelector('svg')!.style.color).toBe('red');
  });
});

describe('ProductLockup', () => {
  it.each(PRODUCT_IDS)('names the %s lockup after the full product name', (product) => {
    render(<ProductLockup product={product} />);
    const lockup = screen.getByRole('img', { name: PRODUCTS[product].name });
    expect(lockup).toHaveTextContent(PRODUCTS[product].shortName);
    expect(lockup.querySelectorAll('svg')).toHaveLength(2);
  });

  it('can be decorative', () => {
    const { container } = render(<ProductLockup product="terminal" aria-hidden />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).toBeNull();
  });
});

describe('UI icons', () => {
  it('re-exports Lucide icons as decorative SVGs', () => {
    const { container } = render(<ArrowRight size={16} />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('width', '16');
  });

  it('draws a GitHub mark with the same API', () => {
    const { container, rerender } = render(<Github size={20} />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    rerender(<Github aria-label="GitHub" />);
    expect(screen.getByRole('img', { name: 'GitHub' })).toBeInTheDocument();
  });
});

describe('geometry', () => {
  it('produces finite, compact path data for every mark', () => {
    for (const mark of Object.values(MARKS)) {
      for (const d of [mark.path, mark.module]) {
        expect(d).not.toMatch(/NaN|Infinity|undefined/);
        expect(d.startsWith('M')).toBe(true);
      }
    }
    for (const letter of WORDMARK.letters) expect(letter.d).not.toMatch(/NaN|Infinity/);
  });

  it('renders deterministically on the server', () => {
    const tree = (
      <>
        <JafariLogo />
        {PRODUCT_IDS.map((id) => (
          <ProductLockup key={id} product={id} />
        ))}
      </>
    );
    expect(renderToStaticMarkup(tree)).toBe(renderToStaticMarkup(tree));
  });
});
