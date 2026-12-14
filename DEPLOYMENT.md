# Deployment

Status: Unreleased · Last updated 2026-12-14

> **Nothing is deployed yet.** No DNS record or certificate exists for `jafari.tech`. Creating DNS
> records, servers and deployments is the owner's decision; this document describes the one
> supported path for when that happens.

Contents: [1 Model](#1-model) · [2 Server form](#2-server-form) · [3 First install](#3-first-install) ·
[4 Update and rollback](#4-update-and-rollback) · [5 TLS in front](#5-tls-in-front) ·
[6 DNS](#6-dns) · [7 Security headers](#7-security-headers) ·
[8 Post-deploy checklist](#8-post-deploy-checklist) · [9 External setup](#9-what-needs-external-setup)

## 1. Model

One static website, `apps/ecosystem`: Vite builds the client, an SSR build renders every page and
`scripts/build-ecosystem.mjs` writes real HTML files into `dist/` (30 pages in RU/KZ/EN, per-locale
404 pages, language entry redirects, `sitemap.xml`, `robots.txt`). There is no backend, no database,
no analytics and no secret in the site. Canonical and Open Graph URLs come from `ORIGIN` in
`apps/ecosystem/src/routing.ts` and are baked in at build time.

There is exactly **one server path**: the Docker image in [`deploy/docker/`](deploy/docker/), driven
by `./deploy.sh server` over ssh. Run the same image locally with `./deploy.sh up container`.

## 2. Server form

| File                                    | Role                                                                                        |
| --------------------------------------- | ------------------------------------------------------------------------------------------- |
| `deploy/docker/Dockerfile`              | Stage 1: `pnpm install --frozen-lockfile`, `pnpm build`, CSP check. Stage 2: Caddy, `dist/` |
| `deploy/docker/Caddyfile`               | Plain HTTP on `:8080`, any Host; headers, caching, per-locale 404, `/healthz`               |
| `deploy/docker/compose.yaml`            | One service; read-only root filesystem, no capabilities, non-root UID 10001, no volumes     |
| `deploy/docker/Dockerfile.dockerignore` | Keeps `node_modules`, `dist`, `.git`, `.deploy`, `deploy.env` out of the build context      |

Names include the instance suffix `DEPLOY_NAME` (default `main`): compose project
`jafari-ecosystem-<name>`, container `jafari-ecosystem-<name>-site`, image
`jafari-ecosystem-site:<name>`, labels `tech.jafari.project=jafari-ecosystem` and
`tech.jafari.instance=<name>`. `down` and image pruning touch only these.

## 3. First install

Requirements on the server: Docker Engine with the compose plugin, and an ssh user that can run
`docker` without sudo (member of the `docker` group). Nothing else — the image is built on the
server from the shipped sources, so the server needs no access to the private GitHub repository.

```bash
# deploy.env (or --host): DEPLOY_HOST=deploy@203.0.113.10, optional DEPLOY_SSH_OPTS="-p 2222"
./deploy.sh server install --dry-run      # print the ssh commands first
./deploy.sh server install                # ships origin/main
./deploy.sh server status                 # server  running  http://127.0.0.1:8080/ (origin/main@…)
```

`install` runs `git archive <ref>` locally, unpacks it to `~/jafari-ecosystem/src` on the server
(`DEPLOY_SERVER_DIR`), runs `docker compose up -d --build` and waits for `/healthz`. It refuses to
run when the directory is already installed (use `update`).

## 4. Update and rollback

```bash
./deploy.sh server update                 # origin/main again (fetched first)
./deploy.sh server update v0.3.0          # a tag, branch or commit
./deploy.sh server update <previous ref>  # rollback = update to the previous ref
```

The new sources replace `src/`; the previous ones stay in `src.prev/`. `~/jafari-ecosystem/state`
records the current and previous deployed ref (`server status` shows the current one). Compose
builds the new image before replacing the container, so a failed build leaves the running site
untouched. The site has no data, so an update loses nothing and `server backup` exits 2 — any
version is rebuilt from git. `server down` stops the container and keeps the sources; `server logs`
tails the container log.

## 5. TLS in front

The container serves plain HTTP on `127.0.0.1:8080` of the server (`DEPLOY_SERVER_BIND`,
`DEPLOY_PORT_SERVER`). Put a TLS-terminating reverse proxy in front of it — for example a host-level
Caddy, which obtains and renews certificates by itself once DNS points at the server and ports
80/443 are open:

```caddyfile
jafari.tech {
	reverse_proxy 127.0.0.1:8080
}
www.jafari.tech {
	redir https://jafari.tech{uri} 301
}
```

The container trusts `X-Forwarded-*` only from private networks. HSTS starts at `max-age=86400`;
raise it to `max-age=31536000; includeSubDomains` only after HTTPS has worked for a while, and do
**not** add `preload` without an explicit owner decision (it is hard to undo).

## 6. DNS

Not set up. Records the owner will need (documentation addresses — replace them):

| Name              | Type                | Value                                                |
| ----------------- | ------------------- | ---------------------------------------------------- |
| `jafari.tech`     | `A` + `AAAA`        | `203.0.113.10` / `2001:db8::10`                      |
| `www.jafari.tech` | `CNAME`             | `jafari.tech.` (redirected to the apex by the proxy) |
| `jafari.tech`     | `CAA` (recommended) | `0 issue "letsencrypt.org"`                          |

Reserved, **do not create yet**: `account.jafari.tech`, `docs.jafari.tech`, `status.jafari.tech`
(planned services, never linked; a dangling record invites subdomain takeover). Before launch, set
`ORIGIN` in `apps/ecosystem/src/routing.ts` to the production origin so canonical, hreflang, sitemap
and Open Graph URLs point at it.

## 7. Security headers

Set by `deploy/docker/Caddyfile` on every response, including 404 pages: `Content-Security-Policy`,
`Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`,
`X-Frame-Options`, `Cross-Origin-Opener-Policy`; `Server` removed. `/assets/*` is
`public, max-age=31536000, immutable`, everything else `no-cache`.

### Content-Security-Policy

`script-src 'self'` plus one `'sha256-…'` per inline script of the build: the theme boot script in
every page and the language entry redirects (one per unprefixed page). `style-src` needs
`'unsafe-inline'` for the `style=""` attributes of the motion system. When an inline script or a page
path changes, the hashes change: `node scripts/csp-hash.mjs` prints the new `script-src`, and
`pnpm check:site` (part of `./deploy.sh test` and CI) fails until `deploy/docker/Caddyfile` is
updated. The image build runs the same check.

## 8. Post-deploy checklist

- [ ] `./deploy.sh server status` prints `running` with the intended ref.
- [ ] `curl -sSI https://jafari.tech/en/` shows the §7 headers; `/assets/<file>` is `immutable`.
- [ ] `https://jafari.tech/` redirects (script) to the saved/browser language; `/ru/`, `/kz/`,
      `/en/` and every sitemap URL return 200; `/en/about` redirects to `/en/about/`.
- [ ] `https://jafari.tech/kz/does-not-exist` returns 404 with the Kazakh 404 page (`noindex`).
- [ ] Browser DevTools console: no CSP violation on a page of each locale; theme switch works.
- [ ] `sitemap.xml` and `og:image` URLs use the production origin.
- [ ] The previous ref is known for rollback (`~/jafari-ecosystem/state`).

## 9. What needs external setup

| Item         | What                                                                          |
| ------------ | ----------------------------------------------------------------------------- |
| Domain & DNS | Records of §6 at the DNS provider of `jafari.tech`                            |
| Server       | A host with Docker + compose; an ssh user in the `docker` group               |
| TLS proxy    | Host-level Caddy (or another proxy) in front of `127.0.0.1:8080`              |
| Origin       | `ORIGIN` in `apps/ecosystem/src/routing.ts` set to the production origin      |
| Analytics    | **None included.** Adding any requires a privacy-page update and a CSP change |
