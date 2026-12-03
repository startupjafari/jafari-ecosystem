import { describe, expect, it } from 'vitest';
import { matchRoute, normalizePath } from '../../packages/shared-utils/src/routes';

describe('normalizePath', () => {
  it.each([
    ['/', '/'],
    ['', '/'],
    ['/about', '/about'],
    ['/about/', '/about'],
    ['/docs/charts/', '/docs/charts'],
    ['/about?ref=nav', '/about'],
    ['/about/#team', '/about'],
    ['/?q=1', '/'],
    ['#top', '/'],
    ['?x', '/'],
  ])('%j → %j', (input, expected) => {
    expect(normalizePath(input)).toBe(expected);
  });
});

describe('matchRoute', () => {
  const routes = [
    { path: '/', name: 'home' },
    { path: '/about', name: 'about' },
    { path: '/docs/charts', name: 'charts-docs' },
    { path: '/404', name: 'not-found' },
  ];

  it('matches exact paths', () => {
    expect(matchRoute(routes, '/').name).toBe('home');
    expect(matchRoute(routes, '/about').name).toBe('about');
    expect(matchRoute(routes, '/docs/charts').name).toBe('charts-docs');
  });

  it('ignores trailing slashes, query strings and hashes', () => {
    expect(matchRoute(routes, '/about/').name).toBe('about');
    expect(matchRoute(routes, '/about?x=1#y').name).toBe('about');
    expect(matchRoute(routes, '').name).toBe('home');
  });

  it('falls back to /404 for unknown paths', () => {
    expect(matchRoute(routes, '/nope').name).toBe('not-found');
    expect(matchRoute(routes, '/docs').name).toBe('not-found');
    expect(matchRoute(routes, '/About').name).toBe('not-found'); // case-sensitive, like static hosting
    expect(matchRoute(routes, '/404').name).toBe('not-found');
  });

  it('serves the 404 route for /404.html (how static hosts may request it)', () => {
    expect(matchRoute(routes, '/404.html').name).toBe('not-found');
  });

  it('accepts a custom fallback path', () => {
    expect(matchRoute(routes, '/nope', '/about').name).toBe('about');
  });

  it('falls back to the first route when there is no fallback route', () => {
    const noFallback = routes.filter((r) => r.path !== '/404');
    expect(matchRoute(noFallback, '/nope').name).toBe('home');
  });

  it('throws without routes', () => {
    expect(() => matchRoute([], '/')).toThrow(/no routes/);
  });
});
