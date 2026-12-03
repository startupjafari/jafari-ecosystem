import {
  Badge,
  Callout,
  CodeBlock,
  Section,
  Stat,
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
  TextLink,
  type BadgeVariant,
} from '@jafari/design-system';
import { CircleCheck, CircleDashed, CircleX, Clock } from '@jafari/icons';
import type { ReactNode } from 'react';
import { repoFile, repoTree } from '../lib/links';
import type { IconComponent } from './console/ui';

type Status = 'supported' | 'partial' | 'planned' | 'rejected' | 'unsupported';

const STATUS: Record<Status, { label: string; variant: BadgeVariant; icon: IconComponent }> = {
  supported: { label: 'Supported', variant: 'success', icon: CircleCheck },
  partial: { label: 'Partial', variant: 'warning', icon: CircleDashed },
  planned: { label: 'Planned', variant: 'info', icon: Clock },
  rejected: { label: 'Rejected', variant: 'outline', icon: CircleX },
  unsupported: { label: 'Not supported', variant: 'outline', icon: CircleX },
};

const ROWS: readonly { area: string; status: Status; notes: string }[] = [
  {
    area: 'Buckets',
    status: 'supported',
    notes:
      'Create, delete, head, list, location, versioning, CORS, bucket policy, lifecycle (expiration, noncurrent versions, aborting multipart uploads, transitions).',
  },
  {
    area: 'Objects',
    status: 'supported',
    notes:
      'Put (conditional), POST form upload, get (ranges, conditional, response-* overrides), head, delete, DeleteObjects (up to 1,000 keys), zero-copy CopyObject, ListObjects V1 and V2, ListObjectVersions, tagging, RestoreObject, storage classes.',
  },
  { area: 'Multipart uploads', status: 'supported', notes: 'Including UploadPartCopy.' },
  { area: 'Addressing', status: 'supported', notes: 'Path-style and virtual-hosted-style.' },
  {
    area: 'Checksums',
    status: 'partial',
    notes: 'Composite checksums for multipart uploads. FULL_OBJECT CRC is planned.',
  },
  { area: 'Object Lock, retention, legal hold', status: 'planned', notes: 'Not available yet.' },
  { area: 'ACLs', status: 'unsupported', notes: 'Not planned. Use bucket policies.' },
  { area: 'Signature Version 2', status: 'rejected', notes: 'Rejected on purpose. Use SigV4.' },
  {
    area: 'SSE-S3, SSE-KMS, SSE-C headers',
    status: 'rejected',
    notes: 'Rejected so that no request claims encryption that does not exist.',
  },
  {
    area: 'SigV4a, SelectObjectContent, GetObject partNumber',
    status: 'unsupported',
    notes: 'Not implemented.',
  },
];

const AWS_CLI = `
export AWS_ACCESS_KEY_ID=… AWS_SECRET_ACCESS_KEY=… AWS_DEFAULT_REGION=us-east-1
export AWS_ENDPOINT_URL=http://127.0.0.1:9000

aws s3 mb s3://studenthub
aws s3 cp ./photo.jpg s3://studenthub/posts/123/photo.jpg
aws s3api list-object-versions --bucket studenthub --prefix posts/123/
`;

const JS_SDK = `
import { JafariClient } from '@startupjafari/storage';

const jafari = new JafariClient({ endpoint, accessKey, secretKey });
await jafari.uploadDelta('docs', 'report.pdf', bytes); // only changed chunks
const url = jafari.deliveryUrl('media', 'cover.jpg', { width: 640, dpr: 2 });
`;

const PY_SDK = `
from jafari_storage import Client

client = Client("https://storage.example.com", access_key, secret_key)
r = client.upload_delta("docs", "report.pdf", data, content_type="application/pdf")
`;

const JTP = `
GET /jtp/v1/delivery/media/cover.jpg?w=640&dpr=2 HTTP/1.1
Host: 127.0.0.1:9000
Accept: image/avif,image/webp,image/*
Save-Data: on
`;

