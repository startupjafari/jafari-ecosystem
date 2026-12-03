/**
 * Product facts for nano.jafari.tech.
 *
 * Every claim on this site comes from documentation/products/nano.md (verified
 * against ../jafari-nano). Recorded transcripts are copied from the repository
 * files named next to them; nothing here is invented or rounded up.
 */
import { PRODUCTS } from '@jafari/shared-utils';

export const NANO = PRODUCTS.nano;

/** https://github.com/startupjafari/jafari-nano */
export const REPO = NANO.repository;

/** A file in the repository on GitHub (main branch). */
export const repoFile = (path: string) => `${REPO}/blob/main/${path}`;
/** A directory in the repository on GitHub (main branch). */
export const repoTree = (path: string) => `${REPO}/tree/main/${path}`;

/** The recorded profile A session that the hero, the trace and the CLI section replay. */
export const RECORDING = {
  date: '2026-12-02',
  dir: 'docs/bench/results/profile-a-e2e',
  script: 'scripts/profile-a-e2e.sh',
  machine: 'Intel i5-12400 under WSL2',
  container: 'Docker profile A (2 vCPU / 2 GiB)',
  model: 'Qwen3.5-0.8B Q4_K_M',
} as const;

/** Where the measured numbers come from (brief §8). */
export const MEASURED = {
  source: 'docs/REPORT.md §10–12',
  machine: 'one Intel i5-12400 under WSL2, CPU only (AVX2)',
  profiles: 'device profiles emulated in Docker',
} as const;
