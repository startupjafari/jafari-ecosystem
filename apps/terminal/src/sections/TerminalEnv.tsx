import { cn, Section, Tabs, TabsContent, TabsList, TabsTrigger } from '@jafari/design-system';
import {
  Braces,
  Clock,
  Columns2,
  Command,
  FileText,
  Layers,
  LayoutGrid,
  Network,
  Search,
  Server,
  SquareTerminal,
  TriangleAlert,
} from '@jafari/icons';
import type { ReactNode } from 'react';
import { FeatureList, Token, type FeatureItem } from '../components/FeatureList';
import { Keys } from '../components/Keys';
import { PreviewPanel } from '../components/PreviewPanel';
import { SHELLS, SHORTCUTS, type Shortcut } from '../content/facts';

const FEATURES: readonly FeatureItem[] = [
  {
    icon: <Columns2 />,
    title: 'Tabs, splits and workspaces',
    body: 'Pin, colour and rename tabs. Split right or down. Save tabs and panes as a workspace, with optional auto-connect; the previous tabs come back on launch.',
  },
  {
    icon: <Layers />,
    title: 'Several windows, one session',
    body: 'Drag a tab into another window and nothing restarts: the screen, the scrollback and a running vim or htop move as they are.',
  },
  {
    icon: <Search />,
    title: 'Search the output',
    body: 'Case-sensitive, whole word or regular expression.',
  },
  {
    icon: <FileText />,
    title: 'Session logs, when you ask',
    body: 'Off by default. Output only, colours stripped, rotated, files readable only by you (0600). A REC badge shows while recording.',
  },
  {
    icon: <TriangleAlert />,
    title: 'Production looks different',
    body: 'Servers in a production group get a red frame around the terminal, so you know where you are typing.',
  },
];

interface PaletteRow {
  icon: ReactNode;
  label: string;
  detail?: string;
  hint?: readonly string[];
  active?: boolean;
}

const PALETTE: readonly { group: string; rows: readonly PaletteRow[] }[] = [
  {
    group: 'Recent',
    rows: [{ icon: <Clock />, label: 'Recent: web-01', detail: 'deploy@web-01.example.com:22' }],
  },
  {
    group: 'Commands',
    rows: [
      { icon: <Command />, label: 'Split right', hint: ['Ctrl', 'Shift', 'D'] },
      { icon: <Command />, label: 'Search in terminal', hint: ['Ctrl', 'F'] },
    ],
  },
  {
    group: 'Servers',
    rows: [
      {
        icon: <Server />,
        label: 'Connect: db-01',
        detail: 'deploy@db-01.example.com',
        active: true,
      },
      { icon: <Server />, label: 'Connect: worker-01', detail: 'deploy@worker-01.example.com' },
    ],
  },
  {
    group: 'Snippets',
    rows: [
      {
        icon: <Braces />,
        label: 'Snippet: Restart service',
        detail: 'sudo systemctl restart {{service}}',
      },
    ],
  },
  { group: 'Tunnels', rows: [{ icon: <Network />, label: 'Stop tunnel: postgres' }] },
  { group: 'Workspaces', rows: [{ icon: <LayoutGrid />, label: 'Open workspace: on-call' }] },
];

function Palette() {
  return (
    <PreviewPanel
      title="Command palette — Ctrl+Shift+P"
      caption="Commands, recent connections, servers, snippets, tunnels and workspaces in one list."
    >
      <div className="bg-surface-elevated">
        <div className="flex h-11 items-center gap-2.5 border-b border-border px-4 text-small text-fg-tertiary">
          <Search className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Command, server, snippet, tunnel…</span>
        </div>
        <div className="flex flex-col gap-1 p-2">
          {PALETTE.map((section) => (
            <div key={section.group}>
              <p className="px-2 pt-1.5 pb-1 text-[11px] font-medium text-fg-tertiary">
                {section.group}
              </p>
              {section.rows.map((row) => (
                <div
                  key={row.label}
                  className={cn(
                    'flex h-8 items-center gap-2.5 rounded-sm px-2 text-small text-fg-secondary [&_svg]:size-3.5 [&_svg]:shrink-0',
                    row.active &&
                      'bg-surface-hover text-fg shadow-[inset_2px_0_0_var(--jf-accent)]',
                  )}
                >
                  <span aria-hidden="true" className="flex">
                    {row.icon}
                  </span>
                  <span className="shrink-0 truncate">{row.label}</span>
                  {row.detail ? (
                    <span
                      className={cn(
                        'min-w-0 flex-1 truncate font-mono text-[11px]',
                        row.active ? 'text-fg-secondary' : 'text-fg-tertiary',
                      )}
                    >
                      {row.detail}
                    </span>
                  ) : (
                    <span className="flex-1" />
                  )}
                  {row.hint ? <Keys keys={row.hint} className="hidden sm:inline-flex" /> : null}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </PreviewPanel>
  );
}

function ShortcutList({ platform }: { platform: 'pc' | 'mac' }) {
  return (
    <ul className="grid gap-x-10 sm:grid-cols-2">
      {SHORTCUTS.map((shortcut: Shortcut) => (
        <li
          key={shortcut.action}
          className="flex min-h-11 items-center justify-between gap-4 border-b border-border py-2 text-small"
        >
          <span className="text-fg">{shortcut.action}</span>
          <Keys keys={shortcut[platform]} />
        </li>
      ))}
    </ul>
  );
}

export function TerminalEnv() {
  return (
    <Section
      id="terminal"
      eyebrow="Terminal"
      title="Local shells and remote sessions, side by side."
      description="Tabs, splits, workspaces and several windows on one session manager. Every command is in the palette and has a shortcut."
      className="border-t border-border"
    >
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-14">
        <div className="min-w-0">
          <Palette />
        </div>
        <div className="min-w-0">
          <FeatureList items={FEATURES} />
          <div className="border-t border-border py-5">
            <h3 className="flex items-center gap-2 text-base font-semibold text-fg">
              <SquareTerminal className="size-4 text-accent-text" aria-hidden="true" />
              Local shells it detects
            </h3>
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Detected shells">
              {SHELLS.map((shell) => (
                <li key={shell}>
                  <Token>{shell}</Token>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-16 sm:mt-20">
        <Tabs variant="segmented" defaultValue="pc">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <h3 className="text-h3 text-fg">Default shortcuts</h3>
              <p className="mt-2 text-small text-fg-secondary">
                On Windows and Linux, Ctrl+letter belongs to the shell, so app commands use
                Ctrl+Shift. Every shortcut can be remapped; conflicts are highlighted.
              </p>
            </div>
            <TabsList aria-label="Platform">
              <TabsTrigger value="pc">Windows &amp; Linux</TabsTrigger>
              <TabsTrigger value="mac">macOS</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="pc" className="mt-2">
            <ShortcutList platform="pc" />
          </TabsContent>
          <TabsContent value="mac" className="mt-2">
            <ShortcutList platform="mac" />
          </TabsContent>
        </Tabs>
      </div>
    </Section>
  );
}
