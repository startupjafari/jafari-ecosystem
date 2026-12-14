import type { ComponentType } from 'react';
import { canonicalUrl, PRODUCTS, type RouteDef } from '@jafari/shared-utils';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

export type Route = RouteDef<ComponentType>;

const charts = PRODUCTS.charts;

const DESCRIPTION =
  'JAFARI Charts is a self-contained React chart library: 20 chart types, its own math core, SVG and Canvas renderers. Version 0.1.0 on npm, MIT licence.';

/** Structured data: the library as source code with its real version, licence and repository. */
const softwareSourceCode = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareSourceCode',
  name: charts.name,
  alternateName: '@startupjafari/charts',
  description: charts.summary,
  url: canonicalUrl('charts', '/'),
  codeRepository: charts.repository,
  programmingLanguage: ['TypeScript', 'JavaScript'],
  runtimePlatform: 'React 18.2+',
  version: charts.status.version,
  license: 'https://opensource.org/licenses/MIT',
  datePublished: '2026-11-27',
  publisher: { '@type': 'Person', name: 'Mehman Jafari', url: canonicalUrl('main', '/') },
};

export const routes: Route[] = [
  {
    path: '/',
    meta: {
      title: 'JAFARI Charts — React chart library with its own math core',
      description: DESCRIPTION,
      path: '/',
      jsonLd: [softwareSourceCode],
    },
    component: HomePage,
  },
  {
    path: '/404',
    meta: {
      title: 'Page not found — JAFARI Charts',
      description:
        'There is no page at this address on charts.jafari.tech. Go back to the JAFARI Charts home page.',
      path: '/404',
      noindex: true,
    },
    component: NotFoundPage,
  },
];
