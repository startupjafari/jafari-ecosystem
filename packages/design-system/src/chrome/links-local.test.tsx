/**
 * With JAFARI_LINKS=local every cross-site link must point at localhost.
 * Vitest cannot flip the build-time link mode, so siteUrl() is forced into
 * local mode here; any URL the chrome built *without* siteUrl() would still be
 * a production URL and fail this test.
 */
import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type * as SharedUtils from '@jafari/shared-utils';
import { SiteShell } from './site-shell';

vi.mock('@jafari/shared-utils', async (importOriginal) => {
  const actual = await importOriginal<typeof SharedUtils>();
  return {
    ...actual,
    siteUrl: (site: Parameters<typeof actual.siteUrl>[0], path?: string) =>
      actual.siteUrl(site, path, 'local'),
  };
});

function hrefs(root: ParentNode): string[] {
  return Array.from(root.querySelectorAll('a[href]')).map((a) => a.getAttribute('href') ?? '');
}

describe('chrome links in local mode', () => {
  it('builds every jafari.tech link through siteUrl (header, subnav, footer)', () => {
    const { container } = render(
      <SiteShell site="charts" currentPath="/">
        <p>x</p>
      </SiteShell>,
    );
    const links = hrefs(container);
    expect(links.filter((href) => href.includes('jafari.tech'))).toEqual([]);
    expect(links).toContain('http://localhost:5300/');
    expect(links).toContain('http://localhost:5300/engineering');
    expect(links).toContain('http://localhost:5300/privacy');
    for (const port of [5301, 5302, 5303, 5304]) {
      expect(links).toContain(`http://localhost:${port}/`);
    }
  });

  it('applies to the mobile sheet too', async () => {
    const user = userEvent.setup();
    render(
      <SiteShell site="main" currentPath="/">
        <p>x</p>
      </SiteShell>,
    );
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const links = hrefs(screen.getByRole('dialog'));
    expect(links.filter((href) => href.includes('jafari.tech'))).toEqual([]);
    expect(
      within(screen.getByRole('dialog')).getByRole('link', { name: 'Explore ecosystem' }),
    ).toHaveAttribute('href', 'http://localhost:5300/#products');
  });
});
