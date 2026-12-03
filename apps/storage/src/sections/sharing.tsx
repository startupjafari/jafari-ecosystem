import { Callout, CodeBlock, Section } from '@jafari/design-system';
import { GitBranch, Gauge, Globe, Link as LinkIcon } from '@jafari/icons';
import type { ReactNode } from 'react';
import type { IconComponent } from './console/ui';

const PRESIGN = `
# a download link for one object, valid for one hour
aws s3 presign s3://studenthub/posts/123/photo.jpg \\
  --expires-in 3600
`;

const POLICY = `
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadForPostMedia",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::studenthub/posts/*"
    }
  ]
}
`;

const PUT_POLICY = `
aws s3api put-bucket-policy --bucket studenthub \\
  --policy file://public-read.json
`;

const VERSIONING = `
aws s3api put-bucket-versioning --bucket studenthub \\
  --versioning-configuration Status=Enabled
`;

const QUOTA = `
jafari-storage quota set --bucket studenthub \\
  --max-bytes 10GiB
`;

export function Sharing() {
  return (
    <Section
      id="sharing"
      eyebrow="Sharing"
      title="Share the S3 way"
      description="Access to an object is granted with a presigned URL or a bucket policy. Versioning keeps what you overwrite, and quotas keep buckets in bounds."
      tone="subtle"
    >
      <Callout variant="note" title="There are no share links" className="mb-10 max-w-3xl">
        Neither the API nor the console has a share-link feature. Use the two mechanisms below,
        which every S3 client already understands. The commands assume <Mono>AWS_ENDPOINT_URL</Mono>{' '}
        points at port 9000.
      </Callout>

      <div className="grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-2">
        <Mechanism
          icon={LinkIcon}
          title="Presigned URLs"
          body={
            <>
              GET, PUT and POST, valid for at most 7 days. Anyone holding the URL can make that one
              signed request until it expires. Presigned PUT and POST come from the SDKs; with
              boto3, set <Mono>signature_version=&quot;s3v4&quot;</Mono>.
            </>
          }
        >
          <CodeBlock language="bash" code={PRESIGN} />
        </Mechanism>
        <Mechanism
          icon={Globe}
          title="Public read through a bucket policy"
          body={
            <>
              An object is public only where a bucket policy allows{' '}
              <Mono>Principal: &quot;*&quot;</Mono>. Scope the statement to a prefix; conditions on
              IP, Referer, User-Agent and TLS are available too.
            </>
          }
        >
          <CodeBlock language="json" filename="public-read.json" code={POLICY} />
          <CodeBlock language="bash" code={PUT_POLICY} />
        </Mechanism>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2">
        <Mechanism
          icon={GitBranch}
          title="Versioning"
          body="Enabled or suspended per bucket. An overwrite keeps the previous version, a delete leaves a delete marker, and every version stays readable by its versionId."
          className="bg-bg-subtle p-5 sm:p-6"
        >
          <CodeBlock language="bash" code={VERSIONING} />
        </Mechanism>
        <Mechanism
          icon={Gauge}
          title="Quotas"
          body="Per bucket and per tenant, by size or by object count. Uploads that would pass a quota are refused."
          className="bg-bg-subtle p-5 sm:p-6"
        >
          <CodeBlock language="bash" code={QUOTA} />
        </Mechanism>
      </div>
    </Section>
  );
}

function Mono({ children }: { children: ReactNode }) {
  return <code className="font-mono text-[0.92em] text-fg">{children}</code>;
}

function Mechanism({
  icon: Icon,
  title,
  body,
  className,
  children,
}: {
  icon: IconComponent;
  title: string;
  body: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={
        className ? `flex min-w-0 flex-col gap-4 ${className}` : 'flex min-w-0 flex-col gap-4'
      }
    >
      <div className="flex flex-col gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-md border border-border bg-bg text-accent-text"
        >
          <Icon className="size-4" />
        </span>
        <h3 className="text-h4 text-fg">{title}</h3>
        <p className="max-w-prose text-small text-fg-secondary">{body}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-3">{children}</div>
    </div>
  );
}
