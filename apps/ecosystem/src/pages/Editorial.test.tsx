import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { copy, meta } from '../content';
import { about } from '../copy/about';
import { docs } from '../copy/docs';
import { editorial } from '../copy/editorial';
import { engineering } from '../copy/engineering';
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
    // The sticky stack lights the matching layer and its label.
    const scene = document.querySelector('.eng-stack-scene')!;
    expect(scene).toHaveAttribute('data-active', '2');
    expect(
      [...scene.querySelectorAll('[data-current]')].map((el) =>
        (el as HTMLElement).style.getPropertyValue('--i'),
      ),
    ).toEqual(['2', '2']);
  });

  it.each(locales)(
    'draws the principles as labelled layers in %s, hidden from assistive tech',
    (locale) => {
      render(<App locale={locale} page="engineering" />);
      const hero = document.querySelector('.eng-stack-hero')!;
      expect(hero).toHaveAttribute('aria-hidden', 'true');
      expect(hero.querySelectorAll('.eng-layer')).toHaveLength(
        copy[locale].engineering.principles.length,
      );
      expect([...hero.querySelectorAll('.eng-callout-name')].map((el) => el.textContent)).toEqual(
        engineering[locale].layers,
      );
      // Every measurement is in the markup with its final value.
      for (const [value] of copy[locale].engineering.benchmarks)
        expect(document.querySelector('.eng-evidence')).toHaveTextContent(value);
      expect(
        screen.getByRole('heading', { level: 2, name: engineering[locale].closingTitle }),
      ).toBeInTheDocument();
    },
  );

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

describe('first-run console', () => {
  const visibleCommand = () =>
    [...document.querySelectorAll('.docs-run-live .docs-run-line:not(.docs-run-ready)')]
      .map((line) => line.querySelector('.docs-run-text')!.textContent)
      .join('\n');

  it('shows the first quick start in full in the server render', () => {
    render(<App locale="en" page="docs" />);
    const console_ = screen.getByRole('region', { name: docs.en.console });
    const tabs = within(console_).getAllByRole('tab');
    expect(tabs.map((tab) => tab.textContent)).toEqual(['Charts', 'Storage', 'Nano', 'Terminal']);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(within(console_).getByRole('tabpanel')).toHaveTextContent(meta.charts.command);
    expect(visibleCommand()).toBe(meta.charts.command);
  });

  it('switches products with the arrow keys, announces the command and stops autoplay', () => {
    render(<App locale="kz" page="docs" />);
    const list = screen.getByRole('tablist', { name: docs.kz.switcher });
    const tab = (name: string) => within(list).getByRole('tab', { name });
    expect(screen.getByRole('button', { name: docs.kz.pause })).toBeInTheDocument();

    tab('Charts').focus();
    fireEvent.keyDown(tab('Charts'), { key: 'ArrowRight' });
    expect(tab('Storage')).toHaveAttribute('aria-selected', 'true');
    expect(tab('Storage')).toHaveFocus();
    expect(tab('Charts')).toHaveAttribute('tabindex', '-1');
    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('aria-labelledby', tab('Storage').id);
    expect(panel).toHaveTextContent(meta.storage.command.split('\n')[0]!);
    const status = within(screen.getByRole('region', { name: docs.kz.console })).getByRole(
      'status',
    );
    expect(status).toHaveTextContent(docs.kz.shown('JAFARI Storage'));
    expect(status).toHaveTextContent('cargo build --release -p storage-server');

    fireEvent.keyDown(tab('Storage'), { key: 'ArrowLeft' });
    fireEvent.keyDown(tab('Charts'), { key: 'ArrowLeft' });
    expect(tab('Terminal')).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(tab('Terminal'), { key: 'Home' });
    expect(tab('Charts')).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(tab('Nano'));
    expect(tab('Nano')).toHaveAttribute('aria-selected', 'true');
    expect(document.querySelector('.docs-jump a[data-active]')).toHaveAttribute(
      'href',
      '#docs-nano',
    );

    // Using the console stops autoplay; the toggle now offers to resume it.
    expect(screen.getByRole('button', { name: docs.kz.play })).toBeInTheDocument();
  });

  it('shows every chosen command at once under reduced motion', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query.includes('reduce'),
          media: query,
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
    render(<App locale="ru" page="docs" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Terminal' }));
    expect(visibleCommand()).toBe(meta.terminal.command);
    expect(screen.queryByRole('button', { name: docs.ru.pause })).toBeNull();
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
