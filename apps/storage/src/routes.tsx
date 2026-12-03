import type { ComponentType } from 'react';
import type { RouteDef } from '@jafari/shared-utils';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

export type Route = RouteDef<ComponentType>;

export const routes: Route[] = [
  {
    path: '/',
    meta: {
      title: 'JAFARI Storage',
      description: 'JAFARI Storage website.',
      path: '/',
    },
    component: HomePage,
  },
  {
    path: '/404',
    meta: {
      title: 'Page not found — JAFARI Storage',
      description: 'This page does not exist.',
      path: '/404',
      noindex: true,
    },
    component: NotFoundPage,
  },
];
