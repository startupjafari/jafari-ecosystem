/**
 * Global site chrome shared by the five JAFARI websites.
 *
 *   <SiteShell site="charts" currentPath={route.path}>…sections…</SiteShell>
 *
 * SiteShell = skip link + SiteHeader (+ ProductsMenu, MobileNav, ThemeToggle)
 *           + ProductSubnav (product sites) + <main id="main"> + SiteFooter.
 */
export { SiteShell, type SiteShellProps, type SiteSubnavConfig } from './site-shell';
export { SiteHeader, type SiteHeaderProps } from './site-header';
export { ProductsMenu, type ProductsMenuProps } from './products-menu';
export { MobileNav, type MobileNavProps } from './mobile-nav';
export { ProductSubnav, type ProductSubnavProps } from './product-subnav';
export { SiteFooter, type SiteFooterProps } from './site-footer';
export { ThemeToggle, type ThemeToggleProps } from './theme-toggle';
export { useThemePreference, selectThemePreference } from './use-theme-preference';
export {
  DEFAULT_SUBNAV_ITEMS,
  HEADER_PAGES,
  COMPANY_PAGES,
  LEGAL_PAGES,
  MISSION,
  defaultCta,
  ariaCurrent,
  type ChromeLink,
  type ChromeCta,
  type MainPageLink,
} from './nav';
