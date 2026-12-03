import { join } from 'node:path';
import { REPO_ROOT } from './sites';

/** One JSON file per (project, site) measurement, merged by global-teardown.ts. */
export const PERF_DIR = join(REPO_ROOT, 'test-results', 'perf');
export const PERF_FILE = join(REPO_ROOT, 'test-results', 'perf.json');
