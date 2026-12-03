import { Callout, cn, Section, Stat, TextLink } from '@jafari/design-system';
import { ShieldCheck } from '@jafari/icons';
import type { ReactNode } from 'react';
import { REPO, repoFile } from '../content/facts';

/* ---------------------------------------------------------------- diagram -- */

function Node({
  name,
  kind,
  children,
  emphasis,
  className,
}: {
  name: string;
  kind?: string;
  children?: ReactNode;
  emphasis?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative flex min-w-0 flex-col gap-2 rounded-lg border bg-surface p-4 shadow-edge light:shadow-sm',
        emphasis ? 'border-accent/50' : 'border-border',
        className,
      )}
    >
      {emphasis ? (
        <span
          aria-hidden="true"
          className="absolute inset-x-4 -top-px h-px gradient-accent-hairline"
        />
      ) : null}
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="font-mono text-small font-medium text-fg">{name}</span>
        {kind ? <span className="text-caption text-fg-tertiary">{kind}</span> : null}
      </div>
      {children ? <div className="text-caption text-fg-secondary">{children}</div> : null}
    </div>
  );
}

const CRATES: readonly { name: string; body: string }[] = [
  { name: 'jafari-pty', body: 'Local shells: portable-pty, ConPTY on Windows.' },
  {
    name: 'jafari-ssh',
    body: 'russh, mandatory host-key checks, auth, keep-alive, jump hosts, exec channels.',
  },
  { name: 'jafari-sftp', body: 'SFTP and local browsing, streaming transfer queue.' },
  { name: 'jafari-tunnels', body: 'Local and remote forwarding, SOCKS5.' },
  { name: 'jafari-security', body: 'OS keychain, or an Argon2id + XChaCha20-Poly1305 vault.' },
  { name: 'jafari-storage', body: 'SQLite (WAL) with migrations. No secrets.' },
];

const CORE_PARTS = [
  'session manager · one actor per session',
  'event bus',
  'config',
  'logging with secret redaction',
  'host probe',
  'ssh_config import',
  'diagnostics',
  'control channel',
];

function Connector({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('flex h-6 justify-center', className)}>
      <span className="w-px bg-border-strong" />
    </div>
  );
}

function Diagram() {
  return (
    <figure className="m-0" aria-labelledby="arch-diagram-caption">
      <div className="grid gap-3 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Node name="Desktop app" kind="Tauri 2 shell">
          React + TypeScript + Tailwind, xterm.js with a WebGL or DOM renderer. A thin adapter: 102
          typed IPC commands, each with its own capability, and a strict CSP.
        </Node>
        <Node name="jafari CLI" kind="same core, same database">
          Shares the keychain or vault and known hosts. Reaches a running desktop app over a local
          socket or named pipe with a per-launch token.
        </Node>
      </div>
      <div className="grid md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Connector />
        <Connector className="hidden md:flex" />
      </div>
      <Node name="jafari-core" kind="the one Rust core" emphasis>
        <ul className="mt-1 flex flex-wrap gap-1.5">
          {CORE_PARTS.map((part) => (
            <li
              key={part}
              className="rounded-xs border border-border bg-bg-subtle px-1.5 py-0.5 font-mono text-[11px] text-fg-secondary"
            >
              {part}
            </li>
          ))}
        </ul>
      </Node>
      <Connector />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {CRATES.map((crate) => (
          <li key={crate.name} className="flex">
            <Node name={crate.name} className="w-full">
              {crate.body}
            </Node>
          </li>
        ))}
      </ul>
      <figcaption id="arch-diagram-caption" className="mt-4 text-caption text-fg-tertiary">
        Crate layout of the Rust workspace. The Tauri shell is a thin adapter; the CLI has no
        business logic of its own.
      </figcaption>
    </figure>
  );
}

/* --------------------------------------------------------------- pipeline -- */

const PIPELINE: readonly { name: string; note: string }[] = [
  { name: 'PTY / SSH', note: 'Output bytes from a local shell or a channel.' },
  { name: 'session actor', note: 'One per session; owns the stream.' },
  { name: 'batch', note: 'Flushed every 16 ms or at 64 KiB.' },
  { name: 'binary IPC', note: 'Sent as frames, not text.' },
  { name: 'xterm.js', note: 'Renders, then acknowledges.' },
];

const STATES = [
  'Idle',
  'Connecting',
  'Connected',
  'Reconnecting',
  'Disconnected',
  'Error',
  'Closing',
];

