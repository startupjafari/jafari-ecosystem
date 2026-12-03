import { cn, WindowFrame } from '@jafari/design-system';
import {
  ChevronDown,
  Clock,
  Folder,
  FolderOpen,
  LayoutGrid,
  Network,
  Plus,
  Search,
  Server,
  Settings,
  SquareTerminal,
  X,
} from '@jafari/icons';
import { useId, type CSSProperties, type ReactNode } from 'react';
import { HouseGlyph, StarGlyph } from '../../components/glyphs';
import { VERSION } from '../../content/facts';
import { CHIP_BOX, ChipBody } from './chips';
import { METRICS, type ChipId } from './metrics';
import { TerminalSession } from './TerminalSession';

/*
 * Faithful HTML recreation of the Jafari Terminal main window (brief §6):
 * sidebar 240 px · tab bar 40 px · terminal with 16 px padding · status bar
 * 28 px on one line with the sidebar footer. Labels are translated from the
 * Russian UI; hosts and numbers are sample data. Colours come from the site
 * tokens (group colours map to token hues).
 */

const GROUP = {
  production: 'var(--jf-danger)',
  staging: 'var(--jf-syntax-type)',
  internal: 'var(--jf-syntax-attr)',
} as const;

/* ---------------------------------------------------------------- sidebar -- */

function Row({
  icon,
  children,
  end,
  selected,
  indent,
  iconColor,
}: {
  icon: ReactNode;
  children: ReactNode;
  end?: ReactNode;
  selected?: boolean;
  indent?: boolean;
  iconColor?: string;
}) {
  return (
    <div
      className={cn(
        'flex h-7 items-center gap-2 rounded-sm px-2 text-fg-secondary [&_svg]:size-3.5 [&_svg]:shrink-0',
        indent && 'pl-7',
        selected && 'bg-surface-hover text-fg',
      )}
    >
      <span
        className="flex"
        style={iconColor ? ({ color: iconColor } as CSSProperties) : undefined}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {end}
    </div>
  );
}

function SectionHead({ children }: { children: ReactNode }) {
  return (
    <div className="mt-3 flex h-6 items-center gap-1 px-2 text-[11px] font-medium text-fg-tertiary">
      <ChevronDown className="size-3" />
      {children}
    </div>
  );
}

const Dot = ({ tone = 'ok' }: { tone?: 'ok' | 'idle' }) => (
  <span
    className={cn(
      'size-1.5 shrink-0 rounded-full',
      tone === 'ok' ? 'bg-success' : 'bg-border-strong',
    )}
  />
);

function Sidebar() {
  return (
    <div className="hidden w-[220px] shrink-0 flex-col border-r border-border bg-bg-subtle lg:flex xl:w-60">
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-border px-3">
        <span className="grid size-5 place-items-center rounded-[5px] border border-border-strong bg-surface-elevated font-mono text-[9px] leading-none font-bold text-fg">
          {'>_'}
        </span>
        <span className="text-[13px] font-semibold text-fg">Jafari Terminal</span>
      </div>
      <div className="p-2">
        <div className="flex h-8 items-center gap-2 rounded-md border border-border bg-bg px-2 text-[13px] text-fg-tertiary">
          <Search className="size-3.5" />
          <span className="flex-1">Filter</span>
          <span className="font-mono text-[10.5px]">Ctrl K</span>
        </div>
      </div>
      <div className="flex-1 px-2 pb-2 text-[13px]">
        <Row icon={<SquareTerminal />}>Terminals</Row>
        <Row
          icon={<Server />}
          end={<span className="font-mono text-[11px] text-fg-tertiary">9</span>}
        >
          All servers
        </Row>
        <Row icon={<StarGlyph />}>Favourites</Row>
        <SectionHead>Groups</SectionHead>
        <Row icon={<Folder />} iconColor={GROUP.production}>
          Production
        </Row>
        <Row icon={<FolderOpen />} iconColor={GROUP.staging}>
          Staging
        </Row>
        <Row icon={<Server />} indent selected end={<Dot />}>
          web-01
        </Row>
        <Row icon={<Server />} indent>
          web-02
        </Row>
        <Row icon={<Server />} indent>
          worker-01
        </Row>
        <Row icon={<Folder />} iconColor={GROUP.internal}>
          Internal
        </Row>
        <SectionHead>Tunnels</SectionHead>
        <Row icon={<Network />} end={<Dot />}>
          postgres
        </Row>
        <Row icon={<Network />} end={<Dot tone="idle" />}>
          admin-ui
        </Row>
        <SectionHead>Recent</SectionHead>
        <Row icon={<Clock />}>db-01</Row>
        <Row icon={<Clock />}>ci-runner</Row>
      </div>
      <div className="flex h-7 shrink-0 items-center gap-2 border-t border-border px-3 text-[12px] text-fg-secondary">
        <Settings className="size-3.5" />
        <span>Settings</span>
        <span className="text-fg-tertiary">·</span>
        <span className="font-mono text-[11px] text-fg-tertiary">v{VERSION}</span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- tab bar -- */

function Tab({
  icon,
  title,
  active,
  stripe,
  className,
}: {
  icon: ReactNode;
  title: string;
  active?: boolean;
  stripe?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative flex w-[200px] shrink items-center gap-2 px-2 text-[13px] font-medium [&_svg]:size-3.5 [&_svg]:shrink-0',
        active ? 'min-w-[112px] bg-bg text-fg' : 'min-w-[68px] text-fg-secondary',
        className,
      )}
    >
      {/* The kind icon gives way first on the narrowest phones. */}
      <span className="flex max-[380px]:hidden">{icon}</span>
      <span className="size-2 shrink-0 rounded-full bg-success" />
      <span className="min-w-0 flex-1 truncate">{title}</span>
      {active ? <X className="text-fg-tertiary" /> : null}
      {active && stripe ? (
        <span className="absolute inset-x-0 bottom-0 h-0.5" style={{ background: stripe }} />
      ) : null}
    </div>
  );
}

