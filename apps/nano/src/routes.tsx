import type { ComponentType } from 'react';
import { canonicalUrl, PRODUCTS, type RouteDef } from '@jafari/shared-utils';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

export type Route = RouteDef<ComponentType>;

const nano = PRODUCTS.nano;

const DESCRIPTION =
  'JAFARI Nano is a CPU-first local AI engine that answers each request by the cheapest path that is good enough. In development; build from source on Linux x86_64.';

/** Structured data: only what is true today. No licence field, because none is chosen. */
const softwareApplication = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: nano.name,
  description: nano.summary,
  url: canonicalUrl('nano', '/'),
  applicationCategory: 'DeveloperApplication',
  applicationSubCategory: nano.category,
  operatingSystem: 'Linux x86_64',
  softwareVersion: nano.status.version,
  codeRepository: nano.repository,
  sameAs: [nano.repository],
  author: { '@type': 'Person', name: 'Mehman Jafari', url: canonicalUrl('main', '/') },
} as const;

export const routes: Route[] = [
  {
    path: '/',
    meta: {
      title: 'JAFARI Nano — CPU-first local AI engine for Linux',
      description: DESCRIPTION,
      path: '/',
      jsonLd: [softwareApplication],
    },
    component: HomePage,
  },
  {
    path: '/404',
    meta: {
      title: 'Page not found — JAFARI Nano',
      description:
        'This page does not exist on nano.jafari.tech. Go back to JAFARI Nano, the CPU-first local AI engine, or open its repository on GitHub.',
      path: '/404',
      noindex: true,
    },
    component: NotFoundPage,
  },
];
