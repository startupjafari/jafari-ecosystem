import { WindowFrame } from '@jafari/design-system';
import { useEffect, useRef, useState } from 'react';
import { DEFAULT_BUCKET, findBucket, listPrefix, type SampleObject } from './data';
import { BottomNav, NAV, Sidebar, type SectionId } from './nav';
import { ObjectDialog } from './object-dialog';
import {
  BucketScreen,
  BucketsScreen,
  NoteScreen,
  OverviewScreen,
  type BucketTab,
  type NoteId,
} from './screens';
import type { IconComponent } from './ui';

type View =
  | { screen: 'overview' }
  | { screen: 'buckets' }
  | { screen: 'bucket'; bucket: string; prefix: string; tab: BucketTab }
  | { screen: 'note'; id: NoteId };

type FocusTarget = 'title' | 'row' | null;

const INITIAL: View = { screen: 'bucket', bucket: DEFAULT_BUCKET, prefix: '', tab: 'objects' };

const ORIGIN = '127.0.0.1:9001';

function activeSection(view: View): SectionId {
  switch (view.screen) {
    case 'overview':
      return 'overview';
    case 'buckets':
    case 'bucket':
      return 'buckets';
    case 'note':
      return view.id;
  }
}

/** The address the real console would show (TanStack Router search params). */
function consolePath(view: View): string {
  switch (view.screen) {
    case 'overview':
      return '/console/';
    case 'buckets':
      return '/console/buckets';
    case 'bucket': {
      const base = `/console/buckets/${view.bucket}`;
      if (view.tab !== 'objects') return `${base}?tab=${view.tab}`;
      return view.prefix ? `${base}?prefix=${view.prefix}` : base;
    }
    case 'note':
      return `/console/${view.id}`;
  }
}

function sectionIcon(id: SectionId): IconComponent {
  for (const item of NAV) {
    if (item.id === id) return item.icon;
    if (item.children?.some((child) => child.id === id)) return item.icon;
  }
  return NAV[0]!.icon;
}

/** What screen readers hear after an in-preview navigation. */
function announce(view: View): string {
  switch (view.screen) {
    case 'overview':
      return 'Overview';
    case 'buckets':
      return 'Buckets';
    case 'note':
      return NAV.flatMap((item) => [item, ...(item.children ?? [])]).find((i) => i.id === view.id)
        ?.label as string;
    case 'bucket': {
      if (view.tab !== 'objects') return `Bucket ${view.bucket}, ${view.tab}`;
      const listing = listPrefix(findBucket(view.bucket), view.prefix);
      const items = listing.folders.length + listing.objects.length;
      return `Bucket ${view.bucket}, folder ${view.prefix || '/'}, ${items} items`;
    }
  }
}

/**
 * An interactive recreation of the JAFARI Storage operator console with
 * sample data. Client state only: nothing is fetched, uploaded or deleted.
 */
export function ConsolePreview() {
  const [view, setView] = useState<View>(INITIAL);
  const [selected, setSelected] = useState<SampleObject | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<FocusTarget>(null);
  const opener = useRef<HTMLElement | null>(null);

  const go = (next: View, focus: FocusTarget) => {
    pendingFocus.current = focus;
    setView(next);
  };

  // After an in-preview navigation, move focus to the new screen (its title,
  // or the first row of a folder) so keyboard users are not left on <body>.
  useEffect(() => {
    const target = pendingFocus.current;
    pendingFocus.current = null;
    const main = mainRef.current;
    if (!target || !main) return;
    main.scrollTop = 0;
    const element = main.querySelector<HTMLElement>(
      target === 'row' ? '[data-console-row]' : '[data-console-title]',
    );
    if (!element) return;
    element.focus({ preventScroll: true });
    element.scrollIntoView({ block: 'nearest' });
  }, [view]);

  const selectSection = (id: SectionId) => {
    if (id === 'buckets') go({ screen: 'buckets' }, 'title');
    else if (id === 'overview') go({ screen: 'overview' }, 'title');
    else go({ screen: 'note', id }, 'title');
  };
  const openBuckets = () => go({ screen: 'buckets' }, 'title');

  let screen;
  switch (view.screen) {
    case 'overview':
      screen = <OverviewScreen onOpenBuckets={openBuckets} />;
      break;
    case 'buckets':
      screen = (
        <BucketsScreen
          onOpen={(bucket) => go({ screen: 'bucket', bucket, prefix: '', tab: 'objects' }, 'title')}
        />
      );
      break;
    case 'note':
      screen = <NoteScreen id={view.id} icon={sectionIcon(view.id)} onOpenBuckets={openBuckets} />;
      break;
    case 'bucket': {
      const bucket = findBucket(view.bucket);
      screen = (
        <BucketScreen
          bucket={bucket}
          prefix={view.prefix}
          tab={view.tab}
          onTab={(tab) => go({ ...view, tab }, null)}
          onPrefix={(prefix) => go({ ...view, prefix }, 'row')}
          onBack={openBuckets}
          onOpenObject={(object, element) => {
            opener.current = element;
            setSelected(object);
            setDialogOpen(true);
          }}
        />
      );
      break;
    }
  }

  const active = activeSection(view);

  return (
    <>
      <WindowFrame
        title={
          <>
            <span className="sr-only">Operator console preview, address </span>
            <span className="text-fg-tertiary">{ORIGIN}</span>
            {consolePath(view)}
          </>
        }
        label="Interface preview · operator console · sample data"
        bodyClassName="flex"
        caption={
          <>
            Recreated from the console’s source in the repository, with sample data. It runs only in
            your browser: nothing is fetched, uploaded, downloaded or deleted. The real object
            browser is read-only as well; objects are written and removed with S3 clients.
          </>
        }
      >
        <Sidebar active={active} onSelect={selectSection} />
        <div className="relative flex min-w-0 flex-1 flex-col">
          <div
            ref={mainRef}
            className="min-h-[36rem] flex-1 pb-24 lg:h-[40rem] lg:min-h-0 lg:overflow-y-auto lg:pb-0"
          >
            {screen}
          </div>
          <BottomNav active={active} onSelect={selectSection} />
        </div>
        <p role="status" className="sr-only">
          {announce(view)}
        </p>
      </WindowFrame>
      {view.screen === 'bucket' ? (
        <ObjectDialog
          bucket={view.bucket}
          object={selected}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus();
          }}
        />
      ) : null}
    </>
  );
}
