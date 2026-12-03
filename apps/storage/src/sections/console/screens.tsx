import {
  Badge,
  Button,
  cn,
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
import {
  Activity,
  Boxes,
  ChevronRight,
  CircleCheck,
  Database,
  File,
  Folder,
  Gauge,
  HardDrive,
  Search,
  ShieldCheck,
} from '@jafari/icons';
import { useState, type MouseEvent, type ReactNode } from 'react';
import { formatBytes, formatNumber, formatPercent, plural } from '../../lib/format';
import {
  BUCKETS,
  NODE,
  bucketBytes,
  listPrefix,
  prefixCrumbs,
  type SampleBucket,
  type SampleObject,
} from './data';
import type { SectionId } from './nav';
import { Meter, MetricTile, Panel, ScreenHeader, type IconComponent } from './ui';

export type BucketTab = 'objects' | 'quota' | 'residency' | 'lifecycle';

const HIDE_MD = 'hidden md:table-cell';
const HIDE_XL = 'hidden xl:table-cell';

const rowButton =
  'flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-xs text-left text-fg transition-jf hover:text-accent-text ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

/** A click on the row itself (not on the button inside it, which acts on its own). */
const onRowItself = (event: MouseEvent) => !(event.target as HTMLElement).closest('button,a');

/* ------------------------------------------------------------- buckets -- */

export function BucketsScreen({ onOpen }: { onOpen: (bucket: string) => void }) {
  const [filter, setFilter] = useState('');
  const needle = filter.trim().toLowerCase();
  const rows = BUCKETS.filter((bucket) => bucket.name.includes(needle));

  return (
    <>
      <ScreenHeader
        title="Buckets"
        subtitle="Where objects live. Open a bucket to browse it and see its quota, residency and lifecycle."
        aside={
          <label className="relative block w-full sm:w-52">
            <span className="sr-only">Filter buckets by name</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-fg-tertiary"
            />
            <input
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Filter by name"
              autoComplete="off"
              spellCheck={false}
              className="h-8 w-full rounded-sm border border-control-border bg-surface pl-8 pr-2.5 text-[13px] text-fg placeholder:text-fg-tertiary focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent"
            />
          </label>
        }
      />
      <div className="flex flex-col gap-3 p-4 md:p-5">
        <Table label="Buckets" containerClassName="bg-surface">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className={HIDE_XL}>Tenant</TableHead>
              <TableHead className={HIDE_MD}>Versioning</TableHead>
              <TableHead numeric>Objects</TableHead>
              <TableHead numeric>Size</TableHead>
              <TableHead className={HIDE_MD}>Quota</TableHead>
              <TableHead className={HIDE_XL}>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((bucket) => {
              const bytes = bucketBytes(bucket);
              return (
                <TableRow
                  key={bucket.name}
                  className="cursor-pointer"
                  onClick={(event) => onRowItself(event) && onOpen(bucket.name)}
                >
                  <TableCell className="py-2.5">
                    <button
                      type="button"
                      data-console-row=""
                      className={cn(rowButton, 'font-medium')}
                      onClick={() => onOpen(bucket.name)}
                    >
                      <Boxes aria-hidden="true" className="size-4 shrink-0 text-accent-text" />
                      <span className="truncate">{bucket.name}</span>
                    </button>
                  </TableCell>
                  <TableCell className={cn(HIDE_XL, 'py-2.5 font-mono text-xs')}>
                    {bucket.tenant}
                  </TableCell>
                  <TableCell className={cn(HIDE_MD, 'py-2.5')}>{bucket.versioning}</TableCell>
                  <TableCell numeric className="py-2.5">
                    {formatNumber(bucket.objects.length)}
                  </TableCell>
                  <TableCell numeric className="py-2.5">
                    {formatBytes(bytes)}
                  </TableCell>
                  <TableCell className={cn(HIDE_MD, 'py-2.5 tnum')}>
                    {bucket.quotaBytes
                      ? `${formatPercent(bytes / bucket.quotaBytes)} of ${formatBytes(bucket.quotaBytes)}`
                      : 'No quota'}
                  </TableCell>
                  <TableCell className={cn(HIDE_XL, 'py-2.5 tnum')}>{bucket.created}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {rows.length === 0 ? (
          <p className="text-sm text-fg-secondary">
            No bucket matches “{filter.trim()}”. Check the spelling, or clear the filter.
          </p>
        ) : null}
        <p className="text-xs text-fg-tertiary">
          Buckets are created with any S3 client, for example{' '}
          <code className="font-mono text-fg-secondary">aws s3 mb s3://studenthub</code>. The
          console does not create them.
        </p>
      </div>
    </>
  );
}

/* -------------------------------------------------------------- bucket -- */

export function BucketScreen({
  bucket,
  prefix,
  tab,
  onTab,
  onPrefix,
  onBack,
  onOpenObject,
}: {
  bucket: SampleBucket;
  prefix: string;
  tab: BucketTab;
  onTab: (tab: BucketTab) => void;
  onPrefix: (prefix: string) => void;
  onBack: () => void;
  onOpenObject: (object: SampleObject, opener: HTMLElement) => void;
}) {
  return (
    <Tabs
      value={tab}
      onValueChange={(value) => onTab(value as BucketTab)}
      variant="segmented"
      className="gap-0"
    >
      <ScreenHeader
        title={bucket.name}
        onBack={onBack}
        backLabel="All buckets"
        subtitle={
          <>
            <span className="sm:hidden">
              Versioning {bucket.versioning} · {bucket.region}
            </span>
            <span className="hidden sm:inline">
              Tenant <span className="font-mono">{bucket.tenant}</span> · versioning{' '}
              {bucket.versioning} · region {bucket.region} · created {bucket.created}
            </span>
          </>
        }
        aside={
          <TabsList aria-label="Bucket sections" className="max-w-full overflow-x-auto">
            <TabsTrigger value="objects">Objects</TabsTrigger>
            <TabsTrigger value="quota">Quota</TabsTrigger>
            <TabsTrigger value="residency">Residency</TabsTrigger>
            <TabsTrigger value="lifecycle">Lifecycle</TabsTrigger>
          </TabsList>
        }
      />
      <div className="p-4 md:p-5">
        <TabsContent value="objects" className="flex flex-col gap-4">
          <UsageTiles bucket={bucket} />
          <ObjectBrowser
            bucket={bucket}
            prefix={prefix}
            onPrefix={onPrefix}
            onOpenObject={onOpenObject}
          />
        </TabsContent>
        <TabsContent value="quota">
          <QuotaPanel bucket={bucket} />
        </TabsContent>
        <TabsContent value="residency">
          <Panel
            title="Residency"
            subtitle="The jurisdictions (countries or regions) where copies of this bucket’s data may be kept."
          >
            {bucket.residency ? (
              <div className="flex flex-wrap items-center gap-2 text-sm text-fg-secondary">
                Copies may live only in
                {bucket.residency.map((label) => (
                  <Badge key={label} variant="outline" mono>
                    {label}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-fg-secondary">
                No residency rule: copies may live anywhere.
              </p>
            )}
          </Panel>
        </TabsContent>
        <TabsContent value="lifecycle">
          <Panel
            title="Lifecycle"
            subtitle="Rules that expire old objects and versions. Rules are set with an S3 client (PutBucketLifecycleConfiguration)."
          >
            {bucket.lifecycle.length === 0 ? (
              <p className="text-sm text-fg-secondary">This bucket has no lifecycle rules.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {bucket.lifecycle.map((rule) => (
                  <li key={rule.id} className="flex flex-col gap-1 py-2.5 first:pt-0 last:pb-0">
                    <span className="font-mono text-xs text-fg-tertiary">{rule.id}</span>
                    <span className="text-sm text-fg">{rule.rule}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </TabsContent>
      </div>
    </Tabs>
  );
}

function UsageTiles({ bucket }: { bucket: SampleBucket }) {
  const bytes = bucketBytes(bucket);
  const share = bucket.quotaBytes ? bytes / bucket.quotaBytes : null;
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <MetricTile
        icon={Boxes}
        label="Objects"
        value={formatNumber(bucket.objects.length)}
        hint={
          bucket.deleteMarkers
            ? plural(bucket.deleteMarkers, 'delete marker', 'delete markers')
            : undefined
        }
      />
      <MetricTile icon={HardDrive} label="Size stored by clients" value={formatBytes(bytes)} />
      <MetricTile
        icon={Gauge}
        label="Quota used"
        value={share === null ? 'No quota' : formatPercent(share)}
        progress={share ?? undefined}
        hint={bucket.quotaBytes ? `of ${formatBytes(bucket.quotaBytes)}` : undefined}
      />
    </div>
  );
}

function QuotaPanel({ bucket }: { bucket: SampleBucket }) {
  const bytes = bucketBytes(bucket);
  return (
    <Panel
      title="Quota"
      subtitle="A cap on this bucket’s size or object count. Uploads that would pass it are refused."
    >
      {bucket.quotaBytes ? (
        <div className="flex flex-col gap-4 text-sm">
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-fg-secondary">Usage</span>
              <span className="text-fg tnum">
                {formatBytes(bytes)} of {formatBytes(bucket.quotaBytes)} ·{' '}
                {formatPercent(bytes / bucket.quotaBytes)}
              </span>
            </div>
            <Meter value={bytes / bucket.quotaBytes} />
          </div>
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-md border border-border p-3">
              <dt className="text-xs text-fg-secondary">Max size</dt>
              <dd className="mt-1 font-medium text-fg tnum">{formatBytes(bucket.quotaBytes)}</dd>
            </div>
            <div className="rounded-md border border-border p-3">
              <dt className="text-xs text-fg-secondary">Max objects</dt>
              <dd className="mt-1 font-medium text-fg">Not limited</dd>
            </div>
          </dl>
        </div>
      ) : (
        <p className="text-sm text-fg-secondary">
          No quota: the size and object count of this bucket are not limited.
        </p>
      )}
    </Panel>
  );
}

function ObjectBrowser({
  bucket,
  prefix,
  onPrefix,
  onOpenObject,
}: {
  bucket: SampleBucket;
  prefix: string;
  onPrefix: (prefix: string) => void;
  onOpenObject: (object: SampleObject, opener: HTMLElement) => void;
}) {
  const listing = listPrefix(bucket, prefix);
  const crumbs = prefixCrumbs(prefix);
  const count = listing.folders.length + listing.objects.length;

  return (
    <Panel
      title="Objects"
      subtitle="Folders are key prefixes ending in “/”. Open an object to see its details."
      bodyClassName="p-0"
    >
      <nav aria-label="Folder" className="border-b border-border px-4 py-2">
        <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 font-mono text-[12.5px]">
          <li className="flex items-center">
            {prefix === '' ? (
              <span aria-current="location" className="px-1 py-1 text-fg">
                {bucket.name}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onPrefix('')}
                className="cursor-pointer rounded-xs px-1 py-1 text-fg-secondary transition-jf hover:text-fg focus-visible:outline-2 focus-visible:outline-accent"
              >
                {bucket.name}
              </button>
            )}
          </li>
          {crumbs.map(([name, path]) => (
            <li key={path} className="flex items-center gap-1">
              <span aria-hidden="true" className="text-fg-tertiary">
                /
              </span>
              {path === prefix ? (
                <span aria-current="location" className="px-1 py-1 text-fg">
                  {name}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onPrefix(path)}
                  className="cursor-pointer rounded-xs px-1 py-1 text-fg-secondary transition-jf hover:text-fg focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {name}
                </button>
              )}
            </li>
          ))}
          <li aria-hidden="true" className="text-fg-tertiary">
            /
          </li>
        </ol>
      </nav>
      <Table bordered={false} className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead numeric className="w-24 sm:w-28">
              Size
            </TableHead>
            <TableHead className={cn(HIDE_MD, 'w-36')}>Modified</TableHead>
            <TableHead className={cn(HIDE_MD, 'w-28')}>Class</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {listing.folders.map((folder) => (
            <TableRow
              key={folder}
              className="cursor-pointer"
              onClick={(event) => onRowItself(event) && onPrefix(folder)}
            >
              <TableCell className="py-2.5">
                <button
                  type="button"
                  data-console-row=""
                  className={cn(rowButton, 'font-medium')}
                  onClick={() => onPrefix(folder)}
                >
                  <Folder aria-hidden="true" className="size-4 shrink-0 text-accent-text" />
                  <span className="truncate font-mono text-[12.5px]">
                    {folder.slice(prefix.length)}
                  </span>
                </button>
              </TableCell>
              <TableCell className="py-2.5" />
              <TableCell className={cn(HIDE_MD, 'py-2.5')} />
              <TableCell className={cn(HIDE_MD, 'py-2.5')} />
            </TableRow>
          ))}
          {listing.objects.map((object) => (
            <TableRow
              key={object.key}
              className="cursor-pointer"
              onClick={(event) => {
                if (!onRowItself(event)) return;
                const opener = (event.currentTarget as HTMLElement).querySelector('button');
                if (opener) onOpenObject(object, opener);
              }}
            >
              <TableCell className="py-2.5">
                <button
                  type="button"
                  data-console-row=""
                  aria-haspopup="dialog"
                  className={rowButton}
                  onClick={(event) => onOpenObject(object, event.currentTarget)}
                >
                  <File aria-hidden="true" className="size-4 shrink-0 text-fg-tertiary" />
                  <span className="truncate font-mono text-[12.5px]">
                    {object.key.slice(prefix.length)}
                  </span>
                </button>
              </TableCell>
              <TableCell numeric className="py-2.5">
                {formatBytes(object.size)}
              </TableCell>
              <TableCell className={cn(HIDE_MD, 'py-2.5 text-xs tnum')}>
                {object.modified}
              </TableCell>
              <TableCell className={cn(HIDE_MD, 'py-2.5 font-mono text-xs')}>
                {object.storageClass}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="border-t border-border px-4 py-2 text-xs text-fg-tertiary tnum">
        {plural(count, 'item', 'items')} · page 1
      </p>
    </Panel>
  );
}

/* ------------------------------------------------------------ overview -- */

export function OverviewScreen({ onOpenBuckets }: { onOpenBuckets: () => void }) {
  const objects = BUCKETS.reduce((sum, bucket) => sum + bucket.objects.length, 0);
  const bytes = BUCKETS.reduce((sum, bucket) => sum + bucketBytes(bucket), 0);
  const onDisk = Math.round(bytes * NODE.onDiskRatio);
  const withQuota = BUCKETS.filter((bucket) => bucket.quotaBytes).length;
  const blobs = BUCKETS.reduce(
    (sum, bucket) =>
      sum + bucket.objects.reduce((inner, object) => inner + object.segments.length, 0),
    0,
  );

  return (
    <>
      <ScreenHeader title="Overview" subtitle="How this node is doing right now." />
      <div className="flex flex-col gap-4 p-4 md:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricTile icon={Boxes} label="Objects" value={formatNumber(objects)} />
          <MetricTile
            icon={HardDrive}
            label="Storage used by objects"
            value={formatBytes(bytes)}
            hint={`${formatBytes(onDisk)} on disk after compression (${formatPercent(1 - NODE.onDiskRatio)} saved)`}
          />
          <MetricTile
            icon={Database}
            label="Buckets"
            value={formatNumber(BUCKETS.length)}
            hint={plural(withQuota, 'bucket with a quota', 'buckets with a quota')}
          />
          <MetricTile
            icon={ShieldCheck}
            label="Data health"
            value={
              <span className="inline-flex items-center gap-1.5">
                <CircleCheck aria-hidden="true" className="size-4 text-success-text" />
                Healthy
              </span>
            }
            hint={`${plural(blobs, 'blob', 'blobs')} verified · oldest check ${NODE.oldestCheck}`}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <Panel
            title="Load"
            subtitle="The governor watches CPU, memory, disk and latency, and slows background work when the node is busy."
          >
            <p className="flex flex-wrap items-center gap-2 text-sm text-fg">
              <Activity aria-hidden="true" className="size-4 text-accent-text" />
              Governor mode:
              <Badge variant="accent">{NODE.mode}</Badge>
            </p>
            <p className="mt-1.5 text-xs text-fg-secondary">{NODE.modeExplain}</p>
            <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {NODE.load.map((item) => (
                <MeterRow key={item.label} label={item.label} value={item.value} text={item.text} />
              ))}
            </dl>
          </Panel>
          <div className="flex flex-col gap-4">
            <Panel title="Needs attention">
              <p className="flex items-center gap-2 text-sm text-fg">
                <CircleCheck aria-hidden="true" className="size-4 text-success-text" />
                All clear
              </p>
            </Panel>
            <Panel
              title="Smart Cache"
              subtitle="How often reads were answered from the cache instead of slower storage."
            >
              <dl className="flex flex-col gap-3">
                {NODE.cache.map((item) => (
                  <MeterRow
                    key={item.label}
                    label={`${item.label} hit rate`}
                    value={item.value}
                    text={formatPercent(item.value)}
                  />
                ))}
              </dl>
            </Panel>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={onOpenBuckets} className="self-start">
          Browse buckets
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </>
  );
}

/** One labelled figure with a bar under it, inside a <dl>. */
function MeterRow({ label, value, text }: { label: string; value: number; text: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-1.5 text-xs">
      <dt className="text-fg-secondary">{label}</dt>
      <dd className="text-fg tnum">{text}</dd>
      <dd className="col-span-2">
        <Meter value={value} />
      </dd>
    </div>
  );
}

/* ---------------------------------------------------------------- notes -- */

interface NoteContent {
  title: string;
  subtitle: string;
  body: ReactNode;
}

const code = (text: string) => <code className="font-mono text-[0.92em] text-fg">{text}</code>;

/** Screens that the preview does not recreate: what they are for, from the product brief. */
const NOTES: Record<Exclude<SectionId, 'overview' | 'buckets'>, NoteContent> = {
  search: {
    title: 'Search',
    subtitle: 'Find objects by what is inside them (text documents) and by their metadata.',
    body: 'Full-text search over keys, metadata, tags and text content (SQLite FTS5 or PostgreSQL), plus semantic and hybrid search with local embeddings.',
  },
  intents: {
    title: 'Intents & jobs',
    subtitle: 'What kind of data an object is, and the background work that follows from it.',
    body: 'Fourteen built-in intents and your own versioned policies. Their jobs render thumbnails, WebP and AVIF, video posters and H.264/VP9 renditions in a sandbox.',
  },
  users: {
    title: 'Users',
    subtitle: 'People who sign in to the console with a username and password.',
    body: 'Console accounts for the admin plane. OIDC sign-in is supported too. There is no built-in MFA for admin accounts: use your OIDC provider’s MFA.',
  },
  'access-keys': {
    title: 'Access keys',
    subtitle:
      'S3 credentials for applications and people. Each key has a role and can be limited to some buckets.',
    body: 'Roles owner, read-write and read-only, or a custom role, with optional per-key bucket scopes. Secrets are sealed with AES-256-GCM.',
  },
  roles: {
    title: 'Roles & bindings',
    subtitle:
      'Who may do what: roles are sets of permissions, bindings give a role to an access key, a console user, an OIDC user or an OIDC group.',
    body: 'Custom roles can be scoped to a bucket and a key prefix.',
  },
  audit: {
    title: 'Audit log',
    subtitle: 'Who changed what on this node, and every refused sign-in or request. Newest first.',
    body: <>The same log is available from the command line: {code('jafari-storage audit')}.</>,
  },
  encryption: {
    title: 'Encryption',
    subtitle: 'Which key protects how much data, and rotation of the key-encryption key.',
    body: 'Encryption at rest is off by default. When it is on, new blob content is encrypted with AES-256-GCM per block; metadata is not encrypted. Keys come from a local keyring, HashiCorp Vault Transit, AWS KMS or Google Cloud KMS.',
  },
  cluster: {
    title: 'Cluster',
    subtitle: 'The nodes that keep copies of the data, whether they are up, and where copies live.',
    body: 'Rendezvous placement across zones, replication with a write quorum, rebalance and drain, self-healing, and Reed–Solomon erasure coding per storage class.',
  },
  backends: {
    title: 'Backends',
    subtitle:
      'External S3-compatible buckets (AWS S3, R2, MinIO, another JAFARI node) that can hold copies of your data.',
    body: 'Used by Portable Objects and lifecycle tiering.',
  },
  migrations: {
    title: 'Migrations',
    subtitle: 'Copy, move or bring back a bucket’s data between this cluster and a backend.',
    body: 'Resumable, with pause and rollback, under per-bucket residency rules.',
  },
  cache: {
    title: 'Smart Cache',
    subtitle:
      'Keeps copies of often-read data close by, so reads do not have to go to slower storage.',
    body: 'An L1 cache in memory and an L2 cache on disk, with hit rates on the Overview screen.',
  },
};

export type NoteId = keyof typeof NOTES;

export function NoteScreen({
  id,
  icon: Icon,
  onOpenBuckets,
}: {
  id: NoteId;
  icon: IconComponent;
  onOpenBuckets: () => void;
}) {
  const note = NOTES[id];
  return (
    <>
      <ScreenHeader title={note.title} subtitle={note.subtitle} />
      <div className="p-4 md:p-5">
        <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-border-strong p-5 sm:p-6">
          <span className="flex size-9 items-center justify-center rounded-md border border-border bg-surface text-accent-text">
            <Icon className="size-4" />
          </span>
          <h4 className="text-sm font-semibold text-fg">Not recreated in this preview</h4>
          <p className="max-w-prose text-sm text-fg-secondary">{note.body}</p>
          <Button variant="secondary" size="sm" onClick={onOpenBuckets} className="mt-1">
            Browse buckets
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </>
  );
}
