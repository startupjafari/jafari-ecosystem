/**
 * Navigation model shared by the header, mobile navigation and footer.
 * Every cross-site URL goes through `siteUrl()` so JAFARI_LINKS=local works.
 */
import {
  GITHUB_ORG,
  PLATFORM_SERVICES,
  siteUrl,
  type PlatformService,
  type SiteId,
} from '@jafari/shared-utils';

export interface ChromeLink {
  label: string;
  href: string;
}

/** Primary call to action in the header and mobile navigation. */
export type ChromeCta = ChromeLink;

/** Pages of jafari.tech shown in the header (in this order). */
export interface MainPageLink {
  label: string;
  /** Path on jafari.tech. */
  path: string;
}

export const HEADER_PAGES: readonly MainPageLink[] = [
  { label: 'Engineering', path: '/engineering' },
  { label: 'Documentation', path: '/docs' },
  { label: 'About', path: '/about' },
];

export const COMPANY_PAGES: readonly MainPageLink[] = [
  { label: 'Engineering', path: '/engineering' },
  { label: 'About', path: '/about' },
  { label: 'Documentation', path: '/docs' },
];

export const LEGAL_PAGES: readonly MainPageLink[] = [
  { label: 'Privacy Policy', path: '/privacy' },
  { label: 'Terms of Service', path: '/terms' },
];

export const GITHUB_ORG_URL = GITHUB_ORG;

/** Default in-page sections of a product site's sub-navigation. */
export const DEFAULT_SUBNAV_ITEMS: readonly ChromeLink[] = [
  { label: 'Features', href: '/#features' },
  { label: 'Examples', href: '/#examples' },
  { label: 'Documentation', href: '/#docs' },
];

export const MISSION = "Engineering what's next.";

/**
 * Default header CTA. Product sites point at their own `#get-started` section
 * (rooted at "/" so the link also works from secondary pages and the 404).
 */
export function defaultCta(site: SiteId): ChromeCta {
  return site === 'main'
    ? { label: 'Explore ecosystem', href: siteUrl('main', '/#products') }
    : { label: 'Get started', href: '/#get-started' };
}

/**
 * `aria-current` for a link to `targetPath` on `targetSite`, seen from
 * `currentPath` on `site`: "page" for the exact page, "true" for a parent
 * section (e.g. /docs while on /docs/install), otherwise undefined.
 */
export function ariaCurrent(
  site: SiteId,
  currentPath: string | undefined,
  targetSite: SiteId,
  targetPath: string,
): 'page' | 'true' | undefined {
  if (site !== targetSite || currentPath === undefined) return undefined;
  if (currentPath === targetPath) return 'page';
  if (targetPath !== '/' && currentPath.startsWith(`${targetPath}/`)) return 'true';
  return undefined;
}

/** "JAFARI Account" → "Account". */
export function serviceShortName(service: PlatformService): string {
  return service.name.replace(/^JAFARI\s+/, '');
}

export const plannedServices = (): readonly PlatformService[] => PLATFORM_SERVICES;
