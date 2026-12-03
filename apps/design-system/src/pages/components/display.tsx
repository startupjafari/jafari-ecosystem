import {
  Badge,
  Button,
  Callout,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CodeBlock,
  DemoLabel,
  Divider,
  EmptyState,
  FeatureCard,
  Grid,
  Skeleton,
  Spinner,
  Stat,
  StatusBadge,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TextLink,
  VisuallyHidden,
} from '@jafari/design-system';
import { Cpu, Inbox, Plus, ShieldCheck, SquareTerminal } from '@jafari/icons';
import { productList } from '@jafari/shared-utils';
import { A11y, DocSection, Example, PropsTable } from '../../docs/doc';

export function BadgeDocs() {
  return (
    <DocSection
      id="badge"
      title="Badge & StatusBadge"
      description="Badges label status, category or version. StatusBadge states a product's release stage honestly, from the registry."
    >
      <Example
        code={`<Badge>Neutral</Badge>
<Badge variant="accent">Accent</Badge>
<Badge variant="success" dot>Healthy</Badge>
<Badge variant="outline" mono>v0.1.0</Badge>

<StatusBadge stage={PRODUCTS.nano.status.stage} label={PRODUCTS.nano.status.label} />`}
      >
        <Badge>Neutral</Badge>
        <Badge variant="accent">Accent</Badge>
        <Badge variant="success" dot>
          Healthy
        </Badge>
        <Badge variant="warning">Degraded</Badge>
        <Badge variant="danger">Failed</Badge>
        <Badge variant="info">Info</Badge>
        <Badge variant="outline" mono>
          v0.1.0
        </Badge>
        <Badge variant="accent" size="sm">
          Small
        </Badge>
      </Example>
      <Example title="Release stages (from PRODUCTS)">
        {productList().map((p) => (
          <div key={p.id} className="flex items-center gap-2">
            <span className="text-sm text-fg">{p.shortName}</span>
            <StatusBadge stage={p.status.stage} label={p.status.label} />
          </div>
        ))}
      </Example>
      <PropsTable
        label="Badge"
        rows={[
          {
            name: 'variant',
            type: "'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'outline'",
            default: "'neutral'",
            description: 'Colour role.',
          },
          { name: 'size', type: "'sm' | 'md'", default: "'md'", description: '20 / 24px.' },
          { name: 'dot / mono', type: 'boolean', description: 'Status dot; Geist Mono label.' },
          {
            name: 'StatusBadge.stage',
            type: 'ReleaseStage',
            default: 'required',
            description: "'released' | 'pre-release' | 'in-development'.",
          },
          {
            name: 'StatusBadge.label / version',
            type: 'string',
            description: 'Override label; append version.',
          },
        ]}
      />
      <A11y>
        <li>Colour is never the only signal: the label always states the status.</li>
        <li>Text on tints uses the -text/-soft-text tokens (≥ 4.5:1 in both themes).</li>
      </A11y>
    </DocSection>
  );
}

export function CardDocs() {
  return (
    <DocSection
      id="card"
      title="Card"
      description="Surface for grouped content. Variants: default (surface), subtle, elevated, outline. interactive adds hover and focus for link cards."
    >
      <Example
        previewClassName="block"
        code={`<Card>
  <CardHeader>
    <CardTitle>Buckets</CardTitle>
    <CardDescription>S3-compatible, versioned.</CardDescription>
  </CardHeader>
  <CardContent>…</CardContent>
  <CardFooter><Button size="sm">Open</Button></CardFooter>
</Card>

<Card interactive asChild>
  <a href="https://charts.jafari.tech">…</a>
</Card>`}
      >
        <Grid cols={3}>
          <Card>
            <CardHeader>
              <CardTitle>Buckets</CardTitle>
              <CardDescription>S3-compatible, versioned.</CardDescription>
            </CardHeader>
            <CardContent>
              Lifecycle rules, object lock and server-side encryption per bucket.
            </CardContent>
            <CardFooter>
              <Button size="sm" variant="secondary">
                Open
              </Button>
            </CardFooter>
          </Card>
          <Card variant="subtle">
            <CardHeader>
              <CardTitle>Subtle</CardTitle>
              <CardDescription>
                For cards on the page background inside dense layouts.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card interactive asChild>
            <a href="#/components/card" data-accent="charts">
              <CardHeader>
                <Badge variant="accent" className="w-fit">
                  Charts
                </Badge>
                <CardTitle>Interactive card</CardTitle>
                <CardDescription>
                  The whole card is one link. Hover it, or Tab to it.
                </CardDescription>
              </CardHeader>
            </a>
          </Card>
        </Grid>
      </Example>
      <A11y>
        <li>
          An interactive card is a single link (asChild + &lt;a&gt;) so it is one tab stop with one
          name.
        </li>
        <li>
          Headings inside cards: CardTitle as=&quot;h3&quot; by default; set it to match the
          outline.
        </li>
      </A11y>
    </DocSection>
  );
}

