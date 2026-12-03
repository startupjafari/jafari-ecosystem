import type { PageMeta } from './seo';

export interface RouteDef<C = unknown> {
  path: string;
  meta: PageMeta;
  component: C;
}

/** "/about/" → "/about", "" → "/". */
export function normalizePath(path: string): string {
  const clean = path.split(/[?#]/)[0] || '/';
  if (clean === '/') return '/';
  return clean.endsWith('/') ? clean.slice(0, -1) : clean;
}

export function matchRoute<R extends { path: string }>(
  routes: readonly R[],
  path: string,
  fallbackPath = '/404',
): R {
  const wanted = normalizePath(path);
  const found = routes.find((route) => route.path === wanted);
  if (found) return found;
  const fallback = routes.find((route) => route.path === fallbackPath) ?? routes[0];
  if (!fallback) throw new Error('matchRoute: no routes defined');
  return fallback;
}
