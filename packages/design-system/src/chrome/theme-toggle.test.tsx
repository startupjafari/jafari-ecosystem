import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from './theme-toggle';

function mockColorScheme(light: boolean) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: query === '(prefers-color-scheme: light)' ? light : false,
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

beforeEach(() => {
  window.localStorage.clear();
  document.cookie = 'jafari-theme=; path=/; max-age=0';
  delete document.documentElement.dataset.theme;
});

describe('ThemeToggle', () => {
  it('renders a neutral state on the server (nothing selected)', () => {
    window.localStorage.setItem('jafari-theme', 'light');
    const html = renderToString(<ThemeToggle />);
    expect(html).not.toMatch(/\schecked=/);
    expect(html).toContain('System');
    expect(html).toContain('Light');
    expect(html).toContain('Dark');
  });

  it('is a labelled radio group reflecting the stored preference after mount', () => {
    window.localStorage.setItem('jafari-theme', 'dark');
    render(<ThemeToggle />);
    const group = screen.getByRole('group', { name: 'Theme' });
    const radios = within(group).getAllByRole('radio');
    expect(radios.map((radio) => radio.getAttribute('value'))).toEqual(['system', 'light', 'dark']);
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked();
  });

  it('defaults to System when nothing is stored', () => {
    render(<ThemeToggle />);
    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked();
  });

  it('writes the preference (storage + cookie) and sets data-theme', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    await user.click(screen.getByRole('radio', { name: 'Light' }));
    expect(window.localStorage.getItem('jafari-theme')).toBe('light');
    expect(document.cookie).toContain('jafari-theme=light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(screen.getByRole('radio', { name: 'Light' })).toBeChecked();

    await user.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(window.localStorage.getItem('jafari-theme')).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('System clears the stored choice and follows the OS setting', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('jafari-theme', 'dark');
    mockColorScheme(true);
    render(<ThemeToggle />);

    await user.click(screen.getByRole('radio', { name: 'System' }));
    expect(window.localStorage.getItem('jafari-theme')).toBeNull();
    expect(document.cookie).not.toContain('jafari-theme=dark');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('keeps every toggle on the page in sync', async () => {
    const user = userEvent.setup();
    render(
      <>
        <ThemeToggle label="Header theme" />
        <ThemeToggle label="Footer theme" />
      </>,
    );
    const header = screen.getByRole('group', { name: 'Header theme' });
    const footer = screen.getByRole('group', { name: 'Footer theme' });
    await user.click(within(header).getByRole('radio', { name: 'Light' }));
    expect(within(footer).getByRole('radio', { name: 'Light' })).toBeChecked();
  });

  it('is keyboard operable (arrow keys move the selection)', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    await user.tab();
    expect(screen.getByRole('radio', { name: 'System' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Light' })).toBeChecked();
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('can show visible labels', () => {
    render(<ThemeToggle showLabels />);
    expect(screen.getByText('Light')).not.toHaveClass('sr-only');
  });
});
