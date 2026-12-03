import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SiteHeader } from './site-header';

function productsTrigger() {
  return screen.getByRole('button', { name: 'Products' });
}

function productsPanel(): HTMLElement {
  const id = productsTrigger().getAttribute('aria-controls');
  const panel = id ? document.getElementById(id) : null;
  if (!panel) throw new Error('products panel not found');
  return panel;
}

describe('SiteHeader — products menu', () => {
  it('is a disclosure: closed by default, panel referenced by aria-controls', () => {
    render(<SiteHeader site="main" currentPath="/" />);
    const trigger = productsTrigger();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(productsPanel()).not.toBeVisible();
  });

  it('opens with Enter, closes with Escape and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    render(<SiteHeader site="main" currentPath="/" />);
    const trigger = productsTrigger();

    trigger.focus();
    await user.keyboard('{Enter}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(productsPanel()).toBeVisible();

    // Tab moves into the panel (natural DOM order).
    await user.tab();
    expect(productsPanel()).toContainElement(document.activeElement as HTMLElement);

    await user.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(productsPanel()).not.toBeVisible();
    expect(trigger).toHaveFocus();
  });

  it('toggles with Space and supports ArrowDown / arrow navigation', async () => {
    const user = userEvent.setup();
    render(<SiteHeader site="main" currentPath="/" />);
    const trigger = productsTrigger();
    trigger.focus();

    await user.keyboard(' ');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard(' ');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.keyboard('{ArrowDown}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const links = within(productsPanel()).getAllByRole('link');
    expect(links).toHaveLength(4);
    expect(links[0]).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(links[1]).toHaveFocus();
    await user.keyboard('{End}');
    expect(links[3]).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(links[0]).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(links[3]).toHaveFocus();
  });

  it('closes on a click outside', async () => {
    const user = userEvent.setup();
    render(
      <>
        <SiteHeader site="main" currentPath="/" />
        <p>Outside</p>
      </>,
    );
    await user.click(productsTrigger());
    expect(productsTrigger()).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByText('Outside'));
    expect(productsTrigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes when keyboard focus leaves the menu', async () => {
    const user = userEvent.setup();
    render(<SiteHeader site="main" currentPath="/" />);
    await user.click(productsTrigger());
    // Tab through the 4 products, then out to "Engineering".
    for (let i = 0; i < 5; i += 1) await user.tab();
    expect(screen.getByRole('link', { name: 'Engineering' })).toHaveFocus();
    expect(productsTrigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('lists the four products with category, tagline and honest status', async () => {
    const user = userEvent.setup();
    render(<SiteHeader site="main" currentPath="/" />);
    await user.click(productsTrigger());
    const panel = productsPanel();
    const charts = within(panel).getByRole('link', { name: /JAFARI Charts/ });
    expect(charts).toHaveTextContent('Data Visualization');
    expect(charts).toHaveTextContent('Data, beautifully understood.');
    expect(charts).toHaveTextContent('v0.1.0 on npm');
    expect(within(panel).getByRole('link', { name: /JAFARI Nano/ })).toHaveTextContent(
      'In development · v0.1.0-dev',
    );
  });

  it('shows planned platform services without linking them', async () => {
    const user = userEvent.setup();
    const { container } = render(<SiteHeader site="main" currentPath="/" />);
    await user.click(productsTrigger());
    const planned = within(productsPanel()).getByRole('list', { name: 'Platform (planned)' });
    const items = within(planned).getAllByRole('listitem');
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
});

describe('SiteHeader — links', () => {
  it('points every link at production URLs by default', async () => {
    const user = userEvent.setup();
    render(<SiteHeader site="main" currentPath="/" />);

    expect(screen.getByRole('link', { name: 'JAFARI home' })).toHaveAttribute(
      'href',
      'https://jafari.tech/',
    );
    expect(screen.getByRole('link', { name: 'Engineering' })).toHaveAttribute(
      'href',
      'https://jafari.tech/engineering',
    );
    expect(screen.getByRole('link', { name: 'Documentation' })).toHaveAttribute(
      'href',
      'https://jafari.tech/docs',
    );
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute(
      'href',
      'https://jafari.tech/about',
    );
    expect(screen.getByRole('link', { name: 'Explore ecosystem' })).toHaveAttribute(
      'href',
      'https://jafari.tech/#products',
    );

    await user.click(productsTrigger());
    const panel = productsPanel();
    for (const id of ['charts', 'storage', 'nano', 'terminal']) {
      const name = new RegExp(`JAFARI ${id}`, 'i');
      expect(within(panel).getByRole('link', { name })).toHaveAttribute(
        'href',
        `https://${id}.jafari.tech/`,
      );
    }
  });

  it('marks the current page with aria-current', () => {
    render(<SiteHeader site="main" currentPath="/engineering" />);
    expect(screen.getByRole('link', { name: 'Engineering' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'About' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'JAFARI home' })).not.toHaveAttribute('aria-current');
  });

  it('on a product site: marks the current product and defaults the CTA to Get started', () => {
    render(<SiteHeader site="terminal" currentPath="/" />);
    const panel = productsPanel();
    expect(
      within(panel).getByRole('link', { name: /JAFARI Terminal/, hidden: true }),
    ).toHaveAttribute('aria-current', 'page');
    expect(
      within(panel).getByRole('link', { name: /JAFARI Charts/, hidden: true }),
    ).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Get started' })).toHaveAttribute(
      'href',
      '/#get-started',
    );
  });

  it('accepts a custom CTA', () => {
    render(<SiteHeader site="nano" cta={{ label: 'Build from source', href: '/#install' }} />);
    expect(screen.getByRole('link', { name: 'Build from source' })).toHaveAttribute(
      'href',
      '/#install',
    );
  });
});
