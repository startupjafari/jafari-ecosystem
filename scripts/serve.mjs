#!/usr/bin/env node
/**
 * Static preview server for the built sites — behaves like the production
 * static hosting described in DEPLOYMENT.md (clean URLs, 404.html, long cache
 * for hashed assets). No dependencies.
 *
 *   node scripts/serve.mjs              # all five sites on ports 5300–5304
 *   node scripts/serve.mjs charts nano  # only these
 */
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SITES = { main: 5300, charts: 5301, storage: 5302, nano: 5303, terminal: 5304 };
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

function send(res, path, status = 200) {
  const type = TYPES[extname(path)] ?? 'application/octet-stream';
  const immutable = path.includes(`${sep}assets${sep}`);
  res.writeHead(status, {
    'content-type': type,
    'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
  });
  createReadStream(path).pipe(res);
}

function serve(site, port) {
  const dist = join(root, 'apps', site, 'dist');
  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', `http://localhost:${port}`);
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      res.writeHead(400).end('Bad request');
      return;
    }
    const target = normalize(join(dist, pathname));
    if (!target.startsWith(dist)) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    // Same resolution as the nginx/Caddy configs in deploy/: the file itself, or
    // <path>/index.html for clean URLs; everything else is a 404 with 404.html.
    const candidates = extname(pathname) ? [target] : [join(target, 'index.html')];
    for (const file of candidates) {
      if (await isFile(file)) {
        send(res, file);
        return;
      }
    }
    const notFound = join(dist, '404.html');
    if (await isFile(notFound)) send(res, notFound, 404);
    else res.writeHead(404).end('Not found');
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`${site.padEnd(9)} http://localhost:${port}`);
  });
}

const wanted = process.argv.slice(2);
for (const [site, port] of Object.entries(SITES)) {
  if (wanted.length === 0 || wanted.includes(site)) serve(site, port);
}
