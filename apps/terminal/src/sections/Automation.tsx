import {
  Callout,
  CodeBlock,
  cn,
  InlineCode,
  Section,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@jafari/design-system';
import { ChevronDown, Lock, Search, Server, TriangleAlert } from '@jafari/icons';
import { StarGlyph } from '../components/glyphs';
import { FakeButton, PreviewPanel } from '../components/PreviewPanel';
import { EXIT_CODES } from '../content/facts';

/* ------------------------------------------------------------- previews -- */

function SnippetsPreview() {
  return (
    <PreviewPanel
      title="Snippets"
      caption="Variables are asked for before the command is inserted or run."
    >
      <div className="flex flex-col">
        <div className="p-3">
          <div className="flex h-8 items-center gap-2 rounded-md border border-border bg-bg-subtle px-2.5 text-xs text-fg-tertiary">
            <Search className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Name, command or #tag</span>
          </div>
        </div>
        <div className="px-3 pb-3">
          <p className="flex items-center gap-1 px-1 pb-1 text-[11px] font-medium text-fg-tertiary">
            <ChevronDown className="size-3" aria-hidden="true" />
            Services
          </p>
          <div className="rounded-sm bg-accent-soft px-2 py-1.5">
            <p className="flex items-center gap-1.5 text-xs font-medium text-fg">
              Restart service
              <StarGlyph className="size-3 text-fg-secondary" />
              <span className="sr-only">(favourite)</span>
              <span className="ml-auto font-mono text-[10.5px] font-normal text-fg-secondary">
                #nginx #systemd
              </span>
            </p>
            <p className="mt-0.5 truncate font-mono text-[11px] text-fg-secondary">
              sudo systemctl restart <span className="text-accent-text">{'{{service}}'}</span>
            </p>
          </div>
          <div className="px-2 py-1.5">
            <p className="text-xs font-medium text-fg">Disk usage</p>
            <p className="mt-0.5 truncate font-mono text-[11px] text-fg-secondary">
              du -sh <span className="text-accent-text">{'{{path}}'}</span>/* | sort -h
            </p>
          </div>
        </div>
        <div className="border-t border-border bg-bg-subtle p-3">
          <p className="text-[11px] text-fg-tertiary">Snippet “Restart service”</p>
          <label className="mt-2 flex items-center gap-2 text-xs">
            <span className="w-14 shrink-0 font-mono text-fg-secondary">service</span>
            <span className="flex h-7 min-w-0 flex-1 items-center rounded-sm border border-accent bg-bg px-2 font-mono text-fg">
              nginx
            </span>
          </label>
          <div className="mt-3 flex justify-end gap-2">
            <FakeButton>Cancel</FakeButton>
            <FakeButton variant="primary">Insert</FakeButton>
          </div>
        </div>
      </div>
    </PreviewPanel>
  );
}

function DangerPreview() {
  return (
    <PreviewPanel
      title="Dangerous command"
      caption="Found by the checker, not by the snippet’s name. Run is never the default button."
    >
      <div className="flex flex-col gap-3 p-4 text-xs">
        <p className="flex gap-2 text-fg">
          <TriangleAlert className="mt-px size-4 shrink-0 text-danger-text" aria-hidden="true" />
          <span>
            The command can delete data or stop the machine — and will run in{' '}
            <b className="font-semibold">3 sessions at once</b> (broadcast).
          </span>
        </p>
        <pre className="overflow-hidden rounded-sm bg-bg-subtle p-2.5 font-mono text-[11px] whitespace-pre-wrap text-fg">
          rm -rf /var/www/site/releases/2026-11-20
        </pre>
        <ul className="list-disc pl-5 text-fg-secondary">
          <li>recursive deletion (rm -r)</li>
        </ul>
        <div className="flex justify-end gap-2 pt-1">
          <FakeButton>Cancel</FakeButton>
          <FakeButton variant="danger">Run in 3 sessions</FakeButton>
        </div>
      </div>
    </PreviewPanel>
  );
}

function BroadcastPreview() {
  const sessions = [
    { name: 'web-01', on: true },
    { name: 'web-02', on: true },
    { name: 'worker-01', on: true },
    { name: 'db-01', on: false },
  ];
  return (
    <PreviewPanel
      title="Broadcast input"
      caption="Ctrl+Shift+B. Off by default; only the sessions you tick receive input."
    >
      <div className="h-1 bg-accent" aria-hidden="true" />
      <div className="flex flex-col gap-1 p-3">
        <p className="px-1 pb-1 text-[11px] font-medium text-fg-tertiary">Send input to</p>
        {sessions.map((s) => (
          <div
            key={s.name}
            className={cn(
              'flex h-8 items-center gap-2.5 rounded-sm px-2 text-xs',
              s.on ? 'text-fg' : 'text-fg-secondary',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'grid size-3.5 shrink-0 place-items-center rounded-[3px] border',
                s.on ? 'border-accent bg-accent text-accent-fg' : 'border-border-strong',
              )}
            >
              {s.on ? (
                <svg
                  viewBox="0 0 12 12"
                  className="size-2.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path d="M2.5 6.2 5 8.5l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
            </span>
            <span className="sr-only">{s.on ? 'Selected:' : 'Not selected:'}</span>
            <Server className="size-3.5 shrink-0 text-fg-tertiary" aria-hidden="true" />
            <span className="font-mono">{s.name}</span>
          </div>
        ))}
      </div>
      <div className="flex h-7 items-center justify-between gap-2 border-t border-border bg-bg-subtle px-3 text-[11px]">
        <span className="truncate text-fg-secondary">● deploy@web-01</span>
        <span className="shrink-0 rounded-xs bg-accent-soft px-1.5 py-0.5 font-mono font-semibold tracking-wide text-accent-soft-text">
          BROADCAST · 3
        </span>
      </div>
    </PreviewPanel>
  );
}

/* -------------------------------------------------------------------- CLI -- */

/** Formats rows like the CLI does: columns padded to the widest cell, two spaces apart. */
function table(rows: readonly (readonly string[])[]): string {
  const widths: number[] = [];
  for (const row of rows)
    row.forEach((cell, i) => (widths[i] = Math.max(widths[i] ?? 0, cell.length)));
  return rows
    .map((row) =>
      row
        .map((cell, i) => (i === row.length - 1 ? cell : cell.padEnd(widths[i] ?? 0)))
        .join('  ')
        .trimEnd(),
    )
    .join('\n');
}

const FINGERPRINT = 'SHA256:hoRJPBYrkd0aBkWVy9uuhyTJYtMTxzr38+vWdcaDM3g';

const TRANSCRIPTS: readonly { id: string; label: string; code: string }[] = [
  {
    id: 'inventory',
    label: 'Inventory',
    code: [
      '$ jafari list',
      table([
        ['NAME', 'TARGET', 'AUTH', 'VIA'],
        ['★ web-01', 'deploy@web-01.example.com:22', 'agent', ''],
        ['web-02', 'deploy@web-02.example.com:22', 'agent', ''],
        ['db-01', 'deploy@db-01.example.com:22', 'key', 'bastion'],
        ['bastion', 'ops@bastion.example.com:22', 'key', ''],
      ]),
      '$ jafari list tunnels',
      table([
        ['NAME', 'TYPE', 'LISTEN', 'TARGET', 'VIA'],
        ['postgres', 'local', '127.0.0.1:15432', 'db-01.internal:5432', 'web-01'],
        ['socks', 'socks', '127.0.0.1:1080', '*', 'web-01'],
      ]),
    ].join('\n'),
  },
  {
    id: 'diagnose',
    label: 'Diagnose',
    code: [
      '$ jafari diagnose web-01',
      'server web-01.example.com:22',
      '  ok   DNS            203.0.113.12 (1.8 ms)',
      '  ok   TCP            203.0.113.12:22 (21.4 ms)',
      '  ok   SSH server     SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5',
      `  ok   Host key       ssh-ed25519 ${FINGERPRINT} (48.3 ms)`,
      '  ok   Login methods  publickey, password',
      '$ echo $?',
      '0',
    ].join('\n'),
  },
  {
    id: 'scripts',
    label: 'Scripts',
    code: [
      '# --json for machines; field names are stable',
      "$ jafari diagnose web-01 --json | jq -r '.target.hostKey.fingerprint'",
      FINGERPRINT,
      '',
      '# No terminal: the password comes from stdin, never from an option',
      `$ printf '%s\\n' "$PASS" | jafari connect web-01 --password-stdin \\`,
      `    --accept-host-key ${FINGERPRINT}`,
      '',
      '# Branch on stable exit codes',
      '$ jafari diagnose web-02 > /dev/null; echo $?',
      '6',
      '# 6: host key unknown or changed, so a script can stop here',
    ].join('\n'),
  },
  {
    id: 'desktop',
    label: 'Desktop',
    code: [
      '# Starts the desktop app if it is not running',
      '$ jafari workspace open on-call',
      '# Needs the running desktop app (exit code 7 otherwise)',
      '$ jafari sessions',
      table([
        ['ID', 'TITLE', 'SESSION', 'STATE'],
        ['3f9c2a71', 'web-01', 'ssh deploy@web-01.example.com:22', 'connected'],
        ['b81e04d2', 'db-01', 'ssh deploy@db-01.example.com:22', 'connected'],
      ]),
      '# In this process, until Ctrl+C',
      '$ jafari tunnel start postgres --foreground',
    ].join('\n'),
  },
];

/* ---------------------------------------------------------------- section -- */

export function Automation() {
  return (
    <Section
      id="automation"
      eyebrow="Automation"
      title="Snippets for repeated commands. A CLI for scripts."
      description="There is no scheduler and no deployment engine. There are snippets with variables, broadcast input when you ask for it, and a jafari command with JSON output and stable exit codes."
      className="border-t border-border"
    >
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        <div className="min-w-0">
          <h3 className="mb-4 text-base font-semibold text-fg">
            Snippets with <span className="font-mono text-[0.95em]">{'{{variables}}'}</span>
          </h3>
          <SnippetsPreview />
          <p className="mt-4 text-small text-fg-secondary">
            Categories, #tags and favourites. Import and export as JSON.
          </p>
        </div>
        <div className="min-w-0">
          <h3 className="mb-4 text-base font-semibold text-fg">
            Confirmation for dangerous commands
          </h3>
          <DangerPreview />
          <p className="mt-4 text-small text-fg-secondary">
            <InlineCode>rm -rf</InlineCode>, <InlineCode>mkfs</InlineCode>,{' '}
            <InlineCode>dd</InlineCode>, <InlineCode>shutdown</InlineCode>,{' '}
            <InlineCode>docker system prune</InlineCode>, <InlineCode>kubectl delete</InlineCode>{' '}
            and similar ask first.
          </p>
        </div>
        <div className="min-w-0 md:col-span-2 lg:col-span-1">
          <h3 className="mb-4 text-base font-semibold text-fg">Broadcast, only where you choose</h3>
          <BroadcastPreview />
          <p className="mt-4 text-small text-fg-secondary">
            An orange bar and a BROADCAST badge stay on screen while input goes to several sessions.
          </p>
        </div>
      </div>

      <div className="mt-16 grid gap-10 sm:mt-20 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <h3 className="text-h3 text-fg">
            The <span className="font-mono">jafari</span> CLI
          </h3>
          <p className="mt-2 max-w-xl text-small text-fg-secondary">
            Same core, database, keychain or vault and known hosts as the desktop app. Hosts and
            output below are sample data in the CLI’s real format.
          </p>
          <Tabs variant="segmented" defaultValue="inventory" className="mt-6">
            <TabsList aria-label="CLI examples" className="max-w-full overflow-x-auto">
              {TRANSCRIPTS.map((t) => (
                <TabsTrigger key={t.id} value={t.id}>
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {TRANSCRIPTS.map((t) => (
              <TabsContent key={t.id} value={t.id}>
                <CodeBlock
                  code={t.code}
                  language="console"
                  languageLabel="terminal"
                  copyable={false}
                />
              </TabsContent>
            ))}
          </Tabs>
        </div>

        <div className="min-w-0 lg:col-span-5">
          <h3 className="text-h3 text-fg">Stable exit codes</h3>
          <p className="mt-2 text-small text-fg-secondary">
            Scripts may rely on them: codes only get added, never change meaning.
          </p>
          <Table containerClassName="mt-6">
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Code</TableHead>
                <TableHead>Meaning</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {EXIT_CODES.map((row) => (
                <TableRow key={row.code}>
                  <TableCell className="py-2 font-mono text-xs tnum">{row.code}</TableCell>
                  <TableCell className="py-2">{row.meaning}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Callout
            variant="note"
            icon={<Lock />}
            title="No option ever takes a password"
            className="mt-6"
          >
            A value in argv shows up in <InlineCode>ps</InlineCode> and in shell history. Secrets
            come from ssh-agent, the keychain or vault, a prompt without echo, or{' '}
            <InlineCode>--password-stdin</InlineCode>.
          </Callout>
        </div>
      </div>
    </Section>
  );
}
