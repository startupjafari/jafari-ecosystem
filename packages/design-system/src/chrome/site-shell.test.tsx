import '@testing-library/jest-dom/vitest';
import { act, render, screen, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SiteShell } from './site-shell';

afterEach(() => {
  window.localStorage.clear();
});

describe('SiteShell', () => {
  it('renders skip link, header, main landmark and footer around the page', () => {
    render(
      <SiteShell site="main" currentPath="/">
        <h1>Page</h1>
      </SiteShell>,
    );
    const skip = screen.getByRole('link', { name: 'Skip to content' });
    expect(skip).toHaveAttribute('href', '#main');
    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'main');
    expect(main).toHaveAttribute('tabindex', '-1');
    expect(within(main).getByRole('heading', { name: 'Page' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    // No product sub-navigation on jafari.tech.
    expect(screen.queryByRole('navigation', { name: /sections$/ })).toBeNull();
    // The skip link is the first focusable element.
    expect(document.querySelector('a, button')).toBe(skip);
  });

  it('adds the product sub-navigation on product sites, unless disabled', () => {
    const { unmount } = render(
      <SiteShell site="storage" currentPath="/">
        <p>x</p>
      </SiteShell>,
    );
    const subnav = screen.getByRole('navigation', { name: 'JAFARI Storage sections' });
    expect(within(subnav).getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/startupjafari/jafari-storage',
    );
    unmount();

    render(
      <SiteShell site="storage" subnav={false}>
        <p>x</p>
      </SiteShell>,
    );
    expect(screen.queryByRole('navigation', { name: 'JAFARI Storage sections' })).toBeNull();
  });

  it('server-renders every chrome link and hydrates without mismatch', async () => {
    // The client knows a preference the server could not: still no mismatch.
    window.localStorage.setItem('jafari-theme', 'light');
    const tree = (
      <SiteShell site="charts" currentPath="/">
        <h1>Charts</h1>
      </SiteShell>
    );
    const html = renderToString(tree);
    expect(html).toContain('id="main"');
    expect(html).toContain('Skip to content');
    expect(html).toContain('href="https://storage.jafari.tech/"');
    expect(html).toContain('href="https://jafari.tech/privacy"');
    expect(html).not.toMatch(/\schecked=/);

    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.append(container);
    const recoverable = vi.fn();
    const consoleError = vi.spyOn(console, 'error');
    let root: ReturnType<typeof hydrateRoot> | undefined;
    await act(async () => {
      root = hydrateRoot(container, tree, { onRecoverableError: recoverable });
    });
    expect(recoverable).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    // After hydration the real preference shows in every toggle.
    for (const radio of within(container).getAllByRole('radio', { name: 'Light' })) {
      expect(radio).toBeChecked();
    }
    act(() => root?.unmount());
    container.remove();
  });
});
