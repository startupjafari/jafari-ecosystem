import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteFooter } from './site-footer';

function footer() {
  return screen.getByRole('contentinfo');
}

function column(name: string) {
  return within(footer()).getByRole('list', { name });
}

describe('SiteFooter', () => {
  it('shows the mission and the copyright line', () => {
    render(<SiteFooter site="main" />);
    expect(within(footer()).getByText("Engineering what's next.")).toBeInTheDocument();
    expect(within(footer()).getByText('© 2026 Mehman Jafari')).toBeInTheDocument();
    expect(within(footer()).getByRole('group', { name: 'Theme' })).toBeInTheDocument();
  });

  it('lists planned platform services without linking any of them', () => {
    const { container } = render(<SiteFooter site="main" />);
    const items = within(column('Platform')).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual([
      'AccountPlanned',
      'DocsPlanned',
      'StatusPlanned',
    ]);
    for (const item of items) expect(item.querySelector('a')).toBeNull();
    expect(
      container.querySelector(
        'a[href*="account.jafari.tech"], a[href*="docs.jafari.tech"], a[href*="status.jafari.tech"]',
      ),
    ).toBeNull();
  });

  it('links the legal pages on jafari.tech', () => {
    render(<SiteFooter site="charts" />);
    const legal = column('Legal');
    expect(within(legal).getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute(
      'href',
      'https://jafari.tech/privacy',
    );
    expect(within(legal).getByRole('link', { name: 'Terms of Service' })).toHaveAttribute(
      'href',
      'https://jafari.tech/terms',
    );
  });

  it('links the four products and the company pages through siteUrl', () => {
    render(<SiteFooter site="main" />);
    expect(
      within(column('Products'))
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual([
      'https://charts.jafari.tech/',
      'https://storage.jafari.tech/',
      'https://nano.jafari.tech/',
      'https://terminal.jafari.tech/',
    ]);
    expect(
      within(column('Company'))
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['Engineering', 'https://jafari.tech/engineering'],
      ['About', 'https://jafari.tech/about'],
      ['Documentation', 'https://jafari.tech/docs'],
    ]);
  });

  it('links GitHub resources from the registry, opening in a new tab', () => {
    render(<SiteFooter site="main" />);
    const links = within(column('Resources')).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://github.com/startupjafari',
      'https://github.com/startupjafari/jafari-charts',
      'https://github.com/startupjafari/jafari-storage',
      'https://github.com/startupjafari/jafari-nano',
      'https://github.com/startupjafari/jafari-terminal',
    ]);
    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.getAttribute('rel')).toMatch(/\bnoopener\b/);
      expect(link).toHaveAccessibleName(/opens in a new tab/);
    }
  });

  it('invents no contact details or social accounts', () => {
    const { container } = render(<SiteFooter site="main" />);
    expect(container.querySelector('a[href^="mailto:"], a[href^="tel:"]')).toBeNull();
    const external = Array.from(container.querySelectorAll('a[href^="http"]'))
      .map((link) => new URL(link.getAttribute('href') ?? '').hostname)
      .filter((host) => !host.endsWith('jafari.tech'));
    expect(new Set(external)).toEqual(new Set(['github.com']));
  });

  it('marks the current page', () => {
    render(<SiteFooter site="main" currentPath="/privacy" />);
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});
