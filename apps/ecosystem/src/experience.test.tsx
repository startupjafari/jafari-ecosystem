import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { Demo } from './demos';
import { copy } from './content';
import { shell } from './copy/shell';
import { locales } from './routing';
afterEach(() => vi.useRealTimers());
describe('ecosystem journeys', () => {
  it('persists explicit appearance changes and responds to preference changes', () => {
    const t = copy.ru;
    render(<App locale="ru" page="" />);
    // The theme lives in the header's preferences menu (globe + locale code).
    fireEvent.click(screen.getByRole('button', { name: /Язык: Русский/ }));
    const prefs = screen.getByRole('dialog', { name: shell.ru.preferences });
    const group = within(prefs).getByRole('group', { name: t.nav.theme });
    const light = within(group).getByRole('radio', { name: t.nav.light });
    fireEvent.click(light);
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('jafari-theme')).toBe('light');
    expect(light).toBeChecked();
    localStorage.removeItem('jafari-theme');
    act(() => window.dispatchEvent(new Event('storage')));
    expect(within(group).getByRole('radio', { name: t.nav.system })).toBeChecked();
  });

  it('marks the current page and offers the same page in every language', () => {
    const t = copy.kz;
    render(<App locale="kz" page="products/nano" />);
    const nav = screen.getAllByRole('navigation', { name: shell.kz.mainNav })[0]!;
    expect(within(nav).getByRole('button', { name: t.nav.products })).toHaveAttribute(
      'data-active',
      'true',
    );
    const languages = screen.getByRole('navigation', { name: t.nav.language });
    expect(
      within(languages)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href')),
    ).toEqual(['/ru/products/nano/', '/kz/products/nano/', '/en/products/nano/']);
    expect(within(languages).getByRole('link', { name: /Қазақша/ })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('opens the products menu from the header and closes it with Escape', () => {
    const t = copy.en;
    render(<App locale="en" page="about" />);
    const trigger = screen.getByRole('button', { name: t.nav.products });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const menu = document.getElementById('products-menu')!;
    expect(
      within(menu)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href')),
    ).toEqual([
      '/en/products/charts/',
      '/en/products/storage/',
      '/en/products/nano/',
      '/en/products/terminal/',
      '/en/#products',
    ]);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById('products-menu')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('offers the same page in every language from the header preferences', () => {
    render(<App locale="kz" page="docs" />);
    fireEvent.click(screen.getByRole('button', { name: /Қазақша/ }));
    const prefs = screen.getByRole('dialog', { name: shell.kz.preferences });
    expect(
      within(prefs)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href')),
    ).toEqual(['/ru/docs/', '/kz/docs/', '/en/docs/']);
  });

  it('renders a localized 404 with a way back and links to every product', () => {
    const t = copy.en;
    render(<App locale="en" page="missing" valid={false} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName(t.ui.notFound);
    expect(screen.getByRole('link', { name: t.ui.back })).toHaveAttribute('href', '/en/');
    const products = screen.getByRole('navigation', { name: t.ui.allProducts });
    expect(within(products).getAllByRole('link')).toHaveLength(4);
    const languages = screen.getByRole('navigation', { name: t.nav.language });
    expect(within(languages).getAllByRole('link')[0]).toHaveAttribute('href', '/ru/');
  });

  it.each(locales)('offers a complete localized home and product navigation in %s', (locale) => {
    render(<App locale={locale} page="" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      copy[locale].home.headline[0],
    );
    expect(
      screen.getAllByLabelText(copy[locale].nav.language)[0]!.querySelector('option[value="kz"]'),
    ).not.toBeNull();
    const links = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(links).toContain(`/${locale}/products/nano/`);
    expect(links.some((a) => a?.includes('jafari.tech'))).toBe(false);
  });
  it('lets a visitor choose Nano in the map and opens that product in the current language', () => {
    render(<App locale="kz" page="" />);
    const group = screen.getByRole('group', { name: copy.kz.home.select });
    fireEvent.click(within(group).getByRole('button', { name: 'Nano' }));
    expect(within(group).getByRole('button', { name: 'Nano' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('link', { name: copy.kz.home.detail })).toHaveAttribute(
      'href',
      '/kz/products/nano/',
    );
  });
  it('completes and resets the storage illustration with a selected local file', async () => {
    vi.useFakeTimers();
    const t = copy.ru;
    render(<Demo product="storage" locale="ru" t={t} />);
    const file = new File(['private bytes'], 'my-file.txt', { type: 'text/plain' });
    fireEvent.change(screen.getByLabelText(t.demos.chooseFile), { target: { files: [file] } });
    expect(screen.getByText('my-file.txt')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: t.demos.run }));
    for (let i = 0; i < 5; i++) await act(() => vi.advanceTimersByTimeAsync(800));
    expect(screen.getByRole('status')).toHaveTextContent(t.demos.done);
    fireEvent.click(screen.getByRole('button', { name: t.demos.reset }));
    expect(screen.getByRole('status')).toHaveTextContent(t.demos.idle);
  });
  it('routes the arithmetic example to an exact result and another example to a model illustration', async () => {
    vi.useFakeTimers();
    const t = copy.en;
    render(<Demo product="nano" locale="en" t={t} />);
    fireEvent.click(screen.getByRole('button', { name: t.demos.runQuery }));
    for (let i = 0; i < 3; i++) await act(() => vi.advanceTimersByTimeAsync(500));
    expect(screen.getByRole('status')).toHaveTextContent('416.5');
    fireEvent.click(screen.getByRole('button', { name: t.demos.examples[2] }));
    fireEvent.click(screen.getByRole('button', { name: t.demos.runQuery }));
    for (let i = 0; i < 6; i++) await act(() => vi.advanceTimersByTimeAsync(500));
    expect(screen.getByRole('status')).toHaveTextContent('compact model');
  });
  it('lets the visitor explore metrics and file transfer without executing a command', () => {
    const t = copy.kz;
    render(<Demo product="terminal" locale="kz" t={t} />);
    fireEvent.click(screen.getByRole('button', { name: t.demos.terminalSteps[2] }));
    expect(screen.getByText('34%')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: t.demos.terminalSteps[3] }));
    expect(screen.getByRole('status')).toHaveTextContent('photo.jpg');
    expect(screen.getByText(t.demos.terminalNote)).toBeInTheDocument();
  });
});
