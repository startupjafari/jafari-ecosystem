# syntax=docker/dockerfile:1
#
# Builds the five JAFARI websites and serves them with Caddy as a non-root user.
# Example only — nothing is deployed from this repository. See DEPLOYMENT.md, "Option D".
#
#   docker build -f deploy/docker/Dockerfile -t jafari-sites:local .
#   docker run --rm -p 8080:8080 jafari-sites:local
#   curl -H 'Host: charts.jafari.tech' http://localhost:8080/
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
# Empty = production cross-site links (https://*.jafari.tech). "local" = localhost:5300–5304.
ARG JAFARI_LINKS=
RUN JAFARI_LINKS="${JAFARI_LINKS}" pnpm -r \
      --filter './apps/*' --filter '!@jafari/design-system-docs' run build \
 && node scripts/csp-hash.mjs --check deploy/docker/Caddyfile

# ---------------------------------------------------------------- serve
FROM caddy:2-alpine AS serve
RUN addgroup -S -g 10001 jafari \
 && adduser -S -D -H -u 10001 -G jafari -h /var/lib/jafari jafari \
 && mkdir -p /var/lib/jafari/data /var/lib/jafari/config \
 && chown -R 10001:10001 /var/lib/jafari
# Caddy's state (unused with admin/auto_https off, but it must be writable) lives here,
# so the root filesystem can be mounted read-only (see compose.yaml).
ENV XDG_DATA_HOME=/var/lib/jafari/data \
    XDG_CONFIG_HOME=/var/lib/jafari/config
COPY deploy/docker/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /repo/apps/main/dist /srv/jafari/main
COPY --from=build /repo/apps/charts/dist /srv/jafari/charts
COPY --from=build /repo/apps/storage/dist /srv/jafari/storage
COPY --from=build /repo/apps/nano/dist /srv/jafari/nano
COPY --from=build /repo/apps/terminal/dist /srv/jafari/terminal
USER 10001:10001
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
