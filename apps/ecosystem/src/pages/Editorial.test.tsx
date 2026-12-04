import '@testing-library/jest-dom/vitest';
import { act, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { copy, meta } from '../content';
import { about } from '../copy/about';
import { editorial } from '../copy/editorial';
import { ids, locales } from '../routing';

/** A controllable IntersectionObserver: `fire()` runs every callback, as a crossing would. */
const callbacks: (() => void)[] = [];
class FakeObserver {
  constructor(private cb: (entries: IntersectionObserverEntry[]) => void) {
    callbacks.push(() => this.cb([]));
  }
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
const fire = () => act(() => callbacks.forEach((cb) => cb()));

/** Place the elements with these ids at the given viewport tops (px). */
function placeTops(tops: Record<string, number>) {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const top = tops[this.id] ?? 10_000;
    return {
      top,
      bottom: top + 100,
      left: 0,
      right: 0,
      width: 0,
      height: 100,
      x: 0,
      y: top,
    } as DOMRect;
  });
}

beforeEach(() => {
  callbacks.length = 0;
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  vi.stubGlobal('innerHeight', 1000);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('legal table of contents', () => {
  it('links every section and marks the one being read with aria-current', () => {
    const t = copy.kz;
    render(<App locale="kz" page="terms" />);
    const toc = screen.getByRole('navigation', { name: editorial.kz.onThisPage });
    const links = within(toc).getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual(
      t.legal.terms.map((_, i) => `#terms-${i + 1}`),
    );
    links.forEach((a, i) => {
      expect(a).toHaveTextContent(t.legal.terms[i]![0]);
      expect(document.getElementById(`terms-${i + 1}`)).toContainElement(
        screen.getByRole('heading', { level: 2, name: t.legal.terms[i]![0] }),
      );
    });

    // Above the first section nothing is current.
    placeTops({ 'terms-1': 600, 'terms-2': 900, 'terms-3': 1200 });
    fire();
    expect(within(toc).queryByRole('link', { current: 'location' })).toBeNull();

    // The third section has crossed the reading line (30 % of the viewport).
    placeTops({ 'terms-1': -500, 'terms-2': -100, 'terms-3': 250, 'terms-4': 700 });
    fire();
    expect(within(toc).getByRole('link', { current: 'location' })).toHaveAttribute(
      'href',
      '#terms-3',
    );
    expect(links.filter((a) => a.hasAttribute('aria-current'))).toHaveLength(1);
  });

  it.each(locales)('keeps the legal text and the update date in %s', (locale) => {
    const t = copy[locale];
    render(<App locale={locale} page="privacy" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName(t.legal.privacyTitle);
    expect(screen.getByText(t.ui.updated)).toBeInTheDocument();
    for (const [, body] of t.legal.privacy) expect(screen.getByText(body)).toBeInTheDocument();
  });
});

describe('engineering principles', () => {
  it('marks passed, current and next principles as the reader scrolls', () => {
    render(<App locale="en" page="engineering" />);
    const steps = () =>
      [...document.querySelectorAll<HTMLElement>('.eng-step')].map((li) => li.dataset.state);
    placeTops({ 'principle-1': -400, 'principle-2': 100, 'principle-3': 500, 'principle-4': 900 });
    fire();
    // The line is at 55 % of the viewport: principle 3 (top 500) has crossed it.
    expect(steps()).toEqual(['done', 'done', 'active', 'next']);
  });

  it('stays complete and static under reduced motion', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query.includes('reduce'),
          media: query,
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
    render(<App locale="ru" page="engineering" />);
    fire();
    expect(document.querySelector('.eng-track')).not.toHaveAttribute('data-spy');
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(
      expect.arrayContaining(copy.ru.engineering.principles.map(([title]) => title)),
    );
  });
});

describe('documentation hub', () => {
  it('offers a quick start and upstream links for every product, flagged as external', () => {
    const t = copy.en;
    render(<App locale="en" page="docs" />);
    expect(screen.getByText(t.docs.sourceLanguage)).toBeInTheDocument();
    const jump = screen.getByRole('navigation', { name: editorial.en.docs.jump });
    expect(
      within(jump)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href')),
    ).toEqual(['#docs-charts', '#docs-storage', '#docs-nano', '#docs-terminal']);
    const nano = document.getElementById('docs-nano')!;
    expect(within(nano).getByText(/cargo build --release -p jafari-nano/)).toBeInTheDocument();
    const external = within(nano)
      .getAllByRole('link')
      .filter((a) => a.getAttribute('target') === '_blank');
    expect(external).toHaveLength(3);
    for (const a of external) {
      expect(a).toHaveAttribute('rel', 'noopener noreferrer');
      expect(a).toHaveTextContent(editorial.en.newTab);
    }
  });
});

describe('about page', () => {
  it.each(locales)('keeps the story, the family and the contact complete in %s', (locale) => {
    const t = copy[locale];
    render(<App locale={locale} page="about" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName(t.about.title);
    // The scroll-scrubbed statement is one paragraph with the full text, word spans inside.
    const statement = document.querySelector('.about-statement')!;
    expect(statement.textContent).toBe(t.about.body);
    expect(statement.querySelectorAll('.about-word')).toHaveLength(t.about.body.split(' ').length);
    // The hero formation is decorative.
    expect(document.querySelector('.about-formation')).toHaveAttribute('aria-hidden', 'true');
    // One link per product in the family band, to its page, with stage and version.
    const family = screen.getByRole('list', { name: about[locale].familyList });
    const cards = within(family).getAllByRole('link');
    expect(cards.map((a) => a.getAttribute('href'))).toEqual(
      ids.map((id) => `/${locale}/products/${id}/`),
    );
    cards.forEach((a, i) => {
      const id = ids[i]!;
      expect(a).toHaveTextContent(t.products[id].stage);
      expect(a).toHaveTextContent(`v${meta[id].version}`);
    });
    // Contact: an issue link per product repository, flagged as opening a new tab.
    for (const id of ids) {
      const link = document.querySelector(`a[href="${meta[id].repo}/issues"]`)!;
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(link).toHaveTextContent(editorial[locale].newTab);
    }
  });
});
