import {
  InlineCode,
  Section,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@jafari/design-system';
import {
  Check,
  Clock,
  FileText,
  FolderOpen,
  KeyRound,
  Lock,
  RefreshCw,
  Shield,
  TriangleAlert,
  Waypoints,
} from '@jafari/icons';
import type { ReactNode } from 'react';
import { FeatureList, type FeatureItem } from '../components/FeatureList';
import { FakeButton, PreviewPanel } from '../components/PreviewPanel';

/** Sample fingerprints: the first is the one from the CLI documentation. */
const TRUSTED = 'SHA256:hoRJPBYrkd0aBkWVy9uuhyTJYtMTxzr38+vWdcaDM3g';
const PRESENTED = 'SHA256:Q7mvK2f0bT9xRe1LwZp4N8rYcH3sJd6uVa5gEo2iMkA';

const HOST_KEY_POINTS: readonly { title: string; body: ReactNode }[] = [
  {
    title: 'No auto-accept.',
    body: 'The first connection shows the server’s SHA256 fingerprint. You compare it and decide.',
  },
  {
    title: 'A changed key is blocked.',
    body: 'There is no “continue” button. Remove the old key yourself if the change is expected.',
  },
  {
    title: 'Every hop is verified.',
    body: 'Jump hosts get the same check as the server behind them.',
  },
  {
    title: 'Diagnostics without logging in.',
    body: (
      <>
        DNS → TCP → SSH server → host key → sign-in methods, each step timed. The same check runs as{' '}
        <InlineCode>jafari diagnose</InlineCode>.
      </>
    ),
  },
];

const FEATURES: readonly FeatureItem[] = [
  {
    icon: <FolderOpen />,
    title: 'Profiles, groups, favourites',
    body: 'Host, port, user and sign-in method per server. Coloured groups and favourites live in the sidebar; Enter connects.',
  },
  {
    icon: <FileText />,
    title: (
      <>
        Import <span className="font-mono text-[0.95em]">~/.ssh/config</span>
      </>
    ),
    body: 'IdentityFile becomes key sign-in, ProxyJump becomes a jump profile. Trusted keys import from known_hosts.',
  },
  {
    icon: <KeyRound />,
    title: 'Sign-in methods',
    body: 'Password, key file or ssh-agent (Pageant on Windows). A key’s passphrase is not stored by default.',
  },
  {
    icon: <Lock />,
    title: 'Secrets stay in a keychain',
    body: 'Saved only when you choose: in the OS keychain, or in an encrypted vault (Argon2id + XChaCha20-Poly1305) where none exists. Never sent back to the UI.',
  },
  {
    icon: <RefreshCw />,
    title: 'Sessions that recover',
    body: 'Keep-alive, connect timeout and auto-reconnect with backoff. ssh-rsa with SHA-1 and zlib compression are off.',
  },
  {
    icon: <Clock />,
    title: 'Connection history',
    body: 'When, to which server, and how it ended — a record of connections, not of the commands you typed.',
  },
];

function Fingerprints({ rows }: { rows: readonly [string, string][] }) {
  return (
    <dl className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 rounded-md bg-bg-subtle px-4 py-3">
      {rows.map(([term, value]) => (
        <div key={term} className="contents">
          <dt className="text-xs text-fg-secondary">{term}</dt>
          <dd className="min-w-0 font-mono text-xs font-medium break-all text-fg">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function UnknownHost() {
  return (
    <PreviewPanel
      title="Unknown server"
      caption="Enter does not trust the key: the dialog has no default button."
    >
      <div className="flex flex-col gap-4 p-5 text-small">
        <p className="flex gap-3 text-fg-secondary">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-warning-soft text-warning-text">
            <Shield className="size-4" aria-hidden="true" />
          </span>
          <span>
            The authenticity of{' '}
            <b className="font-mono font-medium text-fg">web-01.example.com:22</b> is not confirmed
            yet. Compare the fingerprint with the output of{' '}
            <InlineCode>ssh-keygen -lf /etc/ssh/ssh_host_*_key.pub</InlineCode> on the server.
          </span>
        </p>
        <Fingerprints
          rows={[
            ['Algorithm', 'ssh-ed25519'],
            ['Fingerprint', TRUSTED],
          ]}
        />
        <div className="flex justify-end gap-2">
          <FakeButton>Cancel</FakeButton>
          <FakeButton variant="primary">Trust and connect</FakeButton>
        </div>
      </div>
    </PreviewPanel>
  );
}

function ChangedKey() {
  return (
    <PreviewPanel
      title="web-01 — session"
      caption="If the change is expected, remove the old key in Settings → Security → Trusted host keys and connect again."
    >
      <div className="border-b border-danger/40 bg-danger-soft px-4 py-3 text-small">
        <p className="flex gap-2 text-fg">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-danger-text" aria-hidden="true" />
          <span>
            The server key has <b className="font-semibold">changed</b>. Connection blocked: a
            man-in-the-middle attack is possible.
          </span>
        </p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3 pl-6">
          <dl className="grid min-w-0 grid-cols-[4.5rem_minmax(0,1fr)] gap-x-2 gap-y-1 font-mono text-[11px]">
            <dt className="text-fg-secondary">saved</dt>
            <dd className="min-w-0 break-all text-fg">{TRUSTED}</dd>
            <dt className="text-fg-secondary">received</dt>
            <dd className="min-w-0 break-all text-fg">{PRESENTED}</dd>
          </dl>
          <FakeButton>
            <Shield aria-hidden="true" />
            Known hosts
          </FakeButton>
        </div>
      </div>
      <div className="h-24 bg-bg p-4 font-mono text-xs text-fg-tertiary">
        No session. Nothing was sent to the server.
      </div>
    </PreviewPanel>
  );
}

const STEPS: readonly [string, string, string][] = [
  ['DNS', '203.0.113.12', '1.8 ms'],
  ['TCP', '203.0.113.12:22', '21.4 ms'],
  ['SSH server', 'SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5', ''],
  ['Host key', 'ssh-ed25519 · trusted', '48.3 ms'],
  ['Sign-in methods', 'publickey, password', ''],
];

function Diagnostics() {
  return (
    <PreviewPanel
      title="Diagnostics — connection check"
      caption="Sample timings. The report removes passwords, keys and tokens; hosts and names can be masked too."
    >
      <div className="p-5">
        <p className="mb-4 font-mono text-xs text-fg-secondary">deploy@web-01.example.com:22</p>
        <ol className="flex flex-col">
          {STEPS.map(([label, value, ms], index) => (
            <li
              key={label}
              className="relative grid grid-cols-[1.25rem_minmax(0,7.5rem)_minmax(0,1fr)_auto] items-center gap-x-3 py-2 text-small"
            >
              {index < STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-7 bottom-[-0.5rem] left-[0.5625rem] w-px bg-border"
                />
              ) : null}
              <span className="relative grid size-5 place-items-center rounded-full bg-success-soft text-success-text">
                <Check className="size-3" aria-hidden="true" />
              </span>
              <span className="truncate text-fg">
                <span className="sr-only">Passed: </span>
                {label}
              </span>
              <span className="min-w-0 truncate font-mono text-xs text-fg-secondary">{value}</span>
              <span className="font-mono text-xs text-fg-tertiary tnum">{ms}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 border-t border-border pt-3 text-caption text-fg-tertiary">
          Checked without logging in.
        </p>
      </div>
    </PreviewPanel>
  );
}

export function Servers() {
  return (
    <Section
      id="servers"
      eyebrow="Servers"
      title="Every server, verified before you type."
      description="Profiles, groups and favourites for every host. The host key is checked on every connection, on every hop."
      className="border-t border-border"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <h3 className="flex items-center gap-2 text-base font-semibold text-fg">
            <Waypoints className="size-4 text-accent-text" aria-hidden="true" />
            Mandatory host-key verification
          </h3>
          <ul className="mt-5 flex flex-col gap-4">
            {HOST_KEY_POINTS.map((point) => (
              <li key={point.title} className="flex gap-3 text-small text-fg-secondary">
                <Check className="mt-1 size-4 shrink-0 text-success-text" aria-hidden="true" />
                <span>
                  <span className="font-medium text-fg">{point.title}</span> {point.body}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <Tabs variant="segmented" defaultValue="unknown" className="min-w-0 lg:col-span-7">
          <TabsList aria-label="Host-key previews" className="max-w-full overflow-x-auto">
            <TabsTrigger value="unknown">New host</TabsTrigger>
            <TabsTrigger value="changed">Changed key</TabsTrigger>
            <TabsTrigger value="diagnostics">Diagnostics</TabsTrigger>
          </TabsList>
          <TabsContent value="unknown">
            <UnknownHost />
          </TabsContent>
          <TabsContent value="changed">
            <ChangedKey />
          </TabsContent>
          <TabsContent value="diagnostics">
            <Diagnostics />
          </TabsContent>
        </Tabs>
      </div>

      <FeatureList items={FEATURES} columns={3} className="mt-16" />
    </Section>
  );
}
