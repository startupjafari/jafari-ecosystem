import { PRODUCTS } from '@jafari/shared-utils';

/** Every external reference of the site points into the product repository. */
export const PRODUCT = PRODUCTS.storage;
export const VERSION = PRODUCT.status.version;
export const REPO = PRODUCT.repository;
export const RELEASES = `${REPO}/releases`;
export const RELEASE_TAG = `${REPO}/releases/tag/v${VERSION}`;

export const repoFile = (path: string) => `${REPO}/blob/main/${path}`;
export const repoTree = (path: string) => `${REPO}/tree/main/${path}`;

/** Props for links that leave the JAFARI sites. */
export const external = { target: '_blank', rel: 'noopener noreferrer' } as const;
