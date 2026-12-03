import type { SiteId } from '@jafari/shared-utils';
import type { ReactNode } from 'react';
import type { ChromeCta, ChromeLink } from './nav';
import { ProductSubnav } from './product-subnav';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

export interface SiteSubnavConfig {
  /** Section links, e.g. `{ label: 'Features', href: '/#features' }`. */
  items: readonly ChromeLink[];
  /** GitHub URL. Default: the product's repository from the registry. */
  github?: string;
}

export interface SiteShellProps {
  site: SiteId;
  /**
   * Product sites only. Omit for the default sections (Features, Examples,
   * Documentation + repository), pass a config to customise, `false` to hide.
   * Ignored on jafari.tech.
   */
  subnav?: SiteSubnavConfig | false;
  /** Header call to action (defaults per site, see SiteHeader). */
  cta?: ChromeCta;
  /** Path of the current page (route.path) for aria-current marking. */
  currentPath?: string;
  /** Page sections. Pages must not render their own <main>. */
  children: ReactNode;
}

/**
 * Global page frame for every JAFARI site:
 * skip link → SiteHeader → ProductSubnav (product sites) → <main id="main"> → SiteFooter.
 */
export function SiteShell({ site, subnav, cta, currentPath, children }: SiteShellProps) {
  const showSubnav = site !== 'main' && subnav !== false;

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-(--jf-z-toast) focus:inline-flex focus:h-10 focus:items-center focus:rounded-md focus:bg-accent focus:px-4 focus:text-sm focus:font-medium focus:text-accent-fg focus:shadow-md"
      >
        Skip to content
      </a>
      <SiteHeader site={site} cta={cta} currentPath={currentPath} />
      {showSubnav ? (
        <ProductSubnav
          product={site}
          items={subnav ? subnav.items : undefined}
          github={subnav ? subnav.github : undefined}
          currentPath={currentPath}
        />
      ) : null}
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <SiteFooter site={site} currentPath={currentPath} />
    </div>
  );
}
