import { JafariLogo } from '@jafari/icons';
import { siteUrl, type SiteId } from '@jafari/shared-utils';
import { buttonClasses } from '../components';
import { cn } from '../lib/cn';
import { MobileNav } from './mobile-nav';
import { ariaCurrent, defaultCta, HEADER_PAGES, type ChromeCta } from './nav';
import { ProductsMenu } from './products-menu';
import {
  navItemClass,
  navItemCurrentClass,
  stickyBarClass,
  stickyBarScrolledClass,
} from './styles';
import { ThemeToggle } from './theme-toggle';
import { useScrolled } from './use-scrolled';

export interface SiteHeaderProps {
  site: SiteId;
  /** Primary call to action. Default: "Explore ecosystem" on jafari.tech, "Get started" on product sites. */
  cta?: ChromeCta;
  /** Path of the current page (e.g. route.path) — marks the current link with aria-current. */
  currentPath?: string;
  className?: string;
}

/**
 * Global header of every JAFARI site: sticky, 64px, hairline bottom border,
 * a light translucent backdrop once the page scrolls. Desktop (lg+) shows the
 * full navigation; below lg the MobileNav sheet takes over.
 */
export function SiteHeader({ site, cta, currentPath, className }: SiteHeaderProps) {
  const scrolled = useScrolled();
  const action = cta ?? defaultCta(site);

  return (
    <header
      data-scrolled={scrolled ? '' : undefined}
      className={cn(
        'sticky top-0 z-(--jf-z-header) h-16',
        stickyBarClass,
        scrolled && stickyBarScrolledClass,
        className,
      )}
    >
      <div className="mx-auto flex h-full w-full max-w-content items-center gap-3 px-6">
        <a
          href={siteUrl('main', '/')}
          aria-label="JAFARI home"
          aria-current={ariaCurrent(site, currentPath, 'main', '/')}
          className="-mx-1 inline-flex h-10 shrink-0 items-center rounded-sm px-1 text-fg"
        >
          <JafariLogo height={22} aria-hidden />
        </a>

        <nav aria-label="Main" className="ml-5 hidden h-full lg:block">
          <ul className="flex h-full items-center gap-0.5">
            <li className="h-full">
              <ProductsMenu site={site} currentPath={currentPath} />
            </li>
            {HEADER_PAGES.map((page) => {
              const current = ariaCurrent(site, currentPath, 'main', page.path);
              return (
                <li key={page.path} className="flex h-full items-center">
                  <a
                    href={siteUrl('main', page.path)}
                    aria-current={current}
                    className={cn(navItemClass, current && navItemCurrentClass)}
                  >
                    {page.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:gap-3">
          <ThemeToggle className="hidden lg:inline-flex" />
          <a href={action.href} className={buttonClasses('primary', 'sm', 'hidden sm:inline-flex')}>
            {action.label}
          </a>
          <MobileNav
            site={site}
            cta={action}
            currentPath={currentPath}
            className="-mr-2 lg:hidden"
          />
        </div>
      </div>
    </header>
  );
}
