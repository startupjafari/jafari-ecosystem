# syntax=docker/dockerfile:1
#
# Builds the JAFARI website (apps/ecosystem → dist/) and serves it with Caddy as a non-root user.
# Driven by ./deploy.sh (`up container` locally, `server install|update` on a host); by hand:
#
#   docker build -f deploy/docker/Dockerfile -t jafari-ecosystem-site:local .
#   docker run --rm -p 127.0.0.1:8080:8080 jafari-ecosystem-site:local
#   curl http://127.0.0.1:8080/healthz
#
# Build context = repository root; deploy/docker/Dockerfile.dockerignore keeps node_modules,
# dist folders and git metadata out of it. For reproducible builds pin both base images by
# digest (node:24-bookworm-slim@sha256:…); Dependabot (.github/dependabot.yml) updates them.

# ---------------------------------------------------------------- build
FROM node:24-bookworm-slim AS build
ENV CI=true
# Same pnpm as package.json "packageManager".
RUN npm install --global --no-fund --no-audit pnpm@12.23.0
WORKDIR /repo
COPY . .
RUN --mount=type=cache,id=jafari-pnpm-store,target=/pnpm-store \
    pnpm install --frozen-lockfile --store-dir /pnpm-store
RUN pnpm build \
 && node scripts/csp-hash.mjs --check deploy/docker/Caddyfile

# ---------------------------------------------------------------- serve
FROM caddy:2-alpine AS serve
# deploy.sh prunes old images of this project by this label only.
LABEL tech.jafari.project=jafari-ecosystem
RUN addgroup -S -g 10001 jafari \
 && adduser -S -D -H -u 10001 -G jafari -h /var/lib/jafari jafari \
 && mkdir -p /var/lib/jafari/data /var/lib/jafari/config \
 && chown -R 10001:10001 /var/lib/jafari
# Caddy's state (unused with admin/auto_https off, but it must be writable) lives here,
# so the root filesystem can be mounted read-only (see compose.yaml).
ENV XDG_DATA_HOME=/var/lib/jafari/data \
    XDG_CONFIG_HOME=/var/lib/jafari/config
COPY deploy/docker/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /repo/dist /srv/jafari/site
USER 10001:10001
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
