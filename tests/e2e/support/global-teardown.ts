/**
 * Merges the per-test performance records written by performance.spec.ts
 * (test-results/perf/*.json) into one file: test-results/perf.json.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PERF_DIR, PERF_FILE } from './perf-paths';

export default function globalTeardown(): void {
  if (!existsSync(PERF_DIR)) return;
  const records = readdirSync(PERF_DIR)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => JSON.parse(readFileSync(join(PERF_DIR, file), 'utf8')) as unknown);
  if (records.length === 0) return;
  writeFileSync(
    PERF_FILE,
    `${JSON.stringify({ generatedAt: new Date().toISOString(), records }, null, 2)}\n`,
  );
}
