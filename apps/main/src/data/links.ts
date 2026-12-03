/**
 * External links used by jafari.tech. Every path below was checked against the
 * `main` branch of the product repositories on 2026-12-03 and is named in the
 * product briefs (documentation/products/*.md).
 */
import { GITHUB_ORG, PRODUCTS, type ProductId } from '@jafari/shared-utils';

export const GITHUB_ORG_URL = GITHUB_ORG;
export const GITHUB_ORG_LABEL = 'github.com/startupjafari';

export const CHARTS_NPM_URL = 'https://www.npmjs.com/package/@startupjafari/charts';

/** A file in a product repository on GitHub (`main` branch). */
export function repoFile(id: ProductId, path: string): string {
  return `${PRODUCTS[id].repository}/blob/main/${path}`;
}

/** A folder in a product repository on GitHub (`main` branch). */
export function repoFolder(id: ProductId, path: string): string {
  return `${PRODUCTS[id].repository}/tree/main/${path}`;
}

/** Repository name, e.g. "jafari-charts". */
export function repoName(id: ProductId): string {
  return PRODUCTS[id].repository.replace(`${GITHUB_ORG}/`, '');
}

/** Rel/target for links that leave the JAFARI sites. */
export const EXTERNAL = { target: '_blank', rel: 'noopener noreferrer' } as const;
