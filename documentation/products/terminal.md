# Product brief — JAFARI Terminal (verified against the repo)

Source: `../jafari-terminal` (branch release/v0.1.0, HEAD b4fdf7f; PR #3 merged to main). Collected read-only on 2026-12-03.
Every claim on terminal.jafari.tech must come from this brief. The repo is public on GitHub.

## 1. Positioning and status

- Ecosystem positioning: **"Your infrastructure. One control plane."**
- Repo (English, tauri.release.conf.json): "Terminals, SSH, SFTP and tunnels on one local core." / "Local-first infrastructure management: terminals, SSH with mandatory host key verification, SFTP, SSH tunnels, workspaces and the `jafari` CLI on one Rust core. **No accounts, no cloud, no AI.**"
- Principles (spec): low RAM/CPU, fast start, reliable SSH recovery, safe secrets, mandatory host key checks, keyboard-first, cross-platform, local-first.
- **v0.1.0 — not published** (no tag, no GitHub Release). Phases 0–10 implemented.
- **Windows and macOS are built in CI only, not tested on real machines.** Builds are **unsigned** (SmartScreen/Gatekeeper warn). No live app window was tested on any OS in the release run. No auto-update.
- **Licence not chosen: all rights reserved — source is viewable, not usable/redistributable** (Cargo `UNLICENSED`). Never say "open source"; "source-available, licence to be decided".
- The app UI is **Russian only** today. Website previews must either show Russian labels or clearly say they are translated for the preview.
- Wording rules: say **"agentless server metrics in the status bar"**, not "monitoring"; **"connection history"**, not "command history".

## 2. Features (I = implemented with automated tests, N = not implemented)

- **I Local terminals (PTY):** portable-pty / ConPTY; detects bash, zsh, fish, sh, dash, ksh, tcsh, nu, pwsh, powershell, cmd, wsl, git-bash; 1000/1000 clean closes.
- **I SSH:** russh; password, key file (passphrase not stored by default), ssh-agent (Pageant on Windows); jump hosts with every hop verified; keep-alive, connect timeout, auto-reconnect with backoff; ssh-rsa/SHA-1 and zlib off.
- **I Host keys:** no auto-accept; SHA256 fingerprint dialog; **a changed key is blocked with no "continue" button**; trusted-keys manager with import from `~/.ssh/known_hosts`.
- **I Secrets:** saved only when the user chooses; OS keychain (Credential Manager / macOS Keychain / Secret Service) or an encrypted vault (Argon2id + XChaCha20-Poly1305) where no keychain exists; never returned to the UI.
- **I SFTP:** a tab next to the SSH session reusing the open connection; two panes (this computer / server); drag and drop incl. from the OS file manager; F5 copy, F2 rename, F7 mkdir, F8 delete, chmod; transfer queue with progress, cancel, retry, conflict handling; 3 parallel streams; resumes after reconnect.
- **I SSH tunnels:** local (-L), remote (-R), SOCKS5 dynamic (-D); bind 127.0.0.1 by default; port check, start/stop, autostart, live traffic counters; optional tray/background mode.
- **I Tabs, splits, workspaces, multiple windows:** pin, colour, rename, drag tabs between windows without restarting the session; split right/down; saved workspaces with optional auto-connect; previous tabs restored.
- **I Command palette** (Ctrl+Shift+P / ⇧⌘P): commands, recent, servers ("Connect: …"), snippets, tunnels, workspaces.
- **I Snippets:** `{{var}}` variables, categories, #tags, favourites, JSON import/export; **dangerous commands** (`rm -rf`, `mkfs`, `dd`, `shutdown`, `docker system prune`, `kubectl delete`…) require confirmation.
- **I Broadcast input** (Ctrl+Shift+B): off by default, explicitly chosen sessions only, orange bar + BROADCAST badge.
- **I Terminal search** (case, whole word, regex). **I Session logs:** off by default, output only, ANSI stripped, rotated, files 0600, REC badge (no in-app log viewer).
- **I Connection history** (when, which server, result). **I Remappable hotkeys** with conflict highlighting.
- **I Connection diagnostics:** DNS → TCP → SSH server → host key → auth methods, timed, without logging in; `jafari diagnose`; report with secrets removed.
- **I Host metrics in the status bar (agentless):** chips CPU (sparkline), RAM, Disk /, Load 1m, Network ↓↑, Uptime; green < 70%, yellow 70–90%, red > 90%; click → 15-minute graph + read-only top-5 processes. Collected via a **separate exec channel on the already-connected SSH session** (no agent, no second login, shell history untouched; fixed commands reading /proc). Every 4 s, active tab only, paused when hidden. Linux hosts with /proc only.
- **I Home tab:** quick connect (`user@host:port`), KPI cards (servers, online, active sessions, tunnels), recent servers with CPU/RAM/disk mini bars and [SSH] [SFTP], "needs attention" (disk > 90%, updates available, long uptime).
- **I Import `~/.ssh/config`** (IdentityFile → key auth, ProxyJump → jump profile). **I Portable Mode** (vault only). **I Installers built** (see §4). Tray, notifications, light/dark/system theme, density.
- **N (do not claim):** Docker/containers, process management (kill/signal), deployments, automation engine/cron, server log viewing, monitoring dashboards, SSH agent forwarding, SSH key manager, telemetry, accounts, cloud sync, auto-update, AI, RDP/VNC/X11, telnet/serial, plugins.
- Automation honestly = snippets with variables + a scriptable CLI (`--json`, stable exit codes, `--password-stdin`).

## 3. CLI `jafari` (shares the database, keychain/vault and known_hosts with Desktop)

```bash
jafari list workspaces --json
jafari connect prod                 # prompts in the terminal, password without echo
jafari connect prod --save-password # save the typed password in keychain/vault
printf '%s\n' "$PASS" | jafari connect prod --password-stdin \
    --accept-host-key SHA256:hoRJPBYrkd0aBkWVy9uuhyTJYtMTxzr38+vWdcaDM3g
jafari diagnose prod --json
jafari sessions --json              # needs the running Desktop
jafari workspace open <name>        # starts Desktop if it is not running
jafari tunnel start <name> --foreground
jafari tunnel stop <name>
```

Subcommands: list [profiles|workspaces|tunnels|snippets|known-hosts], connect, diagnose, sessions, workspace list|open, tunnel list|start|stop. **No option ever takes a password.** Exit codes: 0 ok · 1 failure · 2 usage · 3 not found · 4 connection · 5 auth · 6 host key · 7 Desktop not running · 130 Ctrl+C. CLI ↔ Desktop over a Unix socket (0700 dir, peer uid) / local named pipe + per-launch token.

## 4. Platforms

| OS                                                                                                                                                                                                                                       | Packages                   | Built        | Tested                                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ------------ | -------------------------------------------------------------------------------- |
| Linux x86_64                                                                                                                                                                                                                             | .deb, .rpm, .AppImage      | locally + CI | automated tests on WSL2 Ubuntu 24.04; package install and live window not tested |
| Windows x86_64                                                                                                                                                                                                                           | NSIS .exe (per-user), .msi | CI only      | not on real machines                                                             |
| macOS                                                                                                                                                                                                                                    | .app, .dmg                 | CI only      | not on real machines                                                             |
| Requirements: Ubuntu 22.04 / Debian 12 / Fedora 39+ with WebKitGTK 4.1; Windows 10 21H2 / 11 with WebView2; macOS 11+. The release workflow never publishes. **No downloads exist yet — CTA is "View on GitHub" / "Build from source".** |

## 5. Architecture (for the diagram)

1. Desktop UI: React + TypeScript + Tailwind, xterm.js (WebGL or DOM renderer).
2. Tauri 2 shell: thin adapter, 102 typed IPC commands each with its own capability, strict CSP.
3. `jafari-core`: session manager (one actor per session: Idle/Connecting/Connected/Reconnecting/Disconnected/Error/Closing), event bus, config, logging with secret redaction, host probe, ssh_config import, diagnostics, control channel.
4. `jafari-pty`: local shells (portable-pty / ConPTY).
5. `jafari-ssh`: russh engine, mandatory host key verification, auth, keep-alive, jump hosts, exec channels.
6. `jafari-sftp`: SFTP + local browsing, streaming transfer queue.
7. `jafari-tunnels`: local/remote forwarding and SOCKS5.
8. `jafari-security`: OS keychain or Argon2id + XChaCha20-Poly1305 vault.
9. `jafari-storage`: SQLite (WAL) with migrations — profiles, groups, known hosts, workspaces, snippets, history, tunnels, settings; **no secrets**.
10. `jafari` CLI: same core and database, talks to a running Desktop over a local socket/pipe.
11. Output pipeline: PTY/SSH → session actor → batched every 16 ms or 64 KiB → binary IPC → xterm with ack (backpressure caps memory).
12. Supply chain: Rust 2024, `unsafe_code = "deny"`, cargo-deny, pnpm audit, licence allowlist, Actions pinned by SHA.
    Security (implemented): no host-key auto-accept; changed keys blocked; secrets only in keychain/vault; no passwords in argv; redacted logs and reports; OSC 52 clipboard writes disabled; multi-line paste confirmation; SFTP path-traversal guards; tunnels on 127.0.0.1 by default; no telemetry, accounts, cloud or update checks. Internal audit: "no critical or high findings remain". Not implemented: code signing.

## 6. UI for a faithful preview (labels in Russian in the real app)

Window: integrated 40 px title bar; dark bg ≈ #0f1115.

- **Sidebar** 240 px: header (logo, "Jafari Terminal"), filter field "Фильтр" (Ctrl+K), tree: Терминалы, Все серверы (N), Избранное, Группы (coloured folders), Туннели (+ Добавить туннель), Недавние; footer ⚙ Настройки · v0.1.0.
- **Tab bar** 40 px: pinned Home (house icon) tab, then tabs (type icon · status dot · title · ×), active tab underlined in the server group's colour; "+" button.
- **Terminal area**: 16 px padding; production-group servers get a red frame; terminal fg ≈ #e4e8ef, cursor #5b8def.
- **Status bar** 28 px: left `● user@host`, REC, BROADCAST, tunnels; centre KPI chips "CPU ▁▃▅ 34 % · RAM · Диск / · Load 1m · Сеть ↓↑ · Uptime"; right "UTF-8 · bash · 23 мс · 00:42".
- **Palette**: centred list, placeholder "Команда, сервер, сниппет, туннель…".
- Tokens: 4 px grid, radii 4/6/8, Inter, mono 'JetBrains Mono'/'Cascadia Mono'; primary ≈ #2b72e5.
- **No screenshots exist** in the repo — a preview must be a faithful HTML recreation clearly labelled "Interface preview".

## 7. Logo

`../jafari-terminal/assets/brand/logo.svg`: `>_` in white plus a blue cursor bar on a dark glass tile with a blue corner sweep (#5aa9ff → #2f74ff → #1840c4). The shipped app icon is blue; the ecosystem accent for Terminal is orange (#F39A4A) — see BRAND_BOOK for how the two coexist.

## 8. Measured numbers (WSL2/WSLg, i5-12400, 4 vCPU; not measured on Windows/macOS)

- Cold start to first data frame **799–879 ms**; binary 11 MiB.
- Idle PSS ≈ 250 MiB (spec target 100 MB — **not met**, don't feature it); 30 SSH sessions: 326.6 MiB (−58% after optimisation); CPU with sessions open ≈ 1% of one core.
- **SFTP 1 GiB: 181 MiB/s up, 182 MiB/s down**, peak RSS 21.3 MiB (localhost OpenSSH).
- **30 concurrent SSH logins in 214 ms**; frozen server detected in 4.1 s; reconnect in 17 ms.
- IPC binary channel 87.7 MiB/s; worst PTY close 8.7 ms.
- 8-hour soak not run (30-minute soak only).
- Tests (release run #2, all pass): Rust 365, Vitest 672, OpenSSH Docker 16, Playwright 10.

## 9. Links (docs are in Russian)

Base: https://github.com/startupjafari/jafari-terminal/blob/main/
User docs: docs/user/INSTALLATION.md, USER_GUIDE.md, CLI.md, TROUBLESHOOTING.md. Architecture: docs/architecture/OVERVIEW.md, ADR/README.md. Security: docs/security/THREAT_MODEL.md, SECURITY_AUDIT.md. CHANGELOG.md.
