import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
const root = resolve(new URL('../dist', import.meta.url).pathname);
const portFlag = process.argv.indexOf('--port');
const hostFlag = process.argv.indexOf('--host');
// Static preview of the built site (root dist/). Loopback by default; `./deploy.sh up preview`
// passes --host/--port from DEPLOY_HOST_BIND / DEPLOY_PORT_PREVIEW.
const port = Number(
  (portFlag >= 0 ? process.argv[portFlag + 1] : null) || process.env.PORT || 3001,
);
const host = (hostFlag >= 0 ? process.argv[hostFlag + 1] : null) || '127.0.0.1';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};
createServer(async (req, res) => {
  try {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    let path = resolve(root, '.' + pathname);
    if (path !== root && !path.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    let code = 200;
    try {
      if ((await stat(path)).isDirectory()) path = resolve(path, 'index.html');
      await stat(path);
    } catch {
      const locale = pathname.split('/')[1];
      path = resolve(root, ['ru', 'kz', 'en'].includes(locale) ? locale + '/404.html' : '404.html');
      code = 404;
    }
    const body = await readFile(path);
    res.writeHead(code, {
      'Content-Type': types[extname(path)] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(500).end();
  }
}).listen(port, host, () => console.log(`JAFARI preview on http://${host}:${port}`));
