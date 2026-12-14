/** Structured data for jafari.tech (schema.org JSON-LD). */
import { canonicalUrl, GITHUB_ORG } from '@jafari/shared-utils';

const HOME = canonicalUrl('main', '/');

export const ORGANIZATION_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'JAFARI',
  url: HOME,
  logo: canonicalUrl('main', '/apple-touch-icon.png'),
  sameAs: [GITHUB_ORG],
} as const;

export const WEBSITE_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'JAFARI',
  url: HOME,
  description:
    'JAFARI builds technology that makes complex things simple: Charts, Storage, Nano and Terminal.',
  publisher: { '@type': 'Person', name: 'Mehman Jafari', url: HOME },
  inLanguage: 'en',
} as const;

/** Home → page breadcrumb for secondary pages. */
export function breadcrumb(name: string, path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'JAFARI', item: HOME },
      { '@type': 'ListItem', position: 2, name, item: canonicalUrl('main', path) },
    ],
  };
}
