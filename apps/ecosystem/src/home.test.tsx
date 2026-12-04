import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { copy } from './content';
import { home } from './copy/home';
import { ids, locales } from './routing';

describe('home page', () => {
  it('starts with Charts selected and shows only its card to assistive technology', () => {
    const t = copy.en;
    render(<App locale="en" page="" />);
    const group = screen.getByRole('group', { name: t.home.select });
    const buttons = within(group).getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(['Charts', 'Storage', 'Nano', 'Terminal']);
    expect(buttons.map((b) => b.getAttribute('aria-pressed'))).toEqual([
      'true',
      'false',
      'false',
      'false',
    ]);
    const card = screen.getByRole('region', { name: home.en.previewLabel });
    expect(buttons[0]).toHaveAttribute('aria-controls', card.id);
    expect(within(card).getByText(t.products.charts.summary)).toBeInTheDocument();
    expect(within(card).getByText(t.products.nano.summary).closest('.eco-panel')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(within(card).getAllByRole('link')).toHaveLength(1);
    // all four panels are in the HTML (no layout jump), the inactive ones are inert
    expect(card.querySelectorAll('.eco-panel')).toHaveLength(4);
    expect(card.querySelectorAll('.eco-panel[inert]')).toHaveLength(3);
  });

  it('moves the selection, the card and the highlighted route together and announces it', () => {
    const t = copy.ru;
    const { container } = render(<App locale="ru" page="" />);
    const group = screen.getByRole('group', { name: t.home.select });
    const live = container.querySelector('.ecosystem-visual [aria-live="polite"]')!;
    expect(live).toHaveTextContent('');

    fireEvent.click(within(group).getByRole('button', { name: 'Terminal' }));

    expect(within(group).getByRole('button', { name: 'Terminal' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(group).getByRole('button', { name: 'Charts' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    const card = screen.getByRole('region', { name: home.ru.previewLabel });
    expect(within(card).getByText(t.products.terminal.summary)).toBeInTheDocument();
    expect(within(card).getByRole('link', { name: t.home.detail })).toHaveAttribute(
      'href',
      '/ru/products/terminal/',
    );
    expect(live).toHaveTextContent(home.ru.announce.replace('{product}', 'JAFARI Terminal'));
    // the active route and the colour of the visual follow the selection
    expect(container.querySelector('.ecosystem-visual')).toHaveAttribute(
      'data-product',
      'terminal',
    );
    for (const route of container.querySelectorAll('.eco-route[data-active]'))
      expect(route).toHaveAttribute('data-product', 'terminal');
    expect(container.querySelector('.eco-flash')).toHaveAttribute('data-product', 'terminal');
    expect(container.querySelector('.eco-flash')).not.toHaveAttribute('data-initial');
  });

  it('keeps the selection when the selected product is pressed again', () => {
    const { container } = render(<App locale="kz" page="" />);
    const group = screen.getByRole('group', { name: copy.kz.home.select });
    fireEvent.click(within(group).getByRole('button', { name: 'Charts' }));
    expect(within(group).getByRole('button', { name: 'Charts' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    // no new announcement and no replayed highlight for a no-op
    expect(container.querySelector('.ecosystem-visual [aria-live="polite"]')).toHaveTextContent('');
    expect(container.querySelector('.eco-flash')).toHaveAttribute('data-initial');
  });

  it.each(locales)('renders truthful numbers and every product card in %s', (locale) => {
    const t = copy[locale];
    render(<App locale={locale} page="" />);
    const stats = screen.getByRole('list', { name: home[locale].statsLabel });
    expect(
      within(stats)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual(t.home.stats.map(([n, label]) => n + label));
    for (const id of ids) {
      const heading = screen.getByRole('heading', { level: 3, name: t.products[id].headline });
      expect(heading.closest('a')).toHaveAttribute('href', `/${locale}/products/${id}/`);
    }
    const starts = screen.getByRole('navigation', { name: t.ui.allProducts });
    expect(within(starts).getAllByRole('link')).toHaveLength(4);
  });
});
