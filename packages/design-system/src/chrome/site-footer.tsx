import { ArrowUpRight, JafariLogo } from '@jafari/icons';
import { productList, siteUrl, type SiteId } from '@jafari/shared-utils';
import { useId, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import {
  ariaCurrent,
  COMPANY_PAGES,
  GITHUB_ORG_URL,
  LEGAL_PAGES,
  MISSION,
  plannedServices,
  serviceShortName,
} from './nav';
import { NewTabHint, PlannedTag } from './parts';
import { eyebrowClass } from './styles';
import { ThemeToggle } from './theme-toggle';

export interface SiteFooterProps {
  site: SiteId;
  currentPath?: string;
  className?: string;
}

const footerLink =
  'inline-flex min-h-6 items-center gap-1 rounded-xs text-sm text-fg-secondary transition-colors duration-150 ease-standard hover:text-fg max-lg:min-h-10';

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  const headingId = useId();
  return (
    <div className="min-w-0">
      <h2 id={headingId} className={eyebrowClass}>
        {title}
      </h2>
      <ul aria-labelledby={headingId} className="mt-3 space-y-1 lg:mt-4 lg:space-y-2.5">
        {children}
      </ul>
    </div>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={footerLink}>
      {children}
      <ArrowUpRight aria-hidden className="size-3.5 shrink-0 opacity-60" strokeWidth={2} />
      <NewTabHint />
    </a>
  );
}

/**
 * Global footer: brand + mission, Products, Company, Resources, Legal and the
 * planned Platform services (never links), then © line and theme switch.
 * No contact details or social accounts are invented here.
 */
export function SiteFooter({ site, currentPath, className }: SiteFooterProps) {
  const products = productList();
  const internal = (path: string) => {
    const current = ariaCurrent(site, currentPath, 'main', path);
    return { href: siteUrl('main', path), 'aria-current': current };
  };

  return (
    <footer className={cn('border-t border-border bg-bg-subtle', className)}>
      <div className="mx-auto w-full max-w-content px-6 pt-14 pb-8 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:gap-12">
          <div>
            <a
              href={siteUrl('main', '/')}
              aria-label="JAFARI home"
              className="-mx-1 inline-flex h-10 items-center rounded-sm px-1 text-fg"
            >
              <JafariLogo height={22} aria-hidden />
            </a>
            <p className="mt-3 max-w-[18rem] text-sm text-fg-secondary">{MISSION}</p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-8"
          >
            <FooterColumn title="Products">
              {products.map((product) => (
                <li key={product.id}>
                  <a
                    href={siteUrl(product.id, '/')}
                    aria-current={site === product.id && currentPath === '/' ? 'page' : undefined}
                    className={footerLink}
                  >
                    {product.shortName}
                  </a>
                </li>
              ))}
            </FooterColumn>

            <FooterColumn title="Company">
              {COMPANY_PAGES.map((page) => (
                <li key={page.path}>
                  <a {...internal(page.path)} className={footerLink}>
                    {page.label}
                  </a>
                </li>
              ))}
            </FooterColumn>

            <FooterColumn title="Resources">
              <li>
                <ExternalLink href={GITHUB_ORG_URL}>GitHub</ExternalLink>
              </li>
              {products.map((product) => (
                <li key={product.id}>
                  <ExternalLink href={product.repository}>{product.shortName} repo</ExternalLink>
                </li>
              ))}
            </FooterColumn>

            <FooterColumn title="Legal">
              {LEGAL_PAGES.map((page) => (
                <li key={page.path}>
                  <a {...internal(page.path)} className={footerLink}>
                    {page.label}
                  </a>
                </li>
              ))}
            </FooterColumn>

            <FooterColumn title="Platform">
              {plannedServices().map((service) => (
                <li
                  key={service.id}
                  className="flex min-h-6 items-center gap-2 text-sm text-fg-tertiary max-lg:min-h-10"
                >
                  {serviceShortName(service)}
                  <PlannedTag />
                </li>
              ))}
            </FooterColumn>
          </nav>
        </div>

        <div className="mt-12 flex flex-col-reverse items-start gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-fg-tertiary">© 2026 Mehman Jafari</p>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
