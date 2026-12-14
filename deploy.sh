#!/usr/bin/env bash
# shellcheck disable=SC2016 # remote commands are single-quoted on purpose: they expand on the server
# deploy.sh — the single entry point to run, stop, switch and deploy the JAFARI website.
# Usage: ./deploy.sh help. Settings: deploy.env.example. Contract shared by the Jafari repos.
set -euo pipefail

# ------------------------------------------------------------------------------------------------
# Defaults. Override in deploy.env (repository root, git-ignored) or in the environment;
# the environment wins over deploy.env. Only DEPLOY_* names.
# ------------------------------------------------------------------------------------------------
declare -A DEFAULTS=(
  [DEPLOY_STATE_DIR]=".deploy"          # local state: pids/, logs/, data/, state
  [DEPLOY_NAME]="main"                  # instance suffix of Docker names (container, image, project)
  [DEPLOY_HOST_BIND]="127.0.0.1"        # local bind address; 0.0.0.0 exposes to the LAN (opt-in)
  [DEPLOY_PORT_SITE]="3001"             # component site: Vite dev server
  [DEPLOY_PORT_PREVIEW]="3002"          # component preview: static server of the built dist/
  [DEPLOY_PORT_CONTAINER]="8080"        # component container: local run of the server image
  [DEPLOY_SKIP_BUILD]="0"               # 1 = up preview/container without rebuilding
  [DEPLOY_HOST]=""                      # ssh target of `server`, e.g. deploy@203.0.113.10
  [DEPLOY_SSH_OPTS]=""                  # extra ssh options, e.g. "-p 2222 -i ~/.ssh/site"
  [DEPLOY_SERVER_DIR]="jafari-ecosystem" # directory on the server, relative to the ssh user's home
  [DEPLOY_SERVER_BIND]="127.0.0.1"      # server bind address; TLS proxy in front (DEPLOYMENT.md)
  [DEPLOY_PORT_SERVER]="8080"           # server port of the container
  [DEPLOY_SERVER_REF]="origin/main"     # what `server install|update` ships when no ref is given
)
COMPONENTS=(site preview container)
DEFAULT_COMPONENT="site"
PROJECT="jafari-ecosystem"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