function TabBar() {
  return (
    <div className="flex h-10 shrink-0 items-stretch border-b border-border bg-bg-subtle">
      <div className="grid w-10 shrink-0 place-items-center text-fg-secondary">
        <HouseGlyph className="size-3.5" />
      </div>
      <span className="h-6 w-px shrink-0 self-center bg-border" />
      <div className="flex min-w-0 flex-1 items-stretch overflow-hidden">
        <Tab icon={<Server />} title="web-01" active stripe={GROUP.staging} />
        <Tab icon={<Server />} title="db-01" />
        <Tab icon={<SquareTerminal />} title="bash" className="hidden sm:flex" />
      </div>
      <div className="flex shrink-0 items-center gap-0.5 px-1 text-fg-secondary [&_svg]:size-3.5">
        <span className="grid size-8 place-items-center">
          <Plus />
        </span>
        <span className="hidden size-8 place-items-center sm:grid">
          <LayoutGrid />
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- status bar -- */

/** Which chips the bar keeps as it narrows (the app hides them right to left; CPU and RAM stay). */
const CHIP_VISIBILITY: Record<ChipId, string> = {
  cpu: '',
  ram: '',
  disk: 'hidden sm:inline-flex',
  load: 'hidden md:inline-flex',
  net: 'hidden xl:inline-flex',
  uptime: 'hidden xl:inline-flex',
};

function StatusBar() {
  return (
    <div className="grid h-7 shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t border-border bg-bg-subtle px-3 text-[11.5px] text-fg-secondary sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="size-2 shrink-0 rounded-full bg-success" />
        <span className="truncate text-fg">deploy@web-01.example.com</span>
      </div>
      <div className="flex items-center gap-0.5">
        {METRICS.map((metric) => (
          <span key={metric.id} className={cn(CHIP_BOX, CHIP_VISIBILITY[metric.id])}>
            <ChipBody metric={metric} />
          </span>
        ))}
      </div>
      <div className="hidden min-w-0 justify-end sm:flex">
        <span className="truncate tnum">UTF-8 · bash · 23 ms · 00:42</span>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- window -- */

export function AppPreview({ className }: { className?: string }) {
  const summaryId = `${useId()}-summary`;
  return (
    <WindowFrame
      title="Jafari Terminal — web-01"
      label="Interface preview · labels translated"
      aria-describedby={summaryId}
      className={className}
      bodyClassName="overflow-hidden"
      caption={
        <>
          <span className="text-fg-secondary">
            Interface preview · labels translated — the current app UI is in Russian.
          </span>{' '}
          Built in HTML from the documented layout; hosts, output and numbers are sample data.
          <span id={summaryId} className="sr-only">
            The main window: a sidebar with servers in coloured groups, tunnels and recent
            connections; tabs for web-01, db-01 and a local bash; an SSH session on web-01 running
            systemctl status nginx, df -h / and uptime; and a status bar with CPU 34%, RAM 61%, disk
            76% (yellow, above 70%), load 0.42, network and uptime.
          </span>
        </>
      }
    >
      <div aria-hidden="true" className="flex min-h-[248px] sm:min-h-[420px] lg:h-[588px]">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TabBar />
          <TerminalSession className="min-h-0 flex-1 bg-bg p-3 [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] sm:p-4 lg:[mask-image:none]" />
          <StatusBar />
        </div>
      </div>
    </WindowFrame>
  );
}
