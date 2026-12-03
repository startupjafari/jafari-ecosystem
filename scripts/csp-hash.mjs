#!/usr/bin/env node
/**
 * Prints the Content-Security-Policy hash source ('sha256-…') for every inline
 * <script> in a built JAFARI site, so a strict `script-src` can allow the
 * theme boot script without 'unsafe-inline'. See DEPLOYMENT.md, "Security headers".
 *
 *   node scripts/csp-hash.mjs main             # one site: apps/main/dist
 *   node scripts/csp-hash.mjs                  # every site that has a dist folder
 *   node scripts/csp-hash.mjs path/to/dist     # any folder (or a single .html file)
 *   node scripts/csp-hash.mjs --json main      # machine-readable output
 *   node scripts/csp-hash.mjs --check deploy/caddy/Caddyfile --check deploy/static/_headers
 *                                              # fail if a config lacks a current hash
 *
 * Only executable inline scripts are hashed (no `src`, type absent / JavaScript /
 * module / importmap). Data blocks such as JSON-LD are not subject to CSP and are
 * skipped. Run it after `pnpm build`; no dependencies.
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SITES = ['main', 'charts', 'storage', 'nano', 'terminal'];
const EXECUTABLE_TYPES = new Set([
  '',
  'module',
  'importmap',
  'text/javascript',
  'application/javascript',
  'application/ecmascript',
  'text/ecmascript',
]);

function usage(message) {
  if (message) console.error(`csp-hash: ${message}\n`);
  console.error(
    'usage: node scripts/csp-hash.mjs [--json] [--check <file>]... [site|path]...\n' +
      `       sites: ${SITES.join(', ')} (default: every site with a dist folder)`,
  );
  process.exit(2);
}

function parseArgs(argv) {
  const options = { json: false, check: [], targets: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') options.json = true;
    else if (arg === '--check') {
      const file = argv[(i += 1)];
      if (!file) usage('--check needs a file');
      options.check.push(file);
    } else if (arg === '-h' || arg === '--help') usage();
    else if (arg.startsWith('-')) usage(`unknown option ${arg}`);
    else options.targets.push(arg);
  }
  return options;
}

function resolveTarget(target) {
  if (SITES.includes(target)) {
    return { name: target, path: join(root, 'apps', target, 'dist') };
  }
  return { name: target, path: resolve(target) };
}

async function htmlFiles(path) {
  const info = await stat(path);
  if (info.isFile()) return path.endsWith('.html') ? [path] : [];
  const files = [];
  for (const entry of await readdir(path, { withFileTypes: true })) {
    const full = join(path, entry.name);
    if (entry.isDirectory()) files.push(...(await htmlFiles(full)));
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(full);
  }
  return files.sort();
}

function attribute(attrs, name) {
  const match = attrs.match(
    new RegExp(`(?:^|\\s)${name}(?:\\s*=\\s*("[^"]*"|'[^']*'|[^\\s>]+))?`, 'i'),
  );
  if (!match) return null;
  return (match[1] ?? '').replace(/^["']|["']$/g, '');
}

/** Returns the inline scripts the browser would execute (and so check against CSP). */
function inlineScripts(html) {
  const scripts = [];
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const [, attrs, body] = match;
    if (attribute(attrs, 'src') !== null) continue;
    const type = (attribute(attrs, 'type') ?? '').trim().toLowerCase();
    if (!EXECUTABLE_TYPES.has(type)) continue;
    scripts.push(body);
  }
  return scripts;
}

