import {
  Badge,
  CopyButton,
  DemoLabel,
  Dialog,
  DialogContent,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@jafari/design-system';
import { CircleCheck, CircleDashed, File, Lock } from '@jafari/icons';
import type { ReactNode } from 'react';
import { formatBytes, formatNumber } from '../../lib/format';
import type { SampleObject } from './data';
import { Code, Facts, Group } from './ui';

/**
 * Object details, as in the console's object sheet
 * (console/src/pages/bucket/ui/object-sheet.tsx): a modal titled with the
 * object's name, "Copy key", and tabs Overview · Metadata & tags · Storage ·
 * Renditions. Built on the design-system Dialog (focus trap, Escape, focus
 * return handled by the caller through onCloseAutoFocus).
 */
export function ObjectDialog({
  bucket,
  object,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: {
  bucket: string;
  object: SampleObject | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  if (!object) return null;
  const name = object.key.split('/').filter(Boolean).pop() ?? object.key;
  const metaCount = Object.keys(object.metadata).length + object.tags.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        title={
          <span className="flex min-w-0 items-center gap-2">
            <File aria-hidden="true" className="size-4 shrink-0 text-accent-text" />
            <span className="truncate">{name}</span>
          </span>
        }
        description={`Details of ${bucket}/${object.key}. Sample data in an interface preview of the operator console.`}
        hideDescription
        onCloseAutoFocus={onCloseAutoFocus}
        className="sm:h-[min(40rem,calc(100dvh-2rem))]"
      >
        <div className="-mx-6 -mt-5 mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-bg-subtle/60 px-6 py-3 text-xs text-fg-secondary">
          <span className="min-w-0 basis-full font-mono text-[12px] text-fg [overflow-wrap:anywhere]">
            {bucket}/{object.key}
          </span>
          <span className="tnum">{formatBytes(object.size)}</span>
          <Badge size="sm" mono>
            {object.storageClass}
          </Badge>
          <span className="tnum">{object.modified} UTC</span>
          <span className="ml-auto flex items-center gap-2">
            <DemoLabel>Sample data</DemoLabel>
            <CopyButton value={object.key} label="Copy key" copiedLabel="Key copied" showLabel />
          </span>
        </div>

        <Tabs defaultValue="overview" className="gap-4">
          <TabsList aria-label="Object details" className="gap-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="metadata">
              Metadata &amp; tags
              <Count value={metaCount} />
            </TabsTrigger>
            <TabsTrigger value="storage">
              Storage
              <Count value={object.segments.length} />
            </TabsTrigger>
            <TabsTrigger value="renditions">
              Renditions
              <Count value={object.renditions.length} />
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Facts
              items={[
                ['Version', <Code key="v">{object.versionId}</Code>],
                ['Size', `${formatBytes(object.size)} (${formatNumber(object.size)} bytes)`],
                ['ETag', <Code key="e">{object.etag}</Code>],
                ['Modified', `${object.modified} UTC`],
                [
                  'State',
                  <Badge key="s" size="sm" variant="success">
                    <CircleCheck aria-hidden="true" />
                    latest
                  </Badge>,
                ],
                ['Content type', <Code key="c">{object.contentType}</Code>],
                ['Storage class', <Code key="sc">{object.storageClass}</Code>],
                ...(object.intent
                  ? ([['Intent', <Code key="i">{object.intent}</Code>]] as const)
                  : []),
              ]}
            />
          </TabsContent>

          <TabsContent value="metadata" className="flex flex-col gap-6">
            <Group title="Metadata">
              {Object.keys(object.metadata).length === 0 ? (
                <p className="text-sm text-fg-secondary">No user metadata.</p>
              ) : (
                <Facts
                  items={Object.entries(object.metadata).map(
                    ([key, value]) =>
                      [`x-amz-meta-${key}`, <Code key={key}>{value}</Code>] as const,
                  )}
                />
              )}
            </Group>
            <Group title="Tags">
              {object.tags.length === 0 ? (
                <p className="text-sm text-fg-secondary">No tags.</p>
              ) : (
                <ul className="flex flex-wrap gap-1.5">
                  {object.tags.map((tag) => (
                    <li key={tag.key}>
                      <Badge variant="outline" mono>
                        {tag.key}={tag.value}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Group>
          </TabsContent>

          <TabsContent value="storage">
            <Group
              title={`Segments (${object.segments.length})`}
              hint="The stored pieces of this object’s data and every place a copy of each piece is kept."
            >
              <ul className="flex flex-col gap-2">
                {object.segments.map((segment) => (
                  <li
                    key={segment.blobId}
                    className="flex flex-col gap-2.5 rounded-md border border-border bg-bg-subtle/60 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <Code className="text-[11.5px] text-fg-secondary">{segment.blobId}</Code>
                      <span className="shrink-0 text-xs text-fg-secondary tnum">
                        {formatBytes(segment.size)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge size="sm" mono>
                        {segment.format}
                      </Badge>
                      {segment.encrypted ? (
                        <Badge size="sm" variant="info">
                          <Lock aria-hidden="true" />
                          encrypted
                        </Badge>
                      ) : (
                        <Badge size="sm" variant="outline">
                          plaintext
                        </Badge>
                      )}
                      {segment.health === 'healthy' ? (
                        <Badge size="sm" variant="success">
                          <CircleCheck aria-hidden="true" />
                          healthy
                        </Badge>
                      ) : (
                        <Badge size="sm" variant="neutral">
                          <CircleDashed aria-hidden="true" />
                          unverified
                        </Badge>
                      )}
                    </div>
                    <ul className="flex flex-col gap-1.5 text-xs">
                      {segment.locations.map((location) => (
                        <li
                          key={location.location}
                          className="flex flex-wrap items-center gap-x-2 gap-y-1"
                        >
                          <Badge size="sm" variant="success">
                            <CircleCheck aria-hidden="true" />
                            {location.state}
                          </Badge>
                          <Code>{location.location}</Code>
                          <span className="text-fg-tertiary tnum">
                            verified {location.verified} UTC
                          </span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </Group>
          </TabsContent>

          <TabsContent value="renditions">
            <Group
              title={`Renditions (${object.renditions.length})`}
              hint="Derived versions made by the object’s intent, such as thumbnails."
            >
              {object.renditions.length === 0 ? (
                <p className="text-sm text-fg-secondary">
                  No renditions.{' '}
                  {object.intent ? (
                    <>
                      The <Code>{object.intent}</Code> intent does not derive any for this object.
                    </>
                  ) : null}
                </p>
              ) : (
                <ul className="flex flex-col divide-y divide-border text-sm">
                  {object.renditions.map((rendition) => (
                    <RenditionRow key={rendition.name} {...rendition} />
                  ))}
                </ul>
              )}
            </Group>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function RenditionRow({
  name,
  contentType,
  width,
  height,
  size,
}: {
  name: string;
  contentType: string;
  width: number;
  height: number;
  size: number;
}) {
  // A small frame drawn to the rendition's aspect ratio (no image is loaded).
  const box = 28;
  const scale = box / Math.max(width, height);
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center">
        <span
          className="block rounded-[2px] border border-border-strong bg-accent-soft"
          style={{ width: Math.max(6, width * scale), height: Math.max(6, height * scale) }}
        />
      </span>
      <span className="min-w-0 flex-1 font-mono text-[12.5px] font-medium text-fg">{name}</span>
      <span className="text-right text-xs text-fg-secondary tnum">
        {contentType} · {width}×{height} · {formatBytes(size)}
      </span>
    </li>
  );
}

function Count({ value }: { value: number }): ReactNode {
  if (!value) return null;
  return (
    <span className="rounded-full bg-surface-hover px-1.5 text-[11px] font-semibold leading-[18px] text-fg-secondary tnum">
      {value}
    </span>
  );
}