# ------------------------------------------------------------------------------------------------
# Settings: defaults < deploy.env < environment
# ------------------------------------------------------------------------------------------------
declare -A SOURCE=()
load_settings() {
  local var
  declare -A from_env=()
  for var in "${!DEFAULTS[@]}"; do
    if [[ -n "${!var+x}" ]]; then from_env[$var]="${!var}"; fi
  done
  if [[ -f "$ROOT/deploy.env" ]]; then
    # shellcheck source=/dev/null
    source "$ROOT/deploy.env"
    for var in "${!DEFAULTS[@]}"; do
      if [[ -n "${!var+x}" ]]; then SOURCE[$var]="deploy.env"; fi
    done
  fi
  for var in "${!from_env[@]}"; do
    printf -v "$var" '%s' "${from_env[$var]}"
    SOURCE[$var]="environment"
  done
  for var in "${!DEFAULTS[@]}"; do
    if [[ -z "${!var+x}" ]]; then
      printf -v "$var" '%s' "${DEFAULTS[$var]}"
      SOURCE[$var]="default"
    fi
    export "${var?}"
  done
  case "$DEPLOY_STATE_DIR" in /*) STATE="$DEPLOY_STATE_DIR" ;; *) STATE="$ROOT/$DEPLOY_STATE_DIR" ;; esac
  COMPOSE_PROJECT="$PROJECT-$DEPLOY_NAME"
}

# ------------------------------------------------------------------------------------------------
# Output helpers
# ------------------------------------------------------------------------------------------------
say() { printf '%s\n' "$*"; }
info() { printf '==> %s\n' "$*" >&2; }
warn() { printf 'warning: %s\n' "$*" >&2; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }
usage_error() { printf 'error: %s\nRun ./deploy.sh help.\n' "$*" >&2; exit 2; }
not_applicable() { printf 'not applicable: %s\n' "$*" >&2; exit 2; }
row() { printf '%-10s %-10s %s\n' "$1" "$2" "$3"; }

# ------------------------------------------------------------------------------------------------
# Help
# ------------------------------------------------------------------------------------------------
cmd_help() {
  cat <<EOF
deploy.sh — JAFARI website (apps/ecosystem: RU/KZ/EN, static, prerendered)

Usage: ./deploy.sh <command> [component] [options]

Commands
  help                          this text
  doctor                        tools and versions, free ports
  up [component]                build if needed and start in the background
  down [component]              stop what this script started (all components if none given)
  restart [component]           down + up
  status                        name  state  address; exit 1 if something is not working
  logs [component] [-n]         tail the log (-f by default; -n: print and exit)
  reset [component] [--yes]     down + delete local data (build output, logs, local image)
  build                         production build into dist/
  test                          the CI checks: lint, format, types, unit tests, build, site checks, shellcheck
  switch <ref> | switch -       clean tree required: down, git switch, build, up; '-' = previous ref
  config                        effective settings and where they come from
  seed | unseed                 not applicable: the site has no runtime data
  server <action> [--host H]    over ssh, Docker form (deploy/docker); host from DEPLOY_HOST or --host
        install [ref]           first installation (default ref: \$DEPLOY_SERVER_REF = ${DEPLOY_SERVER_REF})
        update [ref]            ship another ref; static site, nothing to lose
        status | logs [-n] | down
        backup                  not applicable: the site has no data
        --dry-run               print the ssh commands instead of running them

Components (default: ${DEFAULT_COMPONENT})
  site        Vite dev server         http://${DEPLOY_HOST_BIND}:${DEPLOY_PORT_SITE}/
  preview     build + static dist/    http://${DEPLOY_HOST_BIND}:${DEPLOY_PORT_PREVIEW}/
  container   build + run the server image locally (Docker)  http://${DEPLOY_HOST_BIND}:${DEPLOY_PORT_CONTAINER}/

Settings: deploy.env (see deploy.env.example), then environment variables (DEPLOY_*).
State: ${DEPLOY_STATE_DIR}/ (pids/, logs/, state; the site keeps no data/). Exit codes: 0 ok, 1 failure, 2 wrong call / not applicable.
EOF
}

# ------------------------------------------------------------------------------------------------
# Toolchain: Node via nvm and .nvmrc, pnpm from packageManager
# ------------------------------------------------------------------------------------------------
NODE_WANTED="$(tr -d '[:space:]v' <"$ROOT/.nvmrc" 2>/dev/null || true)"
PNPM_WANTED="$(sed -n 's/.*"packageManager": *"pnpm@\([^"]*\)".*/\1/p' "$ROOT/package.json")"

node_major() { node -v 2>/dev/null | sed 's/^v\([0-9]*\).*/\1/'; }

use_node() {
  if command -v node >/dev/null 2>&1 && [[ "$(node_major)" == "${NODE_WANTED%%.*}" ]]; then
    return 0
  fi
  local nvm_sh="${NVM_DIR:-$HOME/.nvm}/nvm.sh"
  [[ -s "$nvm_sh" ]] || die "Node ${NODE_WANTED} is required (.nvmrc) and nvm was not found at $nvm_sh"
  # nvm is not written for `set -eu`.
  set +eu
  # shellcheck source=/dev/null
  source "$nvm_sh" --no-use
  nvm use --silent >/dev/null 2>&1 || nvm install >/dev/null
  local rc=$?
  set -eu
  [[ $rc -eq 0 && "$(node_major)" == "${NODE_WANTED%%.*}" ]] || die "could not switch to Node ${NODE_WANTED} with nvm"
}

ensure_deps() {
  use_node
  command -v pnpm >/dev/null 2>&1 || die "pnpm ${PNPM_WANTED} is not installed: npm install -g pnpm@${PNPM_WANTED}"
  if [[ ! -f node_modules/.modules.yaml || pnpm-lock.yaml -nt node_modules/.modules.yaml ]]; then
    info "pnpm install --frozen-lockfile"
    pnpm install --frozen-lockfile
  fi
}

# Build when dist/ is missing or older than its sources (or always, for `build`).
build_needed() {
  [[ -f dist/index.html ]] || return 0
  [[ -n "$(find apps/ecosystem packages/icons scripts/build-ecosystem.mjs pnpm-lock.yaml \
    -path '*/node_modules' -prune -o -newer dist/index.html -type f -print -quit)" ]]
}

do_build() {
  ensure_deps
  info "pnpm build → dist/"
  pnpm build
}

maybe_build() {
  if [[ "$DEPLOY_SKIP_BUILD" == "1" ]]; then
    [[ -f dist/index.html ]] || die "DEPLOY_SKIP_BUILD=1 but dist/ is empty: run ./deploy.sh build"
    return 0
  fi
  if build_needed; then do_build; else info "dist/ is up to date"; fi
}

# ------------------------------------------------------------------------------------------------
# Processes started by this script: $STATE/pids/<name>.pid = "<pid> <pgid> <port> <start time>"
# ------------------------------------------------------------------------------------------------
pid_file() { printf '%s/pids/%s.pid' "$STATE" "$1"; }
log_file() { printf '%s/logs/%s.log' "$STATE" "$1"; }
proc_start() { ps -o lstart= -p "$1" 2>/dev/null | tr -s ' ' || true; }

# Prints the pid when the recorded process is still the one we started.
our_pid() {
  local file pid pgid port started
  file="$(pid_file "$1")"
  [[ -f "$file" ]] || return 1
  read -r pid pgid port started <"$file" || true
  [[ -n "${pid:-}" ]] && kill -0 "$pid" 2>/dev/null || return 1
  [[ "$(proc_start "$pid")" == "$started" ]] || return 1
  printf '%s' "$pid"
}

# Port the recorded process was started on (status checks that port, not today's setting).
recorded_port() {
  local _a _b port
  read -r _a _b port _ <"$(pid_file "$1")" 2>/dev/null || return 1
  printf '%s' "$port"
}

live_port() { recorded_port "$1" 2>/dev/null || port_of "$1"; }

start_process() { # name, port, command...
  local name="$1" port="$2"
  shift 2
  mkdir -p "$STATE/pids" "$STATE/logs"
  local log
  log="$(log_file "$name")"
  printf '\n--- %s  %s\n' "$(date '+%F %T')" "$*" >>"$log"
  if command -v setsid >/dev/null 2>&1; then
    setsid "$@" >>"$log" 2>&1 </dev/null &
  else
    "$@" >>"$log" 2>&1 </dev/null &
  fi
  local pid=$!
  sleep 0.2
  local pgid
  pgid="$(ps -o pgid= -p "$pid" 2>/dev/null | tr -d ' ' || true)"
  printf '%s %s %s %s\n' "$pid" "${pgid:-0}" "$port" "$(proc_start "$pid")" >"$(pid_file "$name")"
}

stop_process() {
  local name="$1" pid pgid _
  if ! pid="$(our_pid "$name")"; then
    rm -f "$(pid_file "$name")"
    return 1
  fi
  read -r _ pgid _ <"$(pid_file "$name")"
  if [[ "$pgid" == "$pid" ]]; then
    kill -TERM -- "-$pid" 2>/dev/null || true
  else
    pkill -TERM -P "$pid" 2>/dev/null || true
    kill -TERM "$pid" 2>/dev/null || true
  fi
  for _ in $(seq 1 50); do
    kill -0 "$pid" 2>/dev/null || break
    sleep 0.1
  done
  if kill -0 "$pid" 2>/dev/null; then
    if [[ "$pgid" == "$pid" ]]; then kill -KILL -- "-$pid" 2>/dev/null || true; else kill -KILL "$pid" 2>/dev/null || true; fi
  fi
  rm -f "$(pid_file "$name")"
}

# ------------------------------------------------------------------------------------------------
# Network helpers
# ------------------------------------------------------------------------------------------------
probe_host() { if [[ "$DEPLOY_HOST_BIND" == "0.0.0.0" || "$DEPLOY_HOST_BIND" == "::" ]]; then printf '127.0.0.1'; else printf '%s' "$DEPLOY_HOST_BIND"; fi; }
url_for() { printf 'http://%s:%s/' "$(probe_host)" "$1"; }
address_for() {
  local note=""
  [[ "$DEPLOY_HOST_BIND" == "0.0.0.0" || "$DEPLOY_HOST_BIND" == "::" ]] && note=" (all interfaces)"
  printf '%s%s' "$(url_for "$1")" "$note"
}
port_busy() { (exec 3<>"/dev/tcp/$(probe_host)/$1") 2>/dev/null; }
http_ok() { curl -fsS -o /dev/null --max-time 3 "$1" 2>/dev/null; }

wait_http() { # url, seconds, pid name (optional)
  local url="$1" seconds="$2" name="${3:-}" _
  for _ in $(seq 1 $((seconds * 4))); do
    http_ok "$url" && return 0
    if [[ -n "$name" ]] && ! our_pid "$name" >/dev/null; then return 1; fi
    sleep 0.25
  done
  return 1
}

port_of() {
  case "$1" in
    site) printf '%s' "$DEPLOY_PORT_SITE" ;;
    preview) printf '%s' "$DEPLOY_PORT_PREVIEW" ;;
    container) printf '%s' "$DEPLOY_PORT_CONTAINER" ;;
  esac
}

