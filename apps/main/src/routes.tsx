import type { ComponentType } from 'react';
import type { RouteDef } from '@jafari/shared-utils';
import { breadcrumb, ORGANIZATION_LD, WEBSITE_LD } from './data/seo';
import { AboutPage } from './pages/AboutPage';
import { DocsPage } from './pages/DocsPage';
import { EngineeringPage } from './pages/EngineeringPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';

export type Route = RouteDef<ComponentType>;

export const routes: Route[] = [
  {
    path: '/',
    meta: {
      title: 'JAFARI — Engineering what’s next',
      description:
        'JAFARI builds technology that makes complex things simple: Charts, Storage, Nano and Terminal, each with its real stage, measured numbers and public source.',
      path: '/',
      jsonLd: [ORGANIZATION_LD, WEBSITE_LD],
    },
    component: HomePage,
  },
  {
    path: '/engineering',
    meta: {
      title: 'Engineering — JAFARI',
      description:
        'How JAFARI builds software: five values, measured evidence with its machine and date, the limits we state, and the technology behind each product.',
      path: '/engineering',
      jsonLd: [breadcrumb('Engineering', '/engineering')],
    },
    component: EngineeringPage,
  },
  {
    path: '/about',
    meta: {
      title: 'About — JAFARI',
      description:
        'JAFARI builds technology that makes complex things simple. What JAFARI is, how its four products relate, what is planned and where the work happens.',
      path: '/about',
      jsonLd: [breadcrumb('About', '/about')],
    },
    component: AboutPage,
  },
  {
    path: '/docs',
    meta: {
      title: 'Documentation — JAFARI',
      description:
        'Documentation for JAFARI Charts, Storage, Nano and Terminal: READMEs, API references, guides and changelogs in each product’s repository.',
      path: '/docs',
      jsonLd: [breadcrumb('Documentation', '/docs')],
    },
    component: DocsPage,
  },
  {
    path: '/privacy',
    meta: {
      title: 'Privacy policy — JAFARI',
      description:
        'The JAFARI websites have no accounts, forms, analytics or trackers. One functional cookie remembers your theme. Here is exactly what is stored and sent.',
      path: '/privacy',
      jsonLd: [breadcrumb('Privacy policy', '/privacy')],
    },
    component: PrivacyPage,
  },
  {
    path: '/terms',
    meta: {
      title: 'Terms of service — JAFARI',
      description:
        'Terms for using the JAFARI websites: how product software is licensed per repository, the content provided as is, and the JAFARI name and marks.',
      path: '/terms',
      jsonLd: [breadcrumb('Terms of service', '/terms')],
    },
    component: TermsPage,
  },
  {
    path: '/404',
    meta: {
      title: 'Page not found — JAFARI',
      description:
        'This page does not exist on jafari.tech. Go back to the home page, or open one of the JAFARI products.',
      path: '/404',
      noindex: true,
    },
    component: NotFoundPage,
  },
];
