import type { ComponentType } from 'react';
import { canonicalUrl, GITHUB_ORG, type RouteDef } from '@jafari/shared-utils';
import { PRODUCT, RELEASES, REPO, VERSION } from './lib/links';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

export type Route = RouteDef<ComponentType>;

/** Structured data for the home page (schema.org SoftwareApplication). */
const softwareApplication = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: PRODUCT.name,
  alternateName: 'Jafari Storage',
  description:
    'A self-hosted, S3-compatible object storage engine written in Rust, with encryption at rest, clustering, search and an operator console.',
  applicationCategory: 'DeveloperApplication',
  applicationSubCategory: 'Object storage',
  operatingSystem: 'Linux',
  softwareVersion: VERSION,
  license: 'https://www.apache.org/licenses/LICENSE-2.0',
  isAccessibleForFree: true,
  url: canonicalUrl('storage', '/'),
  downloadUrl: RELEASES,
  codeRepository: REPO,
  sameAs: [REPO],
  author: {
    '@type': 'Person',
    name: 'Mehman Jafari',
    url: canonicalUrl('main', '/'),
    sameAs: [GITHUB_ORG],
  },
};

export const routes: Route[] = [
  {
    path: '/',
    meta: {
      title: 'JAFARI Storage — self-hosted, S3-compatible object storage in Rust',
      description:
        'Self-hosted, S3-compatible object storage in Rust: BLAKE3 integrity, versioning, intents, delta transfer, optional encryption at rest and an operator console.',
      path: '/',
      jsonLd: [softwareApplication],
    },
    component: HomePage,
  },
  {
    path: '/404',
    meta: {
      title: 'Page not found — JAFARI Storage',
      description:
        'This page does not exist on storage.jafari.tech. Go back to JAFARI Storage, the self-hosted S3-compatible object store.',
      path: '/404',
      noindex: true,
    },
    component: NotFoundPage,
  },
];