check_port_free() { # component
  local port
  port="$(port_of "$1")"
  if port_busy "$port"; then
    die "port $port ($1) is taken by another process; set DEPLOY_PORT_${1^^} or stop it"
  fi
}

# ------------------------------------------------------------------------------------------------
# Docker (component container and the server form)
# ------------------------------------------------------------------------------------------------
COMPOSE_FILE="deploy/docker/compose.yaml"
have_compose() { command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; }
compose() {
  DEPLOY_HOST_BIND="$DEPLOY_HOST_BIND" DEPLOY_PORT_CONTAINER="$DEPLOY_PORT_CONTAINER" \
    DEPLOY_NAME="$DEPLOY_NAME" DEPLOY_REF="$(current_ref)" \
    docker compose -p "$COMPOSE_PROJECT" -f "$COMPOSE_FILE" "$@"
}
container_name() { printf '%s-%s-site' "$PROJECT" "$DEPLOY_NAME"; }
# Only a container with our labels counts as ours.
container_state() {
  have_compose || return 1
  docker ps -a --filter "label=tech.jafari.project=$PROJECT" --filter "label=tech.jafari.instance=$DEPLOY_NAME" \
    --filter "name=^$(container_name)$" --format '{{.State}}' 2>/dev/null | head -n1
}

