import '@testing-library/jest-dom/vitest';
import { act, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { copy, meta } from '../content';
import { factValues, productPage } from '../copy/product';
import { ids, locales } from '../routing';
import { ProductPage, productSections, siblings } from './Product';

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

/** An IntersectionObserver whose callbacks the test fires by hand. */
function mockObserver() {
  const instances: { callback: Callback; targets: Element[] }[] = [];
  class Observer {
    targets: Element[] = [];
    constructor(callback: Callback) {
      instances.push({ callback, targets: this.targets });
    }
    observe(el: Element) {
      this.targets.push(el);
    }
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  vi.stubGlobal('IntersectionObserver', Observer);
  return instances;
}

afterEach(() => vi.unstubAllGlobals());

describe('product page', () => {
  it.each(locales)('server-renders every product completely in %s', (locale) => {
    for (const id of ids) {
      const html = renderToString(<ProductPage product={id} locale={locale} t={copy[locale]} />);
      const p = copy[locale].products[id];
      for (const [title] of [...p.features, ...p.steps]) expect(html).toContain(title);
      expect(html).toContain(p.requirements.split('.')[0]);
      // Facts show their final values in the HTML (count-up only runs in the browser).
      for (const [i, value] of factValues[id].entries()) {
        expect(html).toContain(`>${value}</strong>`);
        expect(html).toContain(productPage[locale].facts[id][i]!);
      }
      for (const section of productSections) expect(html).toContain(`id="${section}"`);
      expect(html).toContain(meta[id].repo);
    }
  });

  it('never calls Nano or Terminal open source and states their missing licence', () => {
    for (const locale of locales)
      for (const id of ['nano', 'terminal'] as const) {
        const html = renderToString(<ProductPage product={id} locale={locale} t={copy[locale]} />);
        expect(html.toLowerCase()).not.toMatch(/open[- ]source|открыт\w* исходн|ашық бастапқы/);
        expect(html).toContain(copy[locale].ui.undecided);
      }
  });

  it('marks the section in view as the current location of the in-page navigation', () => {
    const observers = mockObserver();
    const t = copy.kz;
    render(<ProductPage product="nano" locale="kz" t={t} />);
    const nav = screen.getByRole('navigation', { name: productPage.kz.onThisPage });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href')),
    ).toEqual(productSections.map((id) => `#${id}`));
    expect(nav.querySelector('[aria-current]')).toBeNull();
    const sections = observers.find((o) => o.targets.some((el) => el.id === 'workflow'))!;
    const target = (id: string) => sections.targets.find((el) => el.id === id)!;
    act(() => sections.callback([{ target: target('workflow'), isIntersecting: true }]));
    expect(within(nav).getByRole('link', { name: new RegExp(t.ui.workflow) })).toHaveAttribute(
      'aria-current',
      'location',
    );
    act(() =>
      sections.callback([
        { target: target('workflow'), isIntersecting: false },
        { target: target('technical'), isIntersecting: true },
      ]),
    );
    expect(within(nav).getByRole('link', { name: new RegExp(t.ui.details) })).toHaveAttribute(
      'aria-current',
      'location',
    );
    expect(nav.querySelectorAll('[aria-current]')).toHaveLength(1);
  });

  it('offers the sibling products in ecosystem order, in the current language', () => {
    expect(siblings('charts').map((s) => s.id)).toEqual(['storage', 'nano', 'terminal']);
    expect(siblings('terminal').map((s) => s.id)).toEqual(['charts', 'storage', 'nano']);
    const t = copy.ru;
    render(<ProductPage product="terminal" locale="ru" t={t} />);
    const nav = screen.getByRole('navigation', { name: t.ui.allProducts });
    const links = within(nav).getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/ru/products/charts/',
      '/ru/products/storage/',
      '/ru/products/nano/',
    ]);
    expect(links[0]).toHaveTextContent(productPage.ru.next);
    expect(links[2]).toHaveTextContent(productPage.ru.previous);
    expect(links[0]).toHaveAttribute('data-product', 'charts');
  });

  it('hands the hero mark name to the clicked card mark during a view transition', () => {
    render(<ProductPage product="charts" locale="en" t={copy.en} />);
    const hero = document.querySelector<SVGElement>('.hero-mark')!;
    const card = document.querySelector<SVGElement>(
      '.continue-card[data-product="nano"] .continue-mark',
    )!;
    const swap = Object.assign(new Event('pageswap'), {
      viewTransition: {},
      activation: { entry: { url: `${location.origin}/en/products/nano/` } },
    });
    act(() => {
      window.dispatchEvent(swap);
    });
    expect(card.style.viewTransitionName).toBe('product-mark');
    expect(hero.style.viewTransitionName).toBe('none');
    act(() => {
      window.dispatchEvent(new Event('pageshow'));
    });
    expect(card.style.viewTransitionName).toBe('');
    expect(hero.style.viewTransitionName).toBe('');
  });
});
