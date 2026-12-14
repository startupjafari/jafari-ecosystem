import type { ComponentType } from 'react';
import { canonicalUrl, PRODUCTS, type RouteDef } from '@jafari/shared-utils';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

export type Route = RouteDef<ComponentType>;

const terminal = PRODUCTS.terminal;

const DESCRIPTION =
  'Local-first desktop app and CLI for terminals, SSH with mandatory host-key checks, SFTP and tunnels on one Rust core. No accounts, no cloud, no AI.';

/** Structured data: no licence field (none chosen yet), no download or offer. */
const softwareApplication = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: terminal.name,
  description: DESCRIPTION,
  url: canonicalUrl('terminal', '/'),
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Linux, Windows, macOS',
  softwareVersion: terminal.status.version,
  sameAs: [terminal.repository],
  isBasedOn: {
    '@type': 'SoftwareSourceCode',
    codeRepository: terminal.repository,
    programmingLanguage: ['Rust', 'TypeScript'],
  },
  publisher: { '@type': 'Person', name: 'Mehman Jafari', url: canonicalUrl('main', '/') },
};

export const routes: Route[] = [
  {
    path: '/',
    meta: {
      title: 'JAFARI Terminal — terminals, SSH, SFTP and tunnels on one Rust core',
      description: DESCRIPTION,
      path: '/',
      jsonLd: [softwareApplication],
    },
    component: HomePage,
  },
  {
    path: '/404',
    meta: {
      title: 'Page not found — JAFARI Terminal',
      description:
        'This page does not exist on terminal.jafari.tech. Go back to the JAFARI Terminal overview.',
      path: '/404',
      noindex: true,
    },
    component: NotFoundPage,
  },
];