# ------------------------------------------------------------------------------------------------
# Components
# ------------------------------------------------------------------------------------------------
component_status() { # prints "state" ; returns 0 healthy, 1 unhealthy, 3 not started
  local name="$1" port
  port="$(port_of "$name")"
  case "$name" in
    site | preview)
      if our_pid "$name" >/dev/null; then
        port="$(recorded_port "$name" || port_of "$name")"
        if http_ok "$(url_for "$port")"; then printf 'running'; return 0; fi
        printf 'unhealthy'; return 1
      fi
      if [[ -f "$(pid_file "$name")" ]]; then printf 'dead'; return 1; fi
      printf 'stopped'; return 3
      ;;
    container)
      local state
      state="$(container_state || true)"
      if [[ -z "$state" ]]; then printf 'stopped'; return 3; fi
      if [[ "$state" == "running" ]] && http_ok "$(url_for "$port")healthz"; then printf 'running'; return 0; fi
      printf '%s' "${state/running/unhealthy}"; return 1
      ;;
  esac
}

up_one() {
  local name="$1" state rc=0
  state="$(component_status "$name")" || rc=$?
  if [[ $rc -eq 0 ]]; then
    info "$name is already running"
    return 0
  fi
  if [[ $rc -eq 1 && "$name" != "container" ]]; then stop_process "$name" || true; fi
  case "$name" in
    site)
      check_port_free site
      ensure_deps
      info "starting Vite on $(address_for "$DEPLOY_PORT_SITE")"
      start_process site "$DEPLOY_PORT_SITE" pnpm --filter @jafari/ecosystem dev
      wait_http "$(url_for "$DEPLOY_PORT_SITE")" 60 site || {
        tail -n 20 "$(log_file site)" >&2 || true
        stop_process site || true
        die "site did not start; log: $(log_file site)"
      }
      ;;
    preview)
      check_port_free preview
      maybe_build
      use_node
      info "serving dist/ on $(address_for "$DEPLOY_PORT_PREVIEW")"
      start_process preview "$DEPLOY_PORT_PREVIEW" node scripts/serve-ecosystem.mjs --host "$DEPLOY_HOST_BIND" --port "$DEPLOY_PORT_PREVIEW"
      wait_http "$(url_for "$DEPLOY_PORT_PREVIEW")" 20 preview || {
        tail -n 20 "$(log_file preview)" >&2 || true
        stop_process preview || true
        die "preview did not start; log: $(log_file preview)"
      }
      ;;
    container)
      have_compose || die "the container component needs Docker with the compose plugin"
      [[ $rc -eq 1 ]] || check_port_free container
      local build=(--build)
      if [[ "$DEPLOY_SKIP_BUILD" == "1" ]] && docker image inspect "$PROJECT-site:$DEPLOY_NAME" >/dev/null 2>&1; then build=(--no-build); fi
      info "docker compose up (project $COMPOSE_PROJECT, image $PROJECT-site:$DEPLOY_NAME)"
      compose up -d "${build[@]}"
      wait_http "$(url_for "$DEPLOY_PORT_CONTAINER")healthz" 60 || die "container did not become healthy; ./deploy.sh logs container"
      ;;
  esac
}

down_one() {
  local name="$1"
  case "$name" in
    site | preview)
      if stop_process "$name"; then info "$name stopped"; else info "$name was not running"; fi
      ;;
    container)
      if [[ -n "$(container_state || true)" ]]; then
        compose down
        info "container stopped"
      else
        info "container was not running"
      fi
      ;;
  esac
}

print_status() { # returns 1 if a started component is not working or nothing runs
  local name state rc started=0 failed=0
  for name in "${COMPONENTS[@]}"; do
    rc=0
    state="$(component_status "$name")" || rc=$?
    [[ $rc -ne 3 ]] && started=$((started + 1))
    [[ $rc -eq 1 ]] && failed=1
    if [[ $rc -eq 3 ]]; then row "$name" "$state" "-"; else row "$name" "$state" "$(address_for "$(live_port "$name")")"; fi
  done
  [[ $started -gt 0 && $failed -eq 0 ]]
}

