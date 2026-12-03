import { useSyncExternalStore } from 'react';

/**
 * Hash routing: #/<page>/<anchor>. The docs are a single SPA, so the hash keeps
 * deep links working on any static host without server rewrites.
 */
export type PageId = 'overview' | 'foundations' | 'components';

export const PAGES: readonly { id: PageId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'foundations', label: 'Foundations' },
  { id: 'components', label: 'Components' },
];

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const getHash = () => window.location.hash;
const getServerHash = () => '';

export interface Route {
  page: PageId;
  anchor: string | undefined;
}

export function parseHash(hash: string): Route {
  const [, page, anchor] = hash.replace(/^#/, '').split('/');
  const known = PAGES.some((p) => p.id === page);
  return { page: known ? (page as PageId) : 'overview', anchor: anchor || undefined };
}

export function useRoute(): Route {
  return parseHash(useSyncExternalStore(subscribe, getHash, getServerHash));
}

export const href = (page: PageId, anchor?: string) => `#/${page}${anchor ? `/${anchor}` : ''}`;
