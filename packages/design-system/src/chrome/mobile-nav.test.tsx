import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SiteHeader } from './site-header';

describe('MobileNav', () => {
  it('has an accessible menu button that reports its state', () => {
    render(<SiteHeader site="main" currentPath="/" />);
    const button = screen.getByRole('button', { name: 'Open menu' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens a dialog with products, pages, theme switch and CTA in one step', async () => {
    const user = userEvent.setup();
    render(<SiteHeader site="main" currentPath="/" />);
    const button = screen.getByRole('button', { name: 'Open menu' });
    await user.click(button);

    expect(button).toHaveAttribute('aria-expanded', 'true');
    const dialog = screen.getByRole('dialog', { name: 'Menu' });
    const products = within(dialog).getAllByRole('link', {
      name: /^JAFARI (Charts|Storage|Nano|Terminal)/,
    });
    expect(products.map((link) => link.getAttribute('href'))).toEqual([
      'https://charts.jafari.tech/',
      'https://storage.jafari.tech/',
      'https://nano.jafari.tech/',
      'https://terminal.jafari.tech/',
    ]);
    expect(within(dialog).getByRole('link', { name: 'Engineering' })).toHaveAttribute(
      'href',
      'https://jafari.tech/engineering',
    );
    expect(within(dialog).getByRole('link', { name: 'Documentation' })).toHaveAttribute(
      'href',
      'https://jafari.tech/docs',
    );
    expect(within(dialog).getByRole('link', { name: 'About' })).toHaveAttribute(
      'href',
      'https://jafari.tech/about',
    );
    expect(within(dialog).getAllByRole('radio')).toHaveLength(3);
    expect(within(dialog).getByRole('link', { name: 'Explore ecosystem' })).toHaveAttribute(
      'href',
      'https://jafari.tech/#products',
    );

    // Planned services: shown, never linked.
    const planned = within(dialog).getByRole('region', { name: 'Platform (planned)' });
    expect(within(planned).getAllByRole('listitem')).toHaveLength(3);
    expect(planned.querySelector('a')).toBeNull();
  });

  it('moves focus into the dialog and traps it there', async () => {
    const user = userEvent.setup();
    render(<SiteHeader site="charts" currentPath="/" />);
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const dialog = screen.getByRole('dialog', { name: 'Menu' });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    const focusable = dialog.querySelectorAll('a[href], button, input');
    for (let i = 0; i < focusable.length + 3; i += 1) {
      await user.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
    for (let i = 0; i < 3; i += 1) {
      await user.tab({ shift: true });
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
  });

  it('closes with Escape and returns focus to the menu button', async () => {
    const user = userEvent.setup();
    render(<SiteHeader site="main" currentPath="/" />);
    const button = screen.getByRole('button', { name: 'Open menu' });
    await user.click(button);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes with the close button and after choosing a link', async () => {
    const user = userEvent.setup();
    render(<SiteHeader site="storage" currentPath="/" />);
    const button = screen.getByRole('button', { name: 'Open menu' });

    await user.click(button);
    await user.click(screen.getByRole('button', { name: 'Close menu' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(button).toHaveFocus();

    await user.click(button);
    const cta = within(screen.getByRole('dialog')).getByRole('link', { name: 'Get started' });
    expect(cta).toHaveAttribute('href', '/#get-started');
    await user.click(cta);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('marks the current product in the sheet', async () => {
    const user = userEvent.setup();
    render(<SiteHeader site="nano" currentPath="/" />);
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('link', { name: /^JAFARI Nano/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});