# ------------------------------------------------------------------------------------------------
# Git refs (state file: current=…, previous=…)
# ------------------------------------------------------------------------------------------------
current_ref() { git symbolic-ref --short -q HEAD 2>/dev/null || git rev-parse --short HEAD 2>/dev/null || printf 'unknown'; }
state_get() { [[ -f "$STATE/state" ]] && sed -n "s/^$1=//p" "$STATE/state" | tail -n1; }
state_set() { # current previous
  mkdir -p "$STATE"
  printf 'current=%s\nprevious=%s\nswitched=%s\n' "$1" "$2" "$(date '+%F %T')" >"$STATE/state"
}

# ------------------------------------------------------------------------------------------------
# Commands
# ------------------------------------------------------------------------------------------------
pick_component() { # [component] → prints one component
  local c="${1:-$DEFAULT_COMPONENT}"
  local x
  for x in "${COMPONENTS[@]}"; do [[ "$x" == "$c" ]] && { printf '%s' "$c"; return 0; }; done
  usage_error "unknown component '$c' (components: ${COMPONENTS[*]})"
}

cmd_up() {
  local c
  c="$(pick_component "${1:-}")"
  up_one "$c"
  print_status || true
}

cmd_down() {
  local c
  if [[ -n "${1:-}" ]]; then
    c="$(pick_component "$1")"
    down_one "$c"
  else
    for c in "${COMPONENTS[@]}"; do
      if [[ "$c" == "container" ]] && ! have_compose; then continue; fi
      down_one "$c"
    done
  fi
}

cmd_restart() {
  local c
  c="$(pick_component "${1:-}")"
  down_one "$c"
  up_one "$c"
  print_status || true
}

cmd_status() {
  mkdir -p "$STATE"
  if print_status; then return 0; fi
  return 1
}

cmd_logs() {
  local c
  c="$(pick_component "${1:-}")"
  if [[ "$c" == "container" ]]; then
    have_compose || die "Docker with the compose plugin is not available"
    if [[ "$FOLLOW" == 1 ]]; then compose logs -f --tail 100; else compose logs --tail 100; fi
    return
  fi
  local log
  log="$(log_file "$c")"
  [[ -f "$log" ]] || die "no log yet for $c ($log)"
  if [[ "$FOLLOW" == 1 ]]; then tail -n 100 -f "$log"; else tail -n 100 "$log"; fi
}

confirm() { # question
  [[ "$YES" == 1 ]] && return 0
  [[ -t 0 ]] || usage_error "$1 — needs confirmation; repeat with --yes"
  local answer
  read -r -p "$1 [y/N] " answer
  [[ "$answer" == y || "$answer" == Y || "$answer" == yes ]]
}

cmd_reset() {
  local c
  c="$(pick_component "${1:-}")"
  case "$c" in
    site) confirm "Stop site and delete its log?" || exit 1
      down_one site; rm -f "$(log_file site)" ;;
    preview) confirm "Stop preview and delete dist/, work/ and the preview log?" || exit 1
      down_one preview; rm -rf dist work "$(log_file preview)" ;;
    container)
      have_compose || die "Docker with the compose plugin is not available"
      confirm "Stop the container and delete the image $PROJECT-site:$DEPLOY_NAME?" || exit 1
      compose down --rmi local 2>/dev/null || true
      docker image rm "$PROJECT-site:$DEPLOY_NAME" >/dev/null 2>&1 || true
      info "container and its image removed" ;;
  esac
}

cmd_build() { do_build; }

cmd_test() {
  ensure_deps
  info "pnpm check (lint, format, types, unit tests, build, site checks)"
  pnpm check
  if command -v shellcheck >/dev/null 2>&1; then
    info "shellcheck deploy.sh"
    shellcheck deploy.sh
  else
    warn "shellcheck is not installed: skipped locally (CI runs it)"
  fi
}

