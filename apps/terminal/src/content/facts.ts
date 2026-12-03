/**
 * Product facts used on terminal.jafari.tech.
 *
 * Source of every claim: documentation/products/terminal.md (verified brief).
 * Shortcuts, labels and CLI output formats were checked read-only against
 * ../jafari-terminal (docs/user/USER_GUIDE.md, docs/user/CLI.md, apps/cli/src).
 * Hosts, IPs and numbers inside interface previews are sample data
 * (example.com, RFC 5737 documentation addresses).
 */
import { PRODUCTS } from '@jafari/shared-utils';

export const product = PRODUCTS.terminal;
export const REPO = product.repository;
export const VERSION = product.status.version;

/** A file in the repository on GitHub (docs are in Russian). */
export const repoFile = (path: string) => `${REPO}/blob/main/${path}`;

/* ------------------------------------------------------------ shortcuts -- */

export interface Shortcut {
  action: string;
  /** Windows and Linux: Ctrl+letter belongs to the terminal, so app commands use Ctrl+Shift. */
  pc: readonly string[];
  mac: readonly string[];
}

/** Default shortcuts (USER_GUIDE.md, «Горячие клавиши»). All of them can be remapped. */
export const SHORTCUTS: readonly Shortcut[] = [
  { action: 'Command palette', pc: ['Ctrl', 'Shift', 'P'], mac: ['⇧', '⌘', 'P'] },
  { action: 'New terminal', pc: ['Ctrl', 'Shift', 'T'], mac: ['⌘', 'T'] },
  { action: 'New connection…', pc: ['Ctrl', 'T'], mac: ['⌘', 'O'] },
  { action: 'Filter servers', pc: ['Ctrl', 'K'], mac: ['⌘', 'K'] },
  { action: 'Split right', pc: ['Ctrl', 'Shift', 'D'], mac: ['⌘', 'D'] },
  { action: 'Split down', pc: ['Ctrl', 'Shift', 'E'], mac: ['⇧', '⌘', 'D'] },
  { action: 'Search in terminal', pc: ['Ctrl', 'F'], mac: ['⌘', 'F'] },
  { action: 'Broadcast input', pc: ['Ctrl', 'Shift', 'B'], mac: ['⇧', '⌘', 'B'] },
  { action: 'Insert snippet', pc: ['Ctrl', 'Shift', 'L'], mac: ['⇧', '⌘', 'L'] },
  { action: 'SFTP to this server', pc: ['Ctrl', 'Shift', 'S'], mac: ['⇧', '⌘', 'S'] },
  { action: 'Next tab', pc: ['Ctrl', 'Tab'], mac: ['⇧', '⌘', ']'] },
  { action: 'New window', pc: ['Ctrl', 'Shift', 'N'], mac: ['⌘', 'N'] },
];

/** Spoken names for key symbols (screen readers do not read ⇧ ⌘ well). */
export const KEY_NAMES: Record<string, string> = {
  '⇧': 'Shift',
  '⌘': 'Command',
  '⌥': 'Option',
  '⌃': 'Control',
  ']': 'Right bracket',
  '[': 'Left bracket',
};

/* ----------------------------------------------------------------- shells -- */

/** Shells detected for local terminals (portable-pty / ConPTY). */
export const SHELLS = [
  'bash',
  'zsh',
  'fish',
  'sh',
  'dash',
  'ksh',
  'tcsh',
  'nu',
  'pwsh',
  'powershell',
  'cmd',
  'wsl',
  'git-bash',
] as const;

/* -------------------------------------------------------------------- CLI -- */

export const EXIT_CODES: readonly { code: string; meaning: string }[] = [
  { code: '0', meaning: 'OK' },
  { code: '1', meaning: 'Unexpected failure (I/O, database)' },
  { code: '2', meaning: 'Usage error or ambiguous name' },
  { code: '3', meaning: 'Profile, workspace or tunnel not found' },
  { code: '4', meaning: 'Network or SSH connection error' },
  { code: '5', meaning: 'Authentication failed, or a password is needed and cannot be asked' },
  { code: '6', meaning: 'Host key unknown or changed' },
  { code: '7', meaning: 'Command needs the running desktop app' },
  { code: '130', meaning: 'Interrupted with Ctrl+C' },
];

/* -------------------------------------------------------------- platforms -- */

export interface Platform {
  os: string;
  packages: string;
  built: string;
  tested: string;
  requirements: string;
}

export const PLATFORMS: readonly Platform[] = [
  {
    os: 'Linux x86_64',
    packages: '.deb · .rpm · .AppImage',
    built: 'Locally and in CI',
    tested: 'Automated tests on WSL2 Ubuntu 24.04. Package install and a live window not tested.',
    requirements: 'Ubuntu 22.04, Debian 12 or Fedora 39+ with WebKitGTK 4.1',
  },
  {
    os: 'Windows x86_64',
    packages: 'NSIS .exe (per user) · .msi',
    built: 'CI only',
    tested: 'Not tested on real machines.',
    requirements: 'Windows 10 21H2 or Windows 11 with WebView2',
  },
  {
    os: 'macOS',
    packages: '.app · .dmg',
    built: 'CI only',
    tested: 'Not tested on real machines.',
    requirements: 'macOS 11 or later',
  },
];

/* ------------------------------------------------------------------- docs -- */

export interface DocLink {
  title: string;
  path: string;
  description: string;
}

export const DOCS: readonly DocLink[] = [
  {
    title: 'User guide',
    path: 'docs/user/USER_GUIDE.md',
    description:
      'The window, sidebar, tabs, SSH, SFTP, tunnels, snippets, settings and every default shortcut.',
  },
  {
    title: 'Installation',
    path: 'docs/user/INSTALLATION.md',
    description: 'Installers, update, removal and Portable Mode.',
  },
  {
    title: 'CLI',
    path: 'docs/user/CLI.md',
    description: 'Every jafari command, scripting without a terminal and the exit codes.',
  },
  {
    title: 'Troubleshooting',
    path: 'docs/user/TROUBLESHOOTING.md',
    description: 'Connections, passwords and the vault, rendering, windows and tray, the CLI.',
  },
  {
    title: 'Architecture overview',
    path: 'docs/architecture/OVERVIEW.md',
    description: 'Components, the process model, data flow, the session lifecycle and storage.',
  },
  {
    title: 'Architecture decisions',
    path: 'docs/architecture/ADR/README.md',
    description: 'The ADRs behind Tauri 2, russh, host-key policy, storage and secrets.',
  },
  {
    title: 'Threat model',
    path: 'docs/security/THREAT_MODEL.md',
    description:
      'Assets, trust boundaries, threats with their mitigations and the accepted residual risks.',
  },
  {
    title: 'Security audit',
    path: 'docs/security/SECURITY_AUDIT.md',
    description: 'The internal Phase 8 audit: findings, fixes and the tests behind them.',
  },
  {
    title: 'Changelog',
    path: 'CHANGELOG.md',
    description: 'What is in the unpublished 0.1.0, security changes and known limitations.',
  },
];