/** CSP hashes the script text as UTF-8 after the HTML parser normalised newlines. */
function cspHash(source) {
  const text = source.replace(/\r\n?/g, '\n');
  return `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;
}

async function analyse({ name, path }) {
  if (!existsSync(path)) {
    throw new Error(
      `${name}: ${relative(root, path) || path} not found — run \`pnpm build\` first`,
    );
  }
  const files = await htmlFiles(path);
  if (files.length === 0) throw new Error(`${name}: no .html files in ${path}`);
  const hashes = new Map();
  let styleAttributes = 0;
  let styleElements = 0;
  let eventHandlers = 0;
  for (const file of files) {
    const html = await readFile(file, 'utf8');
    for (const script of inlineScripts(html)) {
      const hash = cspHash(script);
      if (!hashes.has(hash)) hashes.set(hash, { bytes: Buffer.byteLength(script), files: [] });
      hashes.get(hash).files.push(relative(path, file) || file);
    }
    // Things a strict CSP would also block (reported, not hashed).
    const body = html.replace(/<script\b[\s\S]*?<\/script\s*>/gi, '');
    if (/<[a-z][^>]*\sstyle\s*=/i.test(body)) styleAttributes += 1;
    if (/<style\b/i.test(body)) styleElements += 1;
    if (/<[a-z][^>]*\son[a-z]+\s*=/i.test(body)) eventHandlers += 1;
  }
  return {
    site: name,
    dist: relative(root, path) || path,
    htmlFiles: files.length,
    hashes: [...hashes].map(([hash, info]) => ({ hash, ...info })),
    filesWithStyleAttributes: styleAttributes,
    filesWithStyleElements: styleElements,
    filesWithEventHandlerAttributes: eventHandlers,
  };
}

async function checkConfigs(configFiles, hashes) {
  let missing = 0;
  for (const file of configFiles) {
    const text = await readFile(resolve(file), 'utf8');
    const present = new Set(text.match(/'sha256-[A-Za-z0-9+/=]+'/g) ?? []);
    for (const hash of hashes) {
      if (!present.has(hash)) {
        console.error(`✗ ${file}: missing ${hash}`);
        missing += 1;
      }
    }
    for (const hash of present) {
      if (!hashes.includes(hash))
        console.warn(`! ${file}: ${hash} is not used by the build (stale?)`);
    }
    if (hashes.every((hash) => present.has(hash))) console.log(`✓ ${file}`);
  }
  return missing;
}

const options = parseArgs(process.argv.slice(2));
const targets =
  options.targets.length > 0
    ? options.targets.map(resolveTarget)
    : SITES.map(resolveTarget).filter((target) => existsSync(target.path));
if (targets.length === 0) usage('no built site found — run `pnpm build` first');

let results;
try {
  results = await Promise.all(targets.map(analyse));
} catch (error) {
  console.error(`csp-hash: ${error.message}`);
  process.exit(1);
}
const allHashes = [...new Set(results.flatMap((result) => result.hashes.map((h) => h.hash)))];
const directive = `script-src 'self'${allHashes.map((hash) => ` ${hash}`).join('')}`;

if (options.json) {
  console.log(JSON.stringify({ results, hashes: allHashes, scriptSrc: directive }, null, 2));
} else {
  for (const result of results) {
    console.log(`${result.site} (${result.dist}): ${result.htmlFiles} HTML file(s)`);
    if (result.hashes.length === 0) console.log('  no inline scripts');
    for (const { hash, bytes, files } of result.hashes) {
      console.log(`  ${hash}  ${bytes} bytes, in ${files.length}/${result.htmlFiles} file(s)`);
    }
    if (result.filesWithStyleAttributes > 0) {
      console.log(
        `  note: inline style="" attributes in ${result.filesWithStyleAttributes} file(s) — style-src needs 'unsafe-inline'`,
      );
    }
    if (result.filesWithStyleElements > 0) {
      console.log(`  note: <style> elements in ${result.filesWithStyleElements} file(s)`);
    }
    if (result.filesWithEventHandlerAttributes > 0) {
      console.log(
        `  warning: inline on*="" handlers in ${result.filesWithEventHandlerAttributes} file(s) — blocked by script-src`,
      );
    }
  }
  console.log(`\n${directive}`);
}

if (options.check.length > 0) {
  const missing = await checkConfigs(options.check, allHashes);
  if (missing > 0) {
    console.error(
      `\ncsp-hash: ${missing} hash(es) missing — update the CSP in the files above (DEPLOYMENT.md, "Security headers").`,
    );
    process.exit(1);
  }
}