export function FeatureCardDocs() {
  return (
    <DocSection
      id="feature-card"
      title="FeatureCard"
      description="Icon, title, short text and an optional link. With href the whole card is clickable through a stretched link."
    >
      <Example
        previewClassName="block"
        code={`<FeatureCard icon={<ShieldCheck />} title="Encryption at rest">
  AES-256-GCM per object, keys you hold.
</FeatureCard>
<FeatureCard icon={<SquareTerminal />} title="One Rust core" href="/architecture" linkLabel="Architecture" />`}
      >
        <Grid cols={3}>
          <FeatureCard icon={<ShieldCheck />} title="Encryption at rest">
            Objects are encrypted before they reach the disk.
          </FeatureCard>
          <FeatureCard
            icon={<SquareTerminal />}
            title="One Rust core"
            description="Desktop app and CLI share the same engine."
            href="#/components/feature-card"
            linkLabel="Architecture"
          />
          <FeatureCard
            icon={<Cpu />}
            title="CPU first"
            description="Cheapest path that is good enough."
            href="https://github.com/startupjafari"
            linkLabel="Source on GitHub"
            external
            data-accent="nano"
          />
        </Grid>
      </Example>
      <A11y>
        <li>
          Only the title is a link (stretched over the card), so the card reads as “title, link”.
        </li>
        <li>The focus ring is drawn around the whole card (has-[a:focus-visible]).</li>
      </A11y>
    </DocSection>
  );
}

export function StatDocs() {
  return (
    <DocSection
      id="stat"
      title="Stat"
      description="A figure with its label and, for measurements, its conditions and source. Honesty rule: numbers never appear without their caveat."
    >
      <Example
        previewClassName="block"
        code={`<Stat
  value="1.36" unit="×"
  label="Throughput vs. baseline (Mix v1)"
  caveat="Ryzen 7 5800H, 8 threads, 02.12.2026"
  source="docs/benchmarks.md"
/>`}
      >
        <Grid cols={3}>
          <Stat value="4" label="Products in the ecosystem" />
          <Stat value="0.2.0" label="Storage, latest release" source="GitHub Releases" />
          <Stat
            value="1.36"
            unit="×"
            label="Throughput vs. baseline (sample)"
            caveat="Illustrative values for this page"
            source="design-system demo"
          />
        </Grid>
      </Example>
      <A11y>
        <li>
          Rendered as &lt;dl&gt;: screen readers hear “label: value”; the value is shown first
          visually.
        </li>
        <li>tnum keeps digits aligned when stats sit in a row.</li>
      </A11y>
    </DocSection>
  );
}

export function CalloutDocs() {
  return (
    <DocSection
      id="callout"
      title="Callout & DemoLabel"
      description="Inline notices. The demo variant (and DemoLabel) labels interface previews and sample data, as the honesty rules require."
    >
      <Example
        stack
        code={`<Callout variant="info" title="Requires Node 22.12+">…</Callout>
<Callout variant="warning" title="No licence yet">…</Callout>
<Callout variant="demo" title="Interface preview">Sample data, nothing is uploaded.</Callout>
<DemoLabel />  {/* "Interface preview · sample data" */}`}
      >
        <Callout variant="note" title="Note">
          Neutral information that does not need colour.
        </Callout>
        <Callout variant="info" title="Requires Node 22.12 or newer">
          Older versions are not tested. <a href="#/components/callout">See the support policy</a>.
        </Callout>
        <Callout variant="success" title="Published to npm">
          @startupjafari/charts 0.1.0 is available.
        </Callout>
        <Callout variant="warning" title="No licence yet">
          The source is available to read, but all rights are reserved until a licence is chosen.
        </Callout>
        <Callout variant="danger" title="Breaking change">
          The config file moved; the old path is ignored.
        </Callout>
        <Callout variant="demo" title="Interface preview">
          Built from the documented UI with sample data. Nothing here connects to a real server.
        </Callout>
        <div className="flex flex-wrap items-center gap-3">
          <DemoLabel />
          <DemoLabel>Sample transcript</DemoLabel>
          <Callout variant="info" compact>
            Compact info
          </Callout>
        </div>
      </Example>
      <PropsTable
        label="Callout"
        rows={[
          {
            name: 'variant',
            type: "'note' | 'info' | 'success' | 'warning' | 'danger' | 'demo'",
            default: "'note'",
            description: 'Role and colour.',
          },
          { name: 'title', type: 'ReactNode', description: 'Bold first line.' },
          { name: 'icon', type: 'ReactNode | false', description: 'Custom icon or none.' },
          { name: 'compact', type: 'boolean', default: 'false', description: 'Single-line pill.' },
        ]}
      />
      <A11y>
        <li>
          role=&quot;note&quot;: static content, not announced as an alert. Use Toast for live
          feedback.
        </li>
        <li>Icons are decorative; the title carries the meaning.</li>
      </A11y>
    </DocSection>
  );
}

