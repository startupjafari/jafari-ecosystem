import { ACCENT_IDS, type AccentId } from '@jafari/design-tokens';
import {
  Badge,
  SegmentedControl,
  Select,
  Toaster,
  TooltipProvider,
  cn,
} from '@jafari/design-system';
import { JafariMark, Monitor, Moon, Sun } from '@jafari/icons';
import { getThemePreference, setThemePreference, type ThemePreference } from '@jafari/shared-utils';
import { useEffect, useState } from 'react';
import { NAV } from './docs/nav';
import { PageContext } from './docs/doc';
import { PAGES, href, useRoute, type PageId } from './docs/route';
import { ComponentsPage } from './pages/ComponentsPage';
import { FoundationsPage } from './pages/FoundationsPage';
import { OverviewPage } from './pages/OverviewPage';

const ACCENT_KEY = 'jafari-ds-accent';

const ACCENT_LABEL: Record<AccentId, string> = {
  brand: 'JAFARI',
  charts: 'Charts',
  storage: 'Storage',
  nano: 'Nano',
  terminal: 'Terminal',
};

function readAccent(): AccentId {
  try {
    const stored = window.localStorage.getItem(ACCENT_KEY);
    if (stored && (ACCENT_IDS as readonly string[]).includes(stored)) return stored as AccentId;
  } catch {
    // storage unavailable
  }
  return 'brand';
}

function ThemeSwitcher() {
  const [preference, setPreference] = useState<ThemePreference>(() => getThemePreference());
  return (
    <SegmentedControl
      aria-label="Theme"
      size="sm"
      value={preference}
      onValueChange={(next) => {
        setPreference(next);
        setThemePreference(next);
      }}
      options={[
        { value: 'system', label: <Monitor />, 'aria-label': 'System theme' },
        { value: 'light', label: <Sun />, 'aria-label': 'Light theme' },
        { value: 'dark', label: <Moon />, 'aria-label': 'Dark theme' },
      ]}
    />
  );
}

function AccentSwitcher() {
  const [accent, setAccent] = useState<AccentId>(readAccent);
  useEffect(() => {
    document.documentElement.dataset.accent = accent;
    try {
      window.localStorage.setItem(ACCENT_KEY, accent);
    } catch {
      // ignore
    }
  }, [accent]);
  return (
    <div className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="hidden size-2.5 shrink-0 rounded-full bg-accent sm:block"
      />
      <Select
        aria-label="Accent"
        size="sm"
        value={accent}
        onChange={(event) => setAccent(event.target.value as AccentId)}
        containerClassName="w-[8.5rem]"
      >
        {ACCENT_IDS.map((id) => (
          <option key={id} value={id}>
            {ACCENT_LABEL[id]}
          </option>
        ))}
      </Select>
    </div>
  );
}

function SideNav({ page, anchor }: { page: PageId; anchor?: string }) {
  return (
    <nav aria-label="Sections" className="flex flex-col gap-6">
      {NAV[page].map((group) => (
        <div key={group.label} className="flex flex-col gap-1">
          <p className="eyebrow px-2 pb-1 text-fg-tertiary">{group.label}</p>
          {group.items.map((item) => {
            const current = item.id === anchor;
            return (
              <a
                key={item.id}
                href={href(page, item.id)}
                aria-current={current ? 'location' : undefined}
                className={cn(
                  'rounded-sm px-2 py-1.5 text-sm transition-jf',
                  current
                    ? 'bg-accent-soft font-medium text-accent-soft-text'
                    : 'text-fg-secondary hover:bg-surface-hover hover:text-fg',
                )}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function App() {
  const { page, anchor } = useRoute();

  useEffect(() => {
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0 });
  }, [page, anchor]);

  useEffect(() => {
    const label = PAGES.find((p) => p.id === page)?.label ?? 'Overview';
    document.title = `${label} · JAFARI Design System`;
  }, [page]);

  return (
    <TooltipProvider>
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-(--jf-z-tooltip) focus:rounded-sm focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:text-accent-fg"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-(--jf-z-header) border-b border-border bg-bg">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-3 px-4 lg:px-6">
          <a href={href('overview')} className="flex shrink-0 items-center gap-2 rounded-sm">
            <JafariMark size={20} className="text-accent" />
            <span className="sr-only text-sm font-semibold tracking-tight sm:not-sr-only">
              JAFARI
            </span>{' '}
            <span className="sr-only text-sm text-fg-secondary sm:not-sr-only">Design System</span>
          </a>
          <Badge size="sm" mono variant="outline" className="hidden sm:inline-flex">
            v0.1.0
          </Badge>
          <nav aria-label="Pages" className="ml-4 hidden items-center gap-1 md:flex">
            {PAGES.map((p) => (
              <a
                key={p.id}
                href={href(p.id)}
                aria-current={p.id === page ? 'page' : undefined}
                className={cn(
                  'rounded-sm px-2.5 py-1.5 text-sm transition-jf',
                  p.id === page
                    ? 'bg-surface-hover font-medium text-fg'
                    : 'text-fg-secondary hover:text-fg',
                )}
              >
                {p.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <AccentSwitcher />
            <ThemeSwitcher />
          </div>
        </div>
        <nav
          aria-label="Pages"
          className="flex items-center gap-1 overflow-x-auto border-t border-border px-3 py-1.5 md:hidden"
        >
          {PAGES.map((p) => (
            <a
              key={p.id}
              href={href(p.id)}
              aria-current={p.id === page ? 'page' : undefined}
              className={cn(
                'shrink-0 rounded-sm px-2.5 py-1 text-sm',
                p.id === page ? 'bg-surface-hover font-medium text-fg' : 'text-fg-secondary',
              )}
            >
              {p.label}
            </a>
          ))}
        </nav>
      </header>

      <div className="mx-auto flex max-w-[1440px]">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 overflow-y-auto border-r border-border px-3 py-8 lg:block">
          <SideNav page={page} anchor={anchor} />
        </aside>
        <main
          id="main"
          tabIndex={-1}
          className="min-w-0 flex-1 px-5 pb-24 pt-8 outline-none sm:px-8 lg:px-12 lg:pt-12"
        >
          <div className="mx-auto max-w-[960px]">
            <PageContext value={page}>
              {page === 'foundations' ? (
                <FoundationsPage />
              ) : page === 'components' ? (
                <ComponentsPage />
              ) : (
                <OverviewPage />
              )}
            </PageContext>
          </div>
        </main>
      </div>
      <Toaster />
    </TooltipProvider>
  );
}