cmd_switch() {
  local ref="${1:-}"
  [[ -n "$ref" ]] || usage_error "switch needs a ref (branch, tag or commit) or '-'"
  if [[ "$ref" == "-" ]]; then
    ref="$(state_get previous || true)"
    [[ -n "$ref" ]] || usage_error "no previous ref recorded in $STATE/state"
  fi
  [[ -z "$(git status --porcelain --untracked-files=no)" ]] || die "working tree has uncommitted changes; commit or stash them first"
  git rev-parse --verify -q "$ref^{commit}" >/dev/null || git fetch --quiet origin "$ref" 2>/dev/null || true
  git rev-parse --verify -q "$ref^{commit}" >/dev/null || git rev-parse --verify -q "origin/$ref^{commit}" >/dev/null ||
    die "unknown ref '$ref'"
  local from running=() c rc
  from="$(current_ref)"
  for c in "${COMPONENTS[@]}"; do
    rc=0
    component_status "$c" >/dev/null || rc=$?
    [[ $rc -ne 3 ]] && running+=("$c")
  done
  for c in "${running[@]}"; do down_one "$c"; done
  if git show-ref --verify -q "refs/heads/$ref" || git show-ref --verify -q "refs/remotes/origin/$ref"; then
    git switch "$ref"
  else
    git switch --detach "$ref"
  fi
  state_set "$ref" "$from"
  do_build
  [[ ${#running[@]} -gt 0 ]] || running=("$DEFAULT_COMPONENT")
  for c in "${running[@]}"; do up_one "$c"; done
  print_status || true
}

cmd_config() {
  local var value
  say "root        $ROOT"
  say "state dir   $STATE"
  say "deploy.env  $([[ -f "$ROOT/deploy.env" ]] && printf 'present' || printf 'absent')"
  say "ref         $(current_ref) (previous: $(state_get previous || true))"
  say ""
  while IFS= read -r var; do
    value="${!var}"
    if [[ "$var" =~ (TOKEN|SECRET|PASSWORD|KEY) && -n "$value" ]]; then value="***"; fi
    printf '%-24s %-30s %s\n' "$var" "${value:-\"\"}" "(${SOURCE[$var]})"
  done < <(printf '%s\n' "${!DEFAULTS[@]}" | sort)
}

# ------------------------------------------------------------------------------------------------
# doctor
# ------------------------------------------------------------------------------------------------
cmd_doctor() {
  local bad=0 v
  check() { # level name ok? detail
    if [[ "$3" == 1 ]]; then row "$2" "ok" "$4"; else
      row "$2" "$([[ "$1" == required ]] && printf 'MISSING' || printf 'optional')" "$4"
      [[ "$1" == required ]] && bad=1
    fi
    return 0
  }
  check required bash "$([[ ${BASH_VERSINFO[0]} -ge 4 ]] && echo 1 || echo 0)" "$BASH_VERSION (4+ needed)"
  check required git "$(command -v git >/dev/null && echo 1 || echo 0)" "$(git --version 2>/dev/null || echo 'not found')"
  check required curl "$(command -v curl >/dev/null && echo 1 || echo 0)" "$(curl --version 2>/dev/null | head -n1 | cut -d' ' -f1-2 || echo 'not found')"
  if (use_node) >/dev/null 2>&1; then
    v="$(use_node >/dev/null 2>&1; node -v)"
    check required node 1 "$v (.nvmrc: $NODE_WANTED, via nvm when needed)"
    v="$(use_node >/dev/null 2>&1; pnpm -v 2>/dev/null || true)"
    check required pnpm "$([[ "$v" == "$PNPM_WANTED" ]] && echo 1 || echo 0)" "${v:-not found} (packageManager: $PNPM_WANTED)"
  else
    check required node 0 "Node $NODE_WANTED not available (install nvm, then nvm install)"
    check required pnpm 0 "needs Node first"
  fi
  if have_compose; then
    check optional docker 1 "$(docker compose version --short 2>/dev/null | sed 's/^/compose /') (container, server image build)"
  else
    check optional docker 0 "Docker + compose plugin: only for the container component"
  fi
  check optional ssh "$(command -v ssh >/dev/null && echo 1 || echo 0)" "only for ./deploy.sh server"
  check optional shellcheck "$(command -v shellcheck >/dev/null && echo 1 || echo 0)" "only for ./deploy.sh test (CI runs it)"
  local c port
  for c in "${COMPONENTS[@]}"; do
    port="$(port_of "$c")"
    if ! port_busy "$port"; then
      row "port $port" "free" "$c on $(probe_host)"
    elif component_status "$c" >/dev/null; then
      row "port $port" "ours" "$c is running"
    else
      row "port $port" "TAKEN" "$c: another process listens; set DEPLOY_PORT_${c^^}"
      bad=1
    fi
  done
  return "$bad"
}

# ------------------------------------------------------------------------------------------------
# server (Docker form over ssh)
# ------------------------------------------------------------------------------------------------
ssh_run() { # remote script on stdin is not used: the command is passed as one quoted string
  local cmd="$1"
  local -a opts=()
  # shellcheck disable=SC2206 # word splitting of the user's ssh options is intended
  [[ -n "$DEPLOY_SSH_OPTS" ]] && opts=($DEPLOY_SSH_OPTS)
  if [[ "$DRY_RUN" == 1 ]]; then
    printf '[dry-run] ssh %s%s, remote command:\n%s\n\n' "${opts[*]:+${opts[*]} }" "$DEPLOY_HOST" "${cmd//; /$'\n'}"
    return 0
  fi
  ssh "${opts[@]}" -o BatchMode=yes "$DEPLOY_HOST" "$cmd"
}

# Remote shell prologue: settings for the compose file, all values quoted.
remote_env() {
  printf 'set -eu; DIR=%q; ' "$DEPLOY_SERVER_DIR"
  printf 'export DEPLOY_NAME=%q DEPLOY_HOST_BIND=%q DEPLOY_PORT_CONTAINER=%q; ' \
    "$DEPLOY_NAME" "$DEPLOY_SERVER_BIND" "$DEPLOY_PORT_SERVER"
  printf 'P=%q; C=%q; ' "$COMPOSE_PROJECT" "$(container_name)"
  printf 'command -v docker >/dev/null || { echo "docker is not installed on the server" >&2; exit 1; }; '
  printf 'docker compose version >/dev/null 2>&1 || { echo "the docker compose plugin is missing on the server" >&2; exit 1; }; '
  printf 'docker info >/dev/null 2>&1 || { echo "this ssh user cannot use docker (add it to the docker group; no sudo is used)" >&2; exit 1; }; '
}

resolve_server_ref() { # [ref] → prints "<ref> <sha>"
  local ref="${1:-$DEPLOY_SERVER_REF}" sha
  if [[ "$ref" == origin/* ]]; then git fetch --quiet origin "${ref#origin/}" 2>/dev/null || warn "git fetch failed; using the local $ref"; fi
  sha="$(git rev-parse --verify -q "$ref^{commit}")" || usage_error "unknown ref '$ref'"
  printf '%s %s' "$ref" "$sha"
}

server_ship() { # mode(install|update) ref sha
  local mode="$1" ref="$2" sha="$3" check upload deploy
  info "server $mode: $ref ($sha) → $DEPLOY_HOST:~/$DEPLOY_SERVER_DIR (project $COMPOSE_PROJECT, ${DEPLOY_SERVER_BIND}:${DEPLOY_PORT_SERVER})"
  if [[ "$mode" == install ]]; then
    check='test ! -e "$DIR/src" || { echo "already installed in ~/$DIR; use ./deploy.sh server update" >&2; exit 2; }; '
  else
    check='test -d "$DIR/src" || { echo "not installed in ~/$DIR; use ./deploy.sh server install" >&2; exit 2; }; '
  fi
  ssh_run "$(remote_env)$check mkdir -p \"\$DIR\"; rm -rf \"\$DIR/src.new\"; mkdir \"\$DIR/src.new\""
  upload="$(remote_env)tar -xzf - -C \"\$DIR/src.new\""
  if [[ "$DRY_RUN" == 1 ]]; then
    printf '[dry-run] git archive --format=tar.gz %s piped into:\n' "$sha"
    ssh_run "$upload"
  else
    git archive --format=tar.gz "$sha" | ssh_run "$upload"
  fi
  # Swap sources (previous kept as src.prev), build the image on the server, replace the container,
  # then wait for /healthz. The site is static: there is no volume and nothing to migrate.
  deploy="$(remote_env)"
  deploy+="cd \"\$DIR\"; rm -rf src.prev; if [ -d src ]; then mv src src.prev; fi; mv src.new src; "
  deploy+="export DEPLOY_REF=$(printf '%q' "$ref@${sha:0:12}"); "
  deploy+="docker compose -p \"\$P\" -f src/deploy/docker/compose.yaml up -d --build; "
  deploy+="prev=\$(sed -n 's/^current=//p' state 2>/dev/null || true); "
  deploy+="printf 'current=%s\nprevious=%s\n' $(printf '%q' "$ref@${sha:0:12}") \"\$prev\" > state; "
  deploy+="for i in \$(seq 1 60); do docker exec \"\$C\" wget -q -O /dev/null http://127.0.0.1:8080/healthz 2>/dev/null && break; sleep 1; done; "
  deploy+="docker exec \"\$C\" wget -q -O /dev/null http://127.0.0.1:8080/healthz || { echo 'the site did not become healthy' >&2; exit 1; }; "
  # Old images of this project only (LABEL in the Dockerfile); other images stay.
  deploy+="docker image prune -f --filter label=tech.jafari.project=$PROJECT >/dev/null 2>&1 || true; "
  deploy+='printf "%-10s %-10s %s\n" server running "http://${DEPLOY_HOST_BIND}:${DEPLOY_PORT_CONTAINER}/ ($(sed -n "s/^current=//p" state))"'
  ssh_run "$deploy"
}

cmd_server() {
  local action="${1:-}"
  shift || true
  [[ -n "$action" ]] || usage_error "server needs an action: install | update [ref] | status | logs | down | backup"
  case "$action" in
    install | update | status | logs | down | backup) ;;
    *) usage_error "unknown server action '$action'" ;;
  esac
  if [[ "$action" == backup ]]; then
    not_applicable "the website has no data to back up: it is static, rebuilt from git (server update <ref> restores any version)"
  fi
  [[ -n "$DEPLOY_HOST" ]] || usage_error "no server host: set DEPLOY_HOST (deploy.env) or pass --host user@host"
  [[ "$DEPLOY_HOST" != -* ]] || usage_error "invalid host '$DEPLOY_HOST'"
  command -v ssh >/dev/null 2>&1 || die "ssh is not installed"
  local ref sha
  case "$action" in
    install | update)
      [[ $# -le 1 ]] || usage_error "server $action takes at most one ref"
      local resolved
      resolved="$(resolve_server_ref "${1:-}")"
      ref="${resolved% *}"
      sha="${resolved##* }"
      server_ship "$action" "$ref" "$sha"
      ;;
    status)
      ssh_run "$(remote_env)"'
state=$(docker ps -a --filter "label=tech.jafari.project='"$PROJECT"'" --filter "name=^$C$" --format "{{.State}}" | head -n1)
ref=$(sed -n "s/^current=//p" "$DIR/state" 2>/dev/null || true)
if [ -z "$state" ]; then printf "%-10s %-10s %s\n" server stopped "- (${ref:-not installed})"; exit 1; fi
if [ "$state" = running ] && docker exec "$C" wget -q -O /dev/null http://127.0.0.1:8080/healthz 2>/dev/null; then
  printf "%-10s %-10s %s\n" server running "http://${DEPLOY_HOST_BIND}:${DEPLOY_PORT_CONTAINER}/ ($ref)"
else
  printf "%-10s %-10s %s\n" server "${state}" "http://${DEPLOY_HOST_BIND}:${DEPLOY_PORT_CONTAINER}/ ($ref)"; exit 1
fi'
      ;;
    logs)
      if [[ "$FOLLOW" == 1 ]]; then ssh_run "$(remote_env)"'docker logs --tail 100 -f "$C"'
      else ssh_run "$(remote_env)"'docker logs --tail 100 "$C"'; fi
      ;;
    down)
      ssh_run "$(remote_env)"'test -d "$DIR/src" || { echo "not installed in ~/$DIR" >&2; exit 1; }; docker compose -p "$P" -f "$DIR/src/deploy/docker/compose.yaml" down; printf "%-10s %-10s %s\n" server stopped "- (sources kept in ~/$DIR)"'
      ;;
  esac
}

# ------------------------------------------------------------------------------------------------
# Main
# ------------------------------------------------------------------------------------------------
YES=0
FOLLOW=1
DRY_RUN=0
HOST_FLAG=""
ARGS=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --yes | -y) YES=1 ;;
    -n | --no-follow) FOLLOW=0 ;;
    -f | --follow) FOLLOW=1 ;;
    --dry-run) DRY_RUN=1 ;;
    --host) [[ $# -ge 2 ]] || usage_error "--host needs a value"; HOST_FLAG="$2"; shift ;;
    --host=*) HOST_FLAG="${1#--host=}" ;;
    -h | --help) ARGS+=(help) ;;
    -) ARGS+=("-") ;; # switch -
    -*) usage_error "unknown option $1" ;;
    *) ARGS+=("$1") ;;
  esac
  shift
done
load_settings
[[ -n "$HOST_FLAG" ]] && DEPLOY_HOST="$HOST_FLAG" && SOURCE[DEPLOY_HOST]="--host"

command="${ARGS[0]:-help}"
rest=("${ARGS[@]:1}")
max_args() { [[ ${#rest[@]} -le $1 ]] || usage_error "too many arguments for '$command'"; }

case "$command" in
  help) cmd_help ;;
  doctor) max_args 0; cmd_doctor ;;
  up) max_args 1; cmd_up "${rest[@]}" ;;
  down) max_args 1; cmd_down "${rest[@]}" ;;
  restart) max_args 1; cmd_restart "${rest[@]}" ;;
  status) max_args 0; cmd_status ;;
  logs) max_args 1; cmd_logs "${rest[@]}" ;;
  reset) max_args 1; cmd_reset "${rest[@]}" ;;
  build) max_args 0; cmd_build ;;
  test) max_args 0; cmd_test ;;
  switch) max_args 1; cmd_switch "${rest[@]}" ;;
  config) max_args 0; cmd_config ;;
  seed | unseed)
    not_applicable "the website has no runtime data: pages are prerendered from apps/ecosystem/src, and the browser demos use built-in, clearly labelled sample values; there is nothing to $command"
    ;;
  server) cmd_server "${rest[@]}" ;;
  *) usage_error "unknown command '$command'" ;;
esac
