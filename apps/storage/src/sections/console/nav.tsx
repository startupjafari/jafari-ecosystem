import { cn } from '@jafari/design-system';
import {
  Boxes,
  ChevronDown,
  Database,
  Ellipsis,
  KeyRound,
  LayoutGrid,
  Search,
  Server,
  ShieldCheck,
  Workflow,
  X,
} from '@jafari/icons';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { ScrollTextIcon, UserCogIcon, UsersIcon } from '../../components/icons';
import type { IconComponent } from './ui';

/**
 * The console's navigation (console/src/widgets/app-shell/model/nav.ts):
 * Overview · Data · Access & security · Infrastructure, with Placement
 * unfolding into Cluster, Backends, Migrations and Smart Cache.
 */
export type SectionId =
  | 'overview'
  | 'buckets'
  | 'search'
  | 'intents'
  | 'users'
  | 'access-keys'
  | 'roles'
  | 'audit'
  | 'encryption'
  | 'cluster'
  | 'backends'
  | 'migrations'
  | 'cache';

interface NavLeaf {
  id: SectionId;
  label: string;
}

interface NavItem {
  id: SectionId | 'placement';
  label: string;
  icon: IconComponent;
  group?: string;
  children?: NavLeaf[];
}

export const NAV: readonly NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'buckets', label: 'Buckets', icon: Boxes, group: 'Data' },
  { id: 'search', label: 'Search', icon: Search, group: 'Data' },
  { id: 'intents', label: 'Intents & jobs', icon: Workflow, group: 'Data' },
  { id: 'users', label: 'Users', icon: UsersIcon, group: 'Access & security' },
  { id: 'access-keys', label: 'Access keys', icon: KeyRound, group: 'Access & security' },
  { id: 'roles', label: 'Roles & bindings', icon: UserCogIcon, group: 'Access & security' },
  { id: 'audit', label: 'Audit log', icon: ScrollTextIcon, group: 'Access & security' },
  { id: 'encryption', label: 'Encryption', icon: ShieldCheck, group: 'Infrastructure' },
  {
    id: 'placement',
    label: 'Placement',
    icon: Server,
    group: 'Infrastructure',
    children: [
      { id: 'cluster', label: 'Cluster' },
      { id: 'backends', label: 'Backends' },
      { id: 'migrations', label: 'Migrations' },
      { id: 'cache', label: 'Smart Cache' },
    ],
  },
];

const PLACEMENT_IDS: readonly SectionId[] = ['cluster', 'backends', 'migrations', 'cache'];

function sections(): { group?: string; items: NavItem[] }[] {
  const out: { group?: string; items: NavItem[] }[] = [];
  for (const item of NAV) {
    const last = out[out.length - 1];
    if (last && last.group === item.group) last.items.push(item);
    else out.push({ group: item.group, items: [item] });
  }
  return out;
}

const rowBase =
  'flex w-full cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-left text-[13px] font-medium transition-jf ' +
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent';
const rowIdle = 'text-fg-secondary hover:bg-surface-hover hover:text-fg';
const rowActive = 'bg-accent-soft text-accent-soft-text';

