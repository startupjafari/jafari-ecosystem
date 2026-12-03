import { productAccent, type ProductId } from '@jafari/design-tokens';

export type { ProductId };

/**
 * Release stage, stated honestly. Sites must not present a product as more
 * finished than its stage says.
 * - `released`: a public release exists (npm package, GitHub Release, image).
 * - `pre-release`: code is complete for a first version, nothing is published yet.
 * - `in-development`: under active development, no release.
 */
export type ReleaseStage = 'released' | 'pre-release' | 'in-development';

export interface ProductStatus {
  version: string;
  stage: ReleaseStage;
  /** Short human label, e.g. "v0.1.0 on npm". */
  label: string;
}

export interface Product {
  id: ProductId;
  /** Full brand name, e.g. "JAFARI Charts". */
  name: string;
  /** Name without the parent brand, e.g. "Charts". */
  shortName: string;
  domain: string;
  category: string;
  /** Positioning line. */
  tagline: string;
  /** One or two sentences: what it is. */
  summary: string;
  /** Canonical accent colour (dark theme). Use CSS `--jf-<id>` in styles. */
  accent: string;
  status: ProductStatus;
  /** SPDX id, or null when the owner has not chosen a licence yet. */
  license: string | null;
  repository: string;
  /** Where the real documentation lives today. */
  docs: string;
  /** Technologies, for structured data and footers. */
  platform: string;
}

export const GITHUB_ORG = 'https://github.com/startupjafari';

export const PRODUCT_IDS: readonly ProductId[] = ['charts', 'storage', 'nano', 'terminal'];

export const PRODUCTS: Readonly<Record<ProductId, Product>> = {
  charts: {
    id: 'charts',
    name: 'JAFARI Charts',
    shortName: 'Charts',
    domain: 'charts.jafari.tech',
    category: 'Data Visualization',
    tagline: 'Data, beautifully understood.',
    summary:
      'A self-contained React chart library with its own math core, SVG and Canvas renderers, and accessibility built in.',
    accent: productAccent.charts,
    status: { version: '0.1.0', stage: 'released', label: 'v0.1.0 on npm' },
    license: 'MIT',
    repository: `${GITHUB_ORG}/jafari-charts`,
    docs: `${GITHUB_ORG}/jafari-charts#readme`,
    platform: 'React 18.2+ · TypeScript',
  },
  storage: {
    id: 'storage',
    name: 'JAFARI Storage',
    shortName: 'Storage',
    domain: 'storage.jafari.tech',
    category: 'Object Storage',
    tagline: 'Your data. Your space. Your control.',
    summary:
      'A self-hosted, S3-compatible object storage engine written in Rust, with encryption at rest, clustering, search and an operator console.',
    accent: productAccent.storage,
    status: { version: '0.2.0', stage: 'released', label: 'v0.2.0 release' },
    license: 'Apache-2.0',
    repository: `${GITHUB_ORG}/jafari-storage`,
    docs: `${GITHUB_ORG}/jafari-storage/tree/main/docs`,
    platform: 'Linux · Docker · Kubernetes',
  },
  nano: {
    id: 'nano',
    name: 'JAFARI Nano',
    shortName: 'Nano',
    domain: 'nano.jafari.tech',
    category: 'AI Runtime',
    tagline: 'Small footprint. Powerful intelligence.',
    summary:
      'A CPU-first local AI engine that answers each request by the cheapest path that is good enough: algorithms, specialists, local knowledge, then compact models.',
    accent: productAccent.nano,
    status: { version: '0.1.0-dev', stage: 'in-development', label: 'In development · v0.1.0-dev' },
    license: null,
    repository: `${GITHUB_ORG}/jafari-nano`,
    docs: `${GITHUB_ORG}/jafari-nano/tree/main/docs`,
    platform: 'Linux x86_64 · Rust',
  },
  terminal: {
    id: 'terminal',
    name: 'JAFARI Terminal',
    shortName: 'Terminal',
    domain: 'terminal.jafari.tech',
    category: 'Infrastructure & DevOps',
    tagline: 'Your infrastructure. One control plane.',
    summary:
      'A local-first desktop and CLI for terminals, SSH, SFTP, tunnels and workspaces, built on one Rust core.',
    accent: productAccent.terminal,
    status: { version: '0.1.0', stage: 'pre-release', label: 'Pre-release · v0.1.0' },
    license: null,
    repository: `${GITHUB_ORG}/jafari-terminal`,
    docs: `${GITHUB_ORG}/jafari-terminal/tree/main/docs/user`,
    platform: 'Desktop + CLI · Tauri 2 + Rust',
  },
};

export const productList = (): Product[] => PRODUCT_IDS.map((id) => PRODUCTS[id]);

export function isProductId(value: string): value is ProductId {
  return (PRODUCT_IDS as readonly string[]).includes(value);
}

export function stageLabel(stage: ReleaseStage): string {
  switch (stage) {
    case 'released':
      return 'Released';
    case 'pre-release':
      return 'Pre-release';
    case 'in-development':
      return 'In development';
  }
}

export type PlatformServiceId = 'account' | 'docs' | 'status';

export interface PlatformService {
  id: PlatformServiceId;
  name: string;
  domain: string;
  purpose: string;
  /** None of these services exist yet; they are reserved in the architecture. */
  state: 'planned';
}

/** Shared infrastructure reserved for the future. Never link to these domains. */
export const PLATFORM_SERVICES: readonly PlatformService[] = [
  {
    id: 'account',
    name: 'JAFARI Account',
    domain: 'account.jafari.tech',
    purpose: 'One identity across products.',
    state: 'planned',
  },
  {
    id: 'docs',
    name: 'JAFARI Docs',
    domain: 'docs.jafari.tech',
    purpose: 'Unified documentation for every product.',
    state: 'planned',
  },
  {
    id: 'status',
    name: 'JAFARI Status',
    domain: 'status.jafari.tech',
    purpose: 'Public service health and incidents.',
    state: 'planned',
  },
];