export function TableDocs() {
  return (
    <DocSection
      id="table"
      title="Table"
      description="Semantic table in a horizontally scrolling wrapper. With label the wrapper becomes a focusable, named region for keyboard scrolling."
    >
      <Example previewClassName="block">
        <Table label="Products">
          <TableCaption>Release stages from the product registry.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead>Licence</TableHead>
              <TableHead numeric>Version</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {productList().map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.category}</TableCell>
                <TableCell>
                  <StatusBadge stage={p.status.stage} size="sm" />
                </TableCell>
                <TableCell>{p.license ?? 'None yet'}</TableCell>
                <TableCell numeric>{p.status.version}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Example>
      <CodeBlock
        language="tsx"
        code={`<Table label="Products">
  <TableHeader>
    <TableRow><TableHead>Product</TableHead><TableHead numeric>Version</TableHead></TableRow>
  </TableHeader>
  <TableBody>
    <TableRow><TableCell>JAFARI Charts</TableCell><TableCell numeric>0.1.0</TableCell></TableRow>
  </TableBody>
</Table>`}
      />
      <A11y>
        <li>
          Header cells are &lt;th scope=&quot;col&quot;&gt;; use a TableCaption or a heading to
          describe the table.
        </li>
        <li>numeric right-aligns with tabular figures.</li>
      </A11y>
    </DocSection>
  );
}

export function FeedbackDocs() {
  return (
    <DocSection
      id="feedback"
      title="EmptyState, Skeleton, Spinner"
      description="Empty lists explain what is missing and offer the next step. Skeletons hold layout while loading; the shimmer stops under reduced motion."
    >
      <Example previewClassName="block">
        <Grid cols={2}>
          <EmptyState
            icon={<Inbox />}
            title="No buckets yet"
            description="Create a bucket to start storing objects."
            action={
              <Button size="sm">
                <Plus /> Create bucket
              </Button>
            }
          />
          <div aria-busy="true" className="flex flex-col gap-3 rounded-lg border border-border p-5">
            <VisuallyHidden>Loading activity…</VisuallyHidden>
            <div className="flex items-center gap-3">
              <Skeleton shape="circle" className="size-9" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton shape="text" className="w-1/3" />
                <Skeleton shape="text" className="w-1/2" />
              </div>
            </div>
            <Skeleton className="h-24" />
            <div className="flex items-center gap-2 text-small text-fg-secondary">
              <Spinner label="Loading" /> Loading…
            </div>
          </div>
        </Grid>
      </Example>
      <A11y>
        <li>
          Skeletons are aria-hidden; mark the region aria-busy and add a VisuallyHidden “Loading…”.
        </li>
        <li>Spinner with label is a role=&quot;status&quot;; without label it is decorative.</li>
      </A11y>
    </DocSection>
  );
}

export function DividerDocs() {
  return (
    <DocSection
      id="divider"
      title="Divider"
      description="Hairline separators: solid, fading, labelled, vertical."
    >
      <Example
        stack
        code={`<Divider />\n<Divider variant="fade" />\n<Divider label="or" />\n<Divider orientation="vertical" />`}
      >
        <Divider />
        <Divider variant="fade" />
        <Divider label="or" />
        <div className="flex h-8 items-center gap-4 text-small text-fg-secondary">
          <span>Docs</span>
          <Divider orientation="vertical" />
          <span>GitHub</span>
          <Divider orientation="vertical" />
          <TextLink href="#/components/divider" variant="subtle">
            Status
          </TextLink>
        </div>
      </Example>
      <A11y>
        <li>
          Decorative by default (role=&quot;none&quot;); pass decorative=&#123;false&#125; for a
          semantic separator.
        </li>
      </A11y>
    </DocSection>
  );
}
