/**
 * Documentation entry points per product. Every link points at a file or
 * folder that exists on the `main` branch of the product repository (checked
 * 2026-12-03) or at the npm package page; all are named in the product briefs.
 */
import { PRODUCTS, type ProductId } from '@jafari/shared-utils';
import { CHARTS_NPM_URL, repoFile, repoFolder } from './links';

export interface DocLink {
  title: string;
  /** Path or identifier shown in mono. */
  path: string;
  href: string;
  description: string;
}

export interface DocGroup {
  label: string;
  links: readonly DocLink[];
}

export interface ProductDocs {
  id: ProductId;
  /** First step, as a command or plain words. */
  start: { kind: 'command' | 'text'; value: string };
  note?: string;
  groups: readonly DocGroup[];
}

export const PRODUCT_DOCS: readonly ProductDocs[] = [
  {
    id: 'charts',
    start: { kind: 'command', value: 'pnpm add @startupjafari/charts' },
    note: 'The documentation app in the repository (apps/docs) is not deployed. The README is the reference.',
    groups: [
      {
        label: 'Start',
        links: [
          {
            title: 'README',
            path: 'README.md',
            href: PRODUCTS.charts.docs,
            description:
              'Install, quick start, every chart, theming, accessibility and server rendering.',
          },
          {
            title: 'npm package',
            path: '@startupjafari/charts',
            href: CHARTS_NPM_URL,
            description: 'The published 0.1.0 package and its versions.',
          },
        ],
      },
      {
        label: 'Reference',
        links: [
          {
            title: 'Benchmarks',
            path: 'benchmarks/results/REPORT.md',
            href: repoFile('charts', 'benchmarks/results/REPORT.md'),
            description: 'Runtime measurements with machine, browser and date.',
          },
          {
            title: 'Changelog',
            path: 'CHANGELOG.md',
            href: repoFile('charts', 'CHANGELOG.md'),
            description: 'What changed in each release.',
          },
          {
            title: 'Roadmap',
            path: 'ROADMAP.md',
            href: repoFile('charts', 'ROADMAP.md'),
            description: 'Phases done, and what is planned for later.',
          },
        ],
      },
    ],
  },
  {
    id: 'storage',
    start: { kind: 'command', value: 'cargo build --release -p storage-server' },
    groups: [
      {
        label: 'Start',
        links: [
          {
            title: 'README',
            path: 'README.md',
            href: `${PRODUCTS.storage.repository}#readme`,
            description:
              'What works today, quick start, Docker, Kubernetes, CLI and configuration.',
          },
          {
            title: 'Releases',
            path: 'releases',
            href: `${PRODUCTS.storage.repository}/releases`,
            description: 'Linux x86_64 and aarch64 archives with SHA256SUMS.',
          },
        ],
      },
      {
        label: 'Reference',
        links: [
          {
            title: 'S3 compatibility',
            path: 'docs/api/s3-compatibility.md',
            href: repoFile('storage', 'docs/api/s3-compatibility.md'),
            description: 'Supported, partial and unsupported operations, and the s3-tests result.',
          },
          {
            title: 'Benchmarks',
            path: 'docs/benchmarks.md',
            href: repoFile('storage', 'docs/benchmarks.md'),
            description: 'For spotting regressions, not absolute claims.',
          },
          {
            title: 'Documentation folder',
            path: 'docs/',
            href: repoFolder('storage', 'docs'),
            description: 'S3 compatibility, benchmarks and the JTP protocol specification.',
          },
          {
            title: 'Changelog',
            path: 'CHANGELOG.md',
            href: repoFile('storage', 'CHANGELOG.md'),
            description: 'Release notes, up to 0.2.0.',
          },
        ],
      },
    ],
  },
  {
    id: 'nano',
    start: { kind: 'command', value: 'cargo build --release -p jafari-nano' },
    note: 'Build from source on Linux x86_64; llama.cpp b12859 is downloaded separately. There are no installers.',
    groups: [
      {
        label: 'Start',
        links: [
          {
            title: 'README',
            path: 'README.md',
            href: `${PRODUCTS.nano.repository}#readme`,
            description: 'Quick start on Linux x86_64, what is inside and how it is checked.',
          },
        ],
      },
      {
        label: 'Reference',
        links: [
          {
            title: 'Architecture',
            path: 'docs/ARCHITECTURE.md',
            href: repoFile('nano', 'docs/ARCHITECTURE.md'),
            description: 'Principles, the request lifecycle, routes and components.',
          },
          {
            title: 'HTTP API',
            path: 'docs/api/README.md',
            href: repoFile('nano', 'docs/api/README.md'),
            description: 'Secure defaults, errors, OpenAI compatibility, jobs and every endpoint.',
          },
          {
            title: 'OpenAPI 3.1',
            path: 'docs/api/openapi.json',
            href: repoFile('nano', 'docs/api/openapi.json'),
            description: 'The machine-readable API description.',
          },
          {
            title: 'Engineering report',
            path: 'docs/REPORT.md',
            href: repoFile('nano', 'docs/REPORT.md'),
            description: 'Phases 1–12: what is built, what is not, measurements and limits.',
          },
        ],
      },
    ],
  },
  {
    id: 'terminal',
    start: { kind: 'text', value: 'Build from source: see the installation guide.' },
    groups: [
      {
        label: 'Use',
        links: [
          {
            title: 'Installation',
            path: 'docs/user/INSTALLATION.md',
            href: repoFile('terminal', 'docs/user/INSTALLATION.md'),
            description: 'System requirements per OS, portable mode and where data lives.',
          },
          {
            title: 'User guide',
            path: 'docs/user/USER_GUIDE.md',
            href: repoFile('terminal', 'docs/user/USER_GUIDE.md'),
            description: 'First launch, SSH, tabs and workspaces, the terminal, SFTP and tunnels.',
          },
          {
            title: 'CLI',
            path: 'docs/user/CLI.md',
            href: repoFile('terminal', 'docs/user/CLI.md'),
            description: 'The jafari command, passwords, exit codes and the link to Desktop.',
          },
          {
            title: 'Troubleshooting',
            path: 'docs/user/TROUBLESHOOTING.md',
            href: repoFile('terminal', 'docs/user/TROUBLESHOOTING.md'),
            description: 'Connections, passwords and the vault, rendering, the CLI and logs.',
          },
        ],
      },
      {
        label: 'Architecture and security',
        links: [
          {
            title: 'Architecture overview',
            path: 'docs/architecture/OVERVIEW.md',
            href: repoFile('terminal', 'docs/architecture/OVERVIEW.md'),
            description: 'Product boundaries, components, data flow and the session lifecycle.',
          },
          {
            title: 'Decision records',
            path: 'docs/architecture/ADR/README.md',
            href: repoFile('terminal', 'docs/architecture/ADR/README.md'),
            description: 'Each architecture decision, its alternatives and its consequences.',
          },
          {
            title: 'Threat model',
            path: 'docs/security/THREAT_MODEL.md',
            href: repoFile('terminal', 'docs/security/THREAT_MODEL.md'),
            description: 'Assets, trust boundaries, threats and mitigations, residual risks.',
          },
          {
            title: 'Security audit',
            path: 'docs/security/SECURITY_AUDIT.md',
            href: repoFile('terminal', 'docs/security/SECURITY_AUDIT.md'),
            description: 'The internal audit: findings, fixes and residual risks.',
          },
          {
            title: 'Changelog',
            path: 'CHANGELOG.md',
            href: repoFile('terminal', 'CHANGELOG.md'),
            description: 'Changes for the unpublished 0.1.0.',
          },
        ],
      },
    ],
  },
];
