/**
 * Presentation facts about the four products that the registry does not carry.
 * Source: documentation/products/*.md only. Stage and version always come from
 * the registry (`PRODUCTS[id].status`), never from here.
 */
import { PRODUCTS, productList, type Product, type ProductId } from '@jafari/shared-utils';

export interface ProductFacts {
  /** Licence as stated on the sites. */
  licence: string;
  /** Longer licence wording for legal and about pages. */
  licenceDetail: string;
  /** Language the product documentation is written in today. */
  docsLanguage: 'English' | 'Russian';
  /** What "released" means for this product, in one line. */
  releaseNote: string;
}

export const PRODUCT_FACTS: Readonly<Record<ProductId, ProductFacts>> = {
  charts: {
    licence: 'MIT',
    licenceDetail: 'MIT licence.',
    docsLanguage: 'English',
    releaseNote: 'Published on npm as @startupjafari/charts on 2026-11-27.',
  },
  storage: {
    licence: 'Apache-2.0',
    licenceDetail: 'Apache License 2.0.',
    docsLanguage: 'English',
    releaseNote: 'GitHub Release, container image and Helm chart for 0.2.0 (2026-11-29).',
  },
  nano: {
    licence: 'Licence to be decided',
    licenceDetail:
      'No licence chosen yet: the source is viewable on GitHub, all rights are reserved.',
    docsLanguage: 'Russian',
    releaseNote: 'No release yet. Build from source on Linux x86_64.',
  },
  terminal: {
    licence: 'Licence to be decided',
    licenceDetail:
      'No licence chosen yet: the source is viewable on GitHub, all rights are reserved.',
    docsLanguage: 'Russian',
    releaseNote: 'v0.1.0 is not published yet. Build from source.',
  },
};

export const products = (): Product[] => productList();

/** Counts by stage, computed from the registry so they can never drift. */
export function stageCounts() {
  const list = productList();
  return {
    total: list.length,
    released: list.filter((p) => p.status.stage === 'released').length,
    preRelease: list.filter((p) => p.status.stage === 'pre-release').length,
    inDevelopment: list.filter((p) => p.status.stage === 'in-development').length,
  };
}

export function releasedProducts(): Product[] {
  return productList().filter((p) => p.status.stage === 'released');
}

export { PRODUCTS };