export function Api() {
  return (
    <Section
      id="api"
      eyebrow="API"
      title="S3 first, with the gaps listed"
      description="Full Amazon S3 compatibility is not claimed. This is what works, what does not, and how it is verified."
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
        <div className="flex min-w-0 flex-col gap-3 lg:col-span-8">
          <Table label="S3 compatibility">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[34%] sm:w-[28%]">Area</TableHead>
                <TableHead className="w-32">Status</TableHead>
                <TableHead className="hidden sm:table-cell">Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ROWS.map((row) => {
                const status = STATUS[row.status];
                return (
                  <TableRow key={row.area}>
                    <TableCell className="align-top">
                      <span className="font-medium text-fg">{row.area}</span>
                      <span className="mt-1 block text-xs text-fg-secondary sm:hidden">
                        {row.notes}
                      </span>
                    </TableCell>
                    <TableCell className="align-top">
                      <Badge variant={status.variant} size="sm">
                        <status.icon aria-hidden="true" />
                        {status.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden align-top sm:table-cell">{row.notes}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <TextLink
            href={repoFile('docs/api/s3-compatibility.md')}
            external
            className="self-start text-small"
          >
            The full compatibility table, operation by operation
          </TextLink>
        </div>

        <aside
          aria-label="How compatibility is verified"
          className="flex flex-col gap-6 lg:col-span-4"
        >
          <div className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-5 shadow-edge light:shadow-sm">
            <Stat
              value="288"
              unit="passed"
              label="Ceph s3-tests"
              caveat="183 failed · run on 2026-11-28 · CI fails below 288 passes"
            />
            <div className="h-px bg-border" />
            <div className="flex flex-col gap-2">
              <p className="text-small font-medium text-fg">Client smoke tests pass</p>
              <ul className="flex flex-col gap-1.5 text-small text-fg-secondary">
                {['AWS CLI 2.27', 'rclone 1.70', 'MinIO client'].map((client) => (
                  <li key={client} className="flex items-center gap-2">
                    <CircleCheck aria-hidden="true" className="size-4 text-success-text" />
                    {client}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="text-small text-fg-secondary">
            Most clients only need the endpoint, a region and path-style addressing. Virtual-hosted
            style works once a base domain is configured.
          </p>
        </aside>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-3 lg:col-span-4">
          <h3 className="text-h3 text-fg">From your code</h3>
          <p className="text-small text-fg-secondary">
            Any S3 client works over SigV4. The JAFARI SDKs add what S3 cannot express: delta
            transfer, resumable uploads, manifests and adaptive delivery URLs over JTP, the JAFARI
            Transfer Protocol.
          </p>
          <Callout variant="note" className="mt-2">
            The SDKs (Rust, JavaScript, Python, Go, Kotlin, Swift) live in the{' '}
            <a href={repoTree('sdks')} target="_blank" rel="noopener noreferrer">
              repository<span className="sr-only"> (opens in a new tab)</span>
            </a>{' '}
            and are not yet published to package registries.
          </Callout>
        </div>
        <Tabs defaultValue="cli" className="min-w-0 lg:col-span-8">
          <TabsList aria-label="Code examples">
            <TabsTrigger value="cli">AWS CLI</TabsTrigger>
            <TabsTrigger value="js">JavaScript SDK</TabsTrigger>
            <TabsTrigger value="python">Python SDK</TabsTrigger>
            <TabsTrigger value="jtp">JTP delivery</TabsTrigger>
          </TabsList>
          <TabsContent value="cli">
            <CodeBlock language="bash" filename="terminal" code={AWS_CLI} />
          </TabsContent>
          <TabsContent value="js">
            <CodeBlock language="js" filename="upload.mjs" code={JS_SDK} />
          </TabsContent>
          <TabsContent value="python">
            <CodeBlock language="python" filename="upload.py" code={PY_SDK} />
          </TabsContent>
          <TabsContent value="jtp" className="flex flex-col gap-3">
            <CodeBlock language="http" filename="request" code={JTP} />
            <Explain>
              The node streams the best rendition the object’s intent defines for this client:
              width, device pixel ratio, accepted formats and Save-Data. Sign it like any S3
              request, or leave it unsigned where a bucket policy allows public reads.
            </Explain>
          </TabsContent>
        </Tabs>
      </div>
    </Section>
  );
}

function Explain({ children }: { children: ReactNode }) {
  return <p className="text-small text-fg-secondary">{children}</p>;
}