function Pipeline() {
  return (
    <div>
      <h3 className="text-h3 text-fg">Output pipeline</h3>
      <p className="mt-2 text-small text-fg-secondary">
        Terminal output is batched and sent as binary frames. The UI acknowledges what it has drawn,
        so a flood from the server cannot grow memory without bound.
      </p>
      <ol className="relative mt-6 before:absolute before:top-5 before:bottom-5 before:left-[3.5px] before:w-px before:bg-border-strong">
        {PIPELINE.map((step) => (
          <li
            key={step.name}
            className="relative grid grid-cols-[0.5rem_minmax(0,7.5rem)_minmax(0,1fr)] items-center gap-x-4 border-b border-border py-2.5 last:border-b-0"
          >
            <span
              aria-hidden="true"
              className="size-2 rounded-full border border-fg-tertiary bg-bg"
            />
            <span className="font-mono text-xs text-fg">{step.name}</span>
            <span className="text-small text-fg-secondary">{step.note}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 flex items-center gap-2 rounded-sm border border-border bg-bg-subtle px-3 py-2 font-mono text-xs text-fg-secondary">
        <span aria-hidden="true" className="h-px w-5 shrink-0 bg-accent" />
        xterm.js acks → the actor sends more. Backpressure caps memory.
      </p>

      <h3 className="mt-12 text-h3 text-fg">One actor per session</h3>
      <p className="mt-2 text-small text-fg-secondary">
        Each terminal or SSH session is its own actor with an explicit state:
      </p>
      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Session states">
        {STATES.map((state) => (
          <li
            key={state}
            className="rounded-xs border border-border bg-bg-subtle px-2 py-1 font-mono text-xs text-fg-secondary"
          >
            {state}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* --------------------------------------------------------------- security -- */

const SECURITY: readonly ReactNode[] = [
  'No host-key auto-accept; a changed key is blocked.',
  'Secrets only in the OS keychain or the vault. The SQLite database holds none.',
  'No passwords in argv. Logs and diagnostic reports are redacted.',
  'Clipboard writes from servers (OSC 52) are off; a multi-line paste asks first.',
  'SFTP path-traversal guards. Tunnels bind to 127.0.0.1 by default.',
  'No telemetry, accounts, cloud or update checks.',
  <>
    Supply chain: Rust 2024 with{' '}
    <code className="font-mono text-[0.9em]">unsafe_code = &quot;deny&quot;</code>, cargo-deny, pnpm
    audit, a licence allowlist, GitHub Actions pinned by SHA.
  </>,
];

function Security() {
  return (
    <div>
      <h3 className="text-h3 text-fg">Security model</h3>
      <p className="mt-2 text-small text-fg-secondary">What is implemented today:</p>
      <ul className="mt-4 flex flex-col">
        {SECURITY.map((item, i) => (
          <li
            key={i}
            className="flex gap-3 border-t border-border py-2.5 text-small text-fg-secondary"
          >
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success-text" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <Callout variant="note" title="Internal audit, Phase 8" className="mt-4">
        “No critical or high findings remain.” This is the project’s own review, not an independent
        audit.{' '}
        <TextLink href={repoFile('docs/security/SECURITY_AUDIT.md')} external underline="always">
          Read the audit
        </TextLink>
      </Callout>
      <Callout variant="warning" title="Not implemented: code signing" className="mt-3">
        Builds are unsigned, so Windows SmartScreen and macOS Gatekeeper will warn.
      </Callout>
    </div>
  );
}

/* --------------------------------------------------------------- measured -- */

const CAVEAT = 'WSL2/WSLg, Intel Core i5-12400, 4 vCPU';
const SHORT_CAVEAT = 'WSL2/WSLg · i5-12400 · 4 vCPU';

const MEASURED: readonly { value: string; unit: string; label: string; caveat: string }[] = [
  {
    value: '799–879',
    unit: 'ms',
    label: 'Cold start to the first data frame',
    caveat: SHORT_CAVEAT,
  },
  { value: '214', unit: 'ms', label: '30 concurrent SSH logins', caveat: SHORT_CAVEAT },
  { value: '17', unit: 'ms', label: 'Reconnect', caveat: SHORT_CAVEAT },
  {
    value: '181',
    unit: 'MiB/s',
    label: 'SFTP upload, 1 GiB',
    caveat: `${SHORT_CAVEAT} · localhost OpenSSH`,
  },
  {
    value: '182',
    unit: 'MiB/s',
    label: 'SFTP download, 1 GiB',
    caveat: `${SHORT_CAVEAT} · localhost OpenSSH`,
  },
  { value: '≈ 1', unit: '%', label: 'CPU of one core with sessions open', caveat: SHORT_CAVEAT },
];

function Measured() {
  return (
    <div className="mt-20 border-t border-border pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-accent-text">Measured</p>
          <h3 id="measured-title" className="mt-3 text-h3 text-fg">
            Numbers from the project’s own benchmarks
          </h3>
        </div>
        <p className="max-w-md text-small text-fg-secondary">
          All on {CAVEAT}. <span className="text-fg">Not measured on Windows or macOS.</span>
        </p>
      </div>
      <div className="mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {MEASURED.map((stat) => (
          <Stat key={stat.label} {...stat} />
        ))}
      </div>
      <p className="mt-10 text-caption text-fg-tertiary">
        Release run #2, all passing: 365 Rust tests, 672 Vitest tests, 16 tests against OpenSSH in
        Docker, 10 Playwright tests. Source:{' '}
        <TextLink
          href={`${REPO}/tree/main/docs/testing/benchmarks`}
          external
          variant="subtle"
          underline="always"
        >
          benchmarks in the repository
        </TextLink>
        .
      </p>
    </div>
  );
}

export function Architecture() {
  return (
    <Section
      id="architecture"
      eyebrow="Architecture"
      title="One Rust core. Two front ends."
      description="The desktop app and the jafari CLI run on the same core, with the same SQLite database, the same keychain or vault and the same known hosts."
      className="border-t border-border"
    >
      <Diagram />
      <div className="mt-20 grid gap-14 lg:grid-cols-2 lg:gap-16">
        <Pipeline />
        <Security />
      </div>
      <Measured />
    </Section>
  );
}