/** Desktop sidebar (from lg). */
export function Sidebar({
  active,
  onSelect,
}: {
  active: SectionId;
  onSelect: (id: SectionId) => void;
}) {
  const placementActive = PLACEMENT_IDS.includes(active);
  const [placementOpen, setPlacementOpen] = useState(false);
  const listId = useId();
  const open = placementOpen || placementActive;

  return (
    <div className="hidden w-60 shrink-0 flex-col border-r border-border bg-bg-subtle lg:flex">
      <div className="flex h-14 shrink-0 items-center gap-2.5 px-4">
        <span className="flex size-8 items-center justify-center rounded-md border border-border bg-surface text-accent-text">
          <Database className="size-4" />
        </span>
        <span className="flex flex-col leading-none">
          <span className="text-sm font-semibold text-fg">JAFARI Storage</span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-accent-text">
            Admin console
          </span>
        </span>
      </div>
      <nav aria-label="Console sections" className="flex-1 overflow-y-auto px-2.5 pb-3">
        {sections().map((section) => (
          <div key={section.group ?? 'top'} className="flex flex-col gap-0.5">
            {section.group ? (
              <p className="px-2.5 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-fg-tertiary">
                {section.group}
              </p>
            ) : null}
            {section.items.map((item) => {
              const Icon = item.icon;
              if (item.children) {
                return (
                  <div key={item.id} className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={listId}
                      onClick={() => setPlacementOpen(!open)}
                      className={cn(rowBase, placementActive ? 'text-fg' : rowIdle)}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      <ChevronDown
                        className={cn(
                          'size-3.5 shrink-0 transition-transform duration-(--jf-duration-fast)',
                          open && 'rotate-180',
                        )}
                      />
                    </button>
                    <ul
                      id={listId}
                      hidden={!open}
                      className="ml-[1.2rem] flex flex-col gap-0.5 border-l border-border pl-2"
                    >
                      {item.children.map((child) => (
                        <li key={child.id}>
                          <button
                            type="button"
                            aria-current={active === child.id ? 'page' : undefined}
                            onClick={() => onSelect(child.id)}
                            className={cn(
                              rowBase,
                              'py-1.5',
                              active === child.id ? rowActive : rowIdle,
                            )}
                          >
                            {child.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              }
              const id = item.id as SectionId;
              const isActive = active === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSelect(id)}
                  className={cn(rowBase, isActive ? rowActive : rowIdle)}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="flex items-center gap-3 border-t border-border px-4 py-3">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-[11px] font-semibold text-fg-secondary"
        >
          AD
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[13px] font-medium text-fg">admin</span>
          <span className="block truncate text-[11px] text-fg-tertiary">Console account</span>
        </span>
      </div>
    </div>
  );
}

/**
 * Phone and tablet navigation (below lg), as in the console: a floating
 * capsule with the first four sections and a round "More" button that opens
 * an island with the rest. Escape and a tap outside close it.
 */
export function BottomNav({
  active,
  onSelect,
}: {
  active: SectionId;
  onSelect: (id: SectionId) => void;
}) {
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);
  const islandId = useId();
  const tabs = NAV.slice(0, 4);
  const overflow = NAV.slice(4);
  const overflowActive = !tabs.some((item) => item.id === active);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) moreRef.current?.focus({ preventScroll: true });
  };
  const select = (id: SectionId) => {
    setOpen(false);
    onSelect(id);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !open) return;
    event.stopPropagation();
    close(true);
  };

  const menuRow =
    'flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-left text-[13px] font-medium transition-jf ' +
    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent';

  return (
    <div className="lg:hidden" onKeyDown={onKeyDown}>
      {open ? (
        <div aria-hidden="true" className="absolute inset-0 z-10" onClick={() => close(false)} />
      ) : null}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col gap-2 p-3">
        {open ? (
          <div
            id={islandId}
            className="pointer-events-auto ml-auto flex max-h-[min(26rem,70vh)] w-[min(16rem,100%)] flex-col overflow-y-auto overscroll-contain rounded-lg border border-border-strong bg-surface-elevated p-1.5 shadow-lg"
          >
            {overflow.map((item) => {
              const Icon = item.icon;
              if (item.children) {
                return (
                  <div key={item.id} role="group" aria-label={item.label} className="flex flex-col">
                    <p className="flex items-center gap-3 px-2.5 pb-1 pt-2 text-[13px] font-medium text-fg-secondary">
                      <Icon className="size-4 shrink-0" />
                      {item.label}
                    </p>
                    {item.children.map((child) => (
                      <button
                        key={child.id}
                        type="button"
                        aria-current={active === child.id ? 'page' : undefined}
                        onClick={() => select(child.id)}
                        className={cn(menuRow, 'pl-9', active === child.id ? rowActive : rowIdle)}
                      >
                        {child.label}
                      </button>
                    ))}
                  </div>
                );
              }
              const id = item.id as SectionId;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={active === id ? 'page' : undefined}
                  onClick={() => select(id)}
                  className={cn(menuRow, active === id ? rowActive : rowIdle)}
                >
                  <Icon className="size-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </div>
        ) : null}
        <div className="flex items-end gap-2">
          <nav
            aria-label="Console sections"
            className="pointer-events-auto flex min-w-0 flex-1 items-stretch gap-0.5 rounded-full border border-border-strong bg-surface-elevated p-1 shadow-lg"
          >
            {tabs.map((item) => {
              const Icon = item.icon;
              const id = item.id as SectionId;
              const isActive = active === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => select(id)}
                  className={cn(
                    'flex min-h-11 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1 text-[10px] font-medium leading-tight transition-jf',
                    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
                    isActive ? 'bg-accent-soft text-fg' : 'text-fg-secondary hover:text-fg',
                  )}
                >
                  <Icon className={cn('size-4 shrink-0', isActive && 'text-accent-text')} />
                  <span className="w-full truncate text-center">{item.label}</span>
                </button>
              );
            })}
          </nav>
          <button
            ref={moreRef}
            type="button"
            aria-expanded={open}
            aria-controls={open ? islandId : undefined}
            aria-label={open ? 'Close menu' : 'More sections'}
            onClick={() => (open ? close(false) : setOpen(true))}
            className={cn(
              'pointer-events-auto flex size-[3.25rem] shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-strong bg-surface-elevated shadow-lg transition-jf',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
              open || overflowActive ? 'text-accent-text' : 'text-fg-secondary hover:text-fg',
            )}
          >
            {open ? <X className="size-5" /> : <Ellipsis className="size-5" />}
          </button>
        </div>
      </div>
    </div>
  );
}

export function isPlacement(id: SectionId): boolean {
  return PLACEMENT_IDS.includes(id);
}
