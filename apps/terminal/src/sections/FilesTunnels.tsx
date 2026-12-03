import { cn, Section } from '@jafari/design-system';
import { ArrowDown, ArrowUp, Check, File, Folder, Network, X } from '@jafari/icons';
import type { ReactNode } from 'react';
import { Keys } from '../components/Keys';
import { FakeButton, PreviewPanel } from '../components/PreviewPanel';

/* -------------------------------------------------------------------- SFTP -- */

interface FileRow {
  name: string;
  size?: string;
  dir?: boolean;
  selected?: boolean;
}

const LOCAL: readonly FileRow[] = [
  { name: '..', dir: true },
  { name: 'assets', dir: true },
  { name: 'index.html', size: '6.2 KB' },
  { name: 'release-2026-12-03.tar.gz', size: '48.6 MB', selected: true },
  { name: 'robots.txt', size: '68 B' },
];

const REMOTE: readonly FileRow[] = [
  { name: '..', dir: true },
  { name: 'releases', dir: true },
  { name: 'shared', dir: true },
  { name: 'index.html', size: '6.0 KB' },
  { name: 'nginx.conf', size: '2.1 KB' },
];

function Pane({
  title,
  path,
  rows,
  className,
}: {
  title: string;
  path: string;
  rows: readonly FileRow[];
  className?: string;
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <div className="flex h-9 items-center justify-between gap-2 border-b border-border px-3">
        <span className="shrink-0 text-xs font-medium text-fg">{title}</span>
        <span className="min-w-0 truncate font-mono text-[11px] text-fg-tertiary">{path}</span>
      </div>
      <div className="p-1.5">
        {rows.map((row) => (
          <div
            key={row.name}
            className={cn(
              'flex h-7 items-center gap-2 rounded-sm px-2 text-xs text-fg-secondary',
              row.selected && 'bg-accent-soft text-fg',
            )}
          >
            {row.dir ? (
              <Folder className="size-3.5 shrink-0 text-fg-tertiary" aria-hidden="true" />
            ) : (
              <File className="size-3.5 shrink-0 text-fg-tertiary" aria-hidden="true" />
            )}
            <span className="min-w-0 flex-1 truncate font-mono">{row.name}</span>
            {row.size ? (
              <span className="shrink-0 font-mono text-[11px] text-fg-tertiary tnum">
                {row.size}
              </span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function Transfer({
  direction,
  name,
  children,
  status,
}: {
  direction: 'up' | 'down';
  name: string;
  children?: ReactNode;
  status: ReactNode;
}) {
  const Arrow = direction === 'up' ? ArrowUp : ArrowDown;
  return (
    <div className="flex flex-col gap-2 border-t border-border px-3 py-2.5 first:border-t-0">
      <div className="flex min-w-0 items-center gap-2 text-xs">
        <Arrow className="size-3.5 shrink-0 text-fg-tertiary" aria-hidden="true" />
        <span className="sr-only">{direction === 'up' ? 'Upload:' : 'Download:'}</span>
        <span className="min-w-0 flex-1 truncate font-mono text-fg">{name}</span>
        {status}
      </div>
      {children}
    </div>
  );
}

function SftpPreview() {
  return (
    <PreviewPanel
      title="SFTP — web-01"
      caption="Sample files. Transfers run three at a time and resume after a reconnect."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 sm:divide-x sm:divide-border">
        <Pane title="This computer" path="~/projects/site/dist" rows={LOCAL} />
        <Pane title="web-01" path="/var/www/site" rows={REMOTE} className="hidden sm:block" />
      </div>
      <div className="border-t border-border bg-bg-subtle">
        <div className="flex h-8 items-center justify-between px-3 text-[11px] font-medium text-fg-tertiary">
          <span>Transfers</span>
          <span className="tnum">3</span>
        </div>
        <div className="border-t border-border bg-bg">
          <Transfer
            direction="up"
            name="release-2026-12-03.tar.gz"
            status={
              <FakeButton variant="ghost" className="h-6 px-1.5">
                <X aria-hidden="true" />
                Cancel
              </FakeButton>
            }
          >
            <div className="flex items-center gap-3 pl-5.5">
              <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-surface-hover">
                <span className="absolute inset-y-0 left-0 w-[64%] rounded-full bg-accent" />
              </span>
              <span className="shrink-0 font-mono text-[11px] text-fg-secondary tnum">
                31.1 of 48.6 MB · 64%
              </span>
            </div>
          </Transfer>
          <Transfer
            direction="up"
            name="index.html"
            status={<span className="shrink-0 text-[11px] text-warning-text">Already exists</span>}
          >
            <div className="flex flex-wrap gap-1.5 pl-5.5">
              <FakeButton className="h-6">Replace</FakeButton>
              <FakeButton className="h-6">Keep both</FakeButton>
              <FakeButton className="h-6">Skip</FakeButton>
            </div>
          </Transfer>
          <Transfer
            direction="down"
            name="nginx.conf"
            status={
              <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-success-text">
                <Check className="size-3" aria-hidden="true" />
                Done
              </span>
            }
          />
        </div>
      </div>
    </PreviewPanel>
  );
}

/* ----------------------------------------------------------------- tunnels -- */

interface TunnelRow {
  name: string;
  kind: string;
  from: string;
  to: string;
  traffic?: string;
  running: boolean;
}

const TUNNELS: readonly TunnelRow[] = [
  {
    name: 'postgres',
    kind: 'local · -L',
    from: '127.0.0.1:15432',
    to: 'db-01.internal:5432',
    traffic: '↓ 2.4 MB  ↑ 310 KB',
    running: true,
  },
  {
    name: 'socks',
    kind: 'SOCKS5 · -D',
    from: '127.0.0.1:1080',
    to: '*',
    traffic: '↓ 14.2 MB  ↑ 1.1 MB',
    running: true,
  },
  {
    name: 'admin-ui',
    kind: 'local · -L',
    from: '127.0.0.1:8080',
    to: '10.0.2.15:80',
    running: false,
  },
  {
    name: 'webhook-dev',
    kind: 'remote · -R',
    from: 'server 127.0.0.1:9000',
    to: '127.0.0.1:3000',
    running: false,
  },
];

function TunnelsPreview() {
  return (
    <PreviewPanel
      title="Tunnels"
      caption="Sample tunnels via web-01. Counters update while a tunnel runs."
    >
      <ul>
        {TUNNELS.map((t) => (
          <li
            key={t.name}
            className="flex flex-col gap-1.5 border-t border-border px-4 py-3 first:border-t-0"
          >
            <div className="flex items-center gap-2 text-small">
              <Network className="size-3.5 shrink-0 text-fg-tertiary" aria-hidden="true" />
              <span className="font-medium text-fg">{t.name}</span>
              <span className="rounded-xs border border-border bg-bg-subtle px-1.5 font-mono text-[11px] text-fg-secondary">
                {t.kind}
              </span>
              <span
                className={cn(
                  'ml-auto inline-flex shrink-0 items-center gap-1.5 text-xs',
                  t.running ? 'text-success-text' : 'text-fg-tertiary',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-1.5 rounded-full',
                    t.running ? 'bg-success' : 'bg-border-strong',
                  )}
                />
                {t.running ? 'Running' : 'Stopped'}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pl-5.5 font-mono text-[11px]">
              <span className="min-w-0 text-fg-secondary">
                {t.from} <span className="text-fg-tertiary">→</span> {t.to}
              </span>
              {t.traffic ? (
                <span className="whitespace-pre text-fg-secondary tnum">{t.traffic}</span>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </PreviewPanel>
  );
}

function Points({ items }: { items: readonly ReactNode[] }) {
  return (
    <ul className="mt-6 flex flex-col">
      {items.map((item, i) => (
        <li key={i} className="border-t border-border py-3 text-small text-fg-secondary">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function FilesTunnels() {
  return (
    <Section
      id="files"
      eyebrow="Files & tunnels"
      title="SFTP and tunnels on the connection you already have."
      description="SFTP opens as a tab next to the SSH session and reuses its connection: no second login. Tunnels forward local, remote and SOCKS5 traffic."
      className="border-t border-border"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-10">
        <div className="min-w-0 lg:col-span-7">
          <SftpPreview />
        </div>
        <div className="lg:col-span-5">
          <h3 className="text-h3 text-fg">Two panes, one queue</h3>
          <Points
            items={[
              <>
                <span className="text-fg">This computer and the server, side by side.</span> Drag
                files between panes, or from your file manager onto the server.
              </>,
              <>
                <span className="text-fg">A queue with progress, cancel and retry.</span> Name
                conflicts ask: replace, keep both or skip. Large files stream; three transfers run
                in parallel.
              </>,
              <>
                <span className="text-fg">Survives a dropped connection.</span> Transfers resume
                after the session reconnects.
              </>,
            ]}
          />
          <ul
            className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-fg-secondary"
            aria-label="Keys in the SFTP panes"
          >
            {[
              ['F5', 'Copy'],
              ['F2', 'Rename'],
              ['F7', 'New folder'],
              ['F8', 'Delete'],
            ].map(([key, label]) => (
              <li key={key} className="inline-flex items-center gap-2">
                <Keys keys={[key!]} />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-16 grid gap-12 sm:mt-20 lg:grid-cols-12 lg:items-start lg:gap-10">
        <div className="lg:order-2 lg:col-span-7">
          <TunnelsPreview />
        </div>
        <div className="lg:order-1 lg:col-span-5">
          <h3 className="text-h3 text-fg">Tunnels that stay local</h3>
          <Points
            items={[
              <>
                <span className="text-fg">Local (-L), remote (-R) and SOCKS5 (-D).</span> Start and
                stop from the sidebar, the palette or{' '}
                <code className="font-mono text-[0.9em] text-fg">jafari tunnel</code>.
              </>,
              <>
                <span className="text-fg">127.0.0.1 by default.</span> A port opens to the network
                only when you set it to. Check whether a port is free before you start.
              </>,
              <>
                <span className="text-fg">Live traffic counters, optional autostart.</span> A
                background mode, off by default, keeps tunnels running from the tray.
              </>,
            ]}
          />
        </div>
      </div>
    </Section>
  );
}
