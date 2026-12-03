// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { productAccent } from '../../packages/design-tokens/src/index';
import {
  GITHUB_ORG,
  isProductId,
  PLATFORM_SERVICES,
  PRODUCT_IDS,
  productList,
  PRODUCTS,
  stageLabel,
} from '../../packages/shared-utils/src/products';
import { SITES } from '../../packages/shared-utils/src/sites';

/**
 * Facts from documentation/products/*.md (the only allowed source of product claims).
 * If a product ships a release or picks a licence, update the brief first, then this table.
 */
const BRIEFS = {
  charts: {
    tagline: 'Data, beautifully understood.',
    license: 'MIT',
    version: '0.1.0',
    stage: 'released',
  },
  storage: {
    tagline: 'Your data. Your space. Your control.',
    license: 'Apache-2.0',
    version: '0.2.0',
    stage: 'released',
  },
  nano: {
    tagline: 'Small footprint. Powerful intelligence.',
    license: null,
    version: '0.1.0-dev',
    stage: 'in-development',
  },
  terminal: {
    tagline: 'Your infrastructure. One control plane.',
    license: null,
    version: '0.1.0',
    stage: 'pre-release',
  },
} as const;

const looksLikeLink = (value: string) => /^(https?:)?\/\//i.test(value) || /^www\./i.test(value);

describe('product registry', () => {
  it('has exactly the four products, in order', () => {
    expect([...PRODUCT_IDS]).toEqual(['charts', 'storage', 'nano', 'terminal']);
    expect(Object.keys(PRODUCTS).sort()).toEqual([...PRODUCT_IDS].sort());
    expect(productList().map((p) => p.id)).toEqual([...PRODUCT_IDS]);
  });

  it('isProductId accepts products only', () => {
    for (const id of PRODUCT_IDS) expect(isProductId(id)).toBe(true);
    for (const id of ['main', 'account', 'docs', 'status', '', 'Charts']) {
      expect(isProductId(id)).toBe(false);
    }
  });

  it('every product has a consistent identity', () => {
    for (const product of productList()) {
      expect(product.id in PRODUCTS).toBe(true);
      expect(product.name).toBe(`JAFARI ${product.shortName}`);
      expect(product.domain).toBe(`${product.id}.jafari.tech`);
      expect(product.domain).toBe(SITES[product.id].domain);
      expect(product.summary.length).toBeGreaterThan(40);
      expect(product.category.trim()).not.toBe('');
      expect(product.platform.trim()).not.toBe('');
    }
  });

  it('domains are unique', () => {
    const domains = productList().map((p) => p.domain);
    expect(new Set(domains).size).toBe(domains.length);
  });

  it('accents come from the design tokens', () => {
    for (const product of productList()) {
      expect(product.accent).toBe(productAccent[product.id]);
      expect(product.accent).toMatch(/^#[0-9A-F]{6}$/i);
    }
    expect(new Set(productList().map((p) => p.accent.toLowerCase())).size).toBe(4);
  });

  it('every product links to its repository under github.com/startupjafari', () => {
    expect(GITHUB_ORG).toBe('https://github.com/startupjafari');
    for (const product of productList()) {
      expect(product.repository).toBe(`${GITHUB_ORG}/jafari-${product.id}`);
      // Docs live in the product repository (no docs site is deployed anywhere).
      expect(product.docs.startsWith(product.repository)).toBe(true);
      expect(new URL(product.docs).hostname).toBe('github.com');
    }
  });

  it('taglines, licences, versions and stages match the briefs', () => {
    for (const product of productList()) {
      const brief = BRIEFS[product.id];
      expect(product.tagline, product.id).toBe(brief.tagline);
      expect(product.license, product.id).toBe(brief.license);
      expect(product.status.version, product.id).toBe(brief.version);
      expect(product.status.stage, product.id).toBe(brief.stage);
    }
  });

  it('Nano and Terminal have no licence and are never described as open source', () => {
    for (const id of ['nano', 'terminal'] as const) {
      const product = PRODUCTS[id];
      expect(product.license).toBeNull();
      const text = [
        product.name,
        product.tagline,
        product.summary,
        product.category,
        product.status.label,
      ]
        .join(' ')
        .toLowerCase();
      expect(text).not.toMatch(/open[ -]?source/);
    }
  });

  it('a product without a licence is not marked as released', () => {
    for (const product of productList()) {
      if (product.license === null) expect(product.status.stage).not.toBe('released');
    }
  });

  it('status labels state the real version and never overstate the stage', () => {
    for (const product of productList()) {
      expect(product.status.label).toContain(product.status.version);
      if (product.status.stage !== 'released') {
        expect(product.status.label.toLowerCase()).toMatch(/pre-release|in development/);
      }
      if (product.status.stage === 'in-development') {
        expect(product.status.version).toMatch(/-dev$/);
      }
    }
  });

  it('stageLabel names every stage', () => {
    expect(stageLabel('released')).toBe('Released');
    expect(stageLabel('pre-release')).toBe('Pre-release');
    expect(stageLabel('in-development')).toBe('In development');
  });
});

describe('planned platform services', () => {
  it('are Account, Docs and Status on *.jafari.tech, all planned', () => {
    expect(PLATFORM_SERVICES.map((s) => s.id)).toEqual(['account', 'docs', 'status']);
    for (const service of PLATFORM_SERVICES) {
      expect(service.state).toBe('planned');
      expect(service.domain).toBe(`${service.id}.jafari.tech`);
      expect(service.name).toMatch(/^JAFARI /);
    }
  });

  it('carry no field that looks like a link', () => {
    for (const service of PLATFORM_SERVICES) {
      for (const [key, value] of Object.entries(service)) {
        expect(['url', 'href', 'link', 'website'], `field ${key}`).not.toContain(key.toLowerCase());
        if (typeof value === 'string')
          expect(looksLikeLink(value), `${service.id}.${key}`).toBe(false);
      }
    }
  });

  it('do not collide with product or site domains', () => {
    const taken = new Set(Object.values(SITES).map((s) => s.domain));
    for (const service of PLATFORM_SERVICES) expect(taken.has(service.domain)).toBe(false);
  });
});
