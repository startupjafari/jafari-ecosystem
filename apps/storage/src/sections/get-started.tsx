import {
  Button,
  CodeBlock,
  Section,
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
import { ArrowUpRight, BookOpen } from '@jafari/icons';
import type { ReactNode } from 'react';
import { external, RELEASE_TAG, repoFile, VERSION } from '../lib/links';

/** Verbatim from the product README (Docker section). */
const DOCKER = `
docker run -d --name jafari-storage -p 9000:9000 -p 127.0.0.1:9001:9001 \\
  -v jafari-data:/var/lib/jafari/data \\
  -e JAFARI_ADMIN__LISTEN=0.0.0.0:9001 \\
  -e JAFARI_BOOTSTRAP__ADMIN_USERNAME=admin \\
  -e JAFARI_BOOTSTRAP__ADMIN_PASSWORD='choose-a-long-password' \\
  -e JAFARI_BOOTSTRAP__ROOT_ACCESS_KEY=JSROOTKEY0000000001 \\
  -e JAFARI_BOOTSTRAP__ROOT_SECRET_KEY='choose-a-40-character-secret-key-0000000' \\
  ghcr.io/startupjafari/jafari-storage:latest
# S3 on http://localhost:9000, the console on http://127.0.0.1:9001/console/
`;

const HELM = `
helm install storage oci://ghcr.io/startupjafari/charts/jafari-storage \\
  --namespace storage --create-namespace
helm test storage -n storage
`;

const ARCHIVE = `
# Linux x86_64 shown; the aarch64 archive is on the same release
V=${VERSION}; T=x86_64-unknown-linux-gnu
BASE=https://github.com/startupjafari/jafari-storage/releases/download/v$V
curl -fLO "$BASE/jafari-storage-$V-$T.tar.gz" -fLO "$BASE/SHA256SUMS"
sha256sum --check --ignore-missing SHA256SUMS
tar -xzf "jafari-storage-$V-$T.tar.gz" && cd "jafari-storage-$V-$T"
./jafari-storage --config config/development.toml init    # prints the first owner key once
./jafari-storage --config config/development.toml serve
`;

const SOURCE = `
git clone https://github.com/startupjafari/jafari-storage.git && cd jafari-storage
cargo build --release -p storage-server

# create the data directory, master key and a first owner key (printed once)
./target/release/jafari-storage --config config/development.toml init

# run
./target/release/jafari-storage --config config/development.toml serve
`;

const FIRST_BUCKET = `
# with the access key from the install step
export AWS_ENDPOINT_URL=http://127.0.0.1:9000
aws s3 mb s3://studenthub
aws s3 cp ./photo.jpg \\
  s3://studenthub/posts/123/photo.jpg
`;

const PORTS: readonly { port: string; plane: string; serves: ReactNode }[] = [
  { port: '9000', plane: 'Data plane', serves: 'S3 and JTP' },
  {
    port: '9001',
    plane: 'Control plane',
    serves: (
      <>
        <Mono>/admin/v1</Mono>, <Mono>/metrics</Mono>, <Mono>/health/*</Mono>,{' '}
        <Mono>/console/</Mono>. Loopback by default.
      </>
    ),
  },
  { port: '9100', plane: 'Cluster', serves: 'Internal cluster API' },
];

export function GetStarted() {
  return (
    <Section
      id="get-started"
      eyebrow="Get started"
      title="Run your first node"
      description={`JAFARI Storage ${VERSION} ships as a container image for amd64 and arm64, a Helm chart and Linux archives. Pick one, then point any S3 client at port 9000.`}
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
        <Tabs defaultValue="docker" className="min-w-0 lg:col-span-7">
          <TabsList aria-label="Ways to install">
            <TabsTrigger value="docker">Docker</TabsTrigger>
            <TabsTrigger value="helm">Helm</TabsTrigger>
            <TabsTrigger value="archive">Release archive</TabsTrigger>
            <TabsTrigger value="source">From source</TabsTrigger>
          </TabsList>
          <TabsContent value="docker" className="flex flex-col gap-3">
            <CodeBlock language="bash" filename="terminal" code={DOCKER} />
            <Notes>
              <li>
                The image <Mono>ghcr.io/startupjafari/jafari-storage</Mono> is tagged{' '}
                <Mono>{VERSION}</Mono> and <Mono>latest</Mono>, for linux/amd64 and linux/arm64. It
                includes libvips, FFmpeg and the console.
              </li>
              <li>
                Replace the password and both keys. A Compose file lives in{' '}
                <Mono>deployments/compose/</Mono>.
              </li>
            </Notes>
          </TabsContent>
          <TabsContent value="helm" className="flex flex-col gap-3">
            <CodeBlock language="bash" filename="terminal" code={HELM} />
            <Notes>
              <li>Kubernetes 1.25 or newer.</li>
              <li>
                One standalone node with SQLite by default, or a cluster that shares PostgreSQL (
                <Mono>cluster.enabled=true</Mono>).
              </li>
              <li>
                A Kustomize base for a single node is in <Mono>deployments/kubernetes</Mono>.
              </li>
            </Notes>
          </TabsContent>
          <TabsContent value="archive" className="flex flex-col gap-3">
            <CodeBlock language="bash" filename="terminal" code={ARCHIVE} />
            <Notes>
              <li>
                Archives for Linux x86_64 and aarch64 carry the binary, the web console, config
                files and a systemd unit, with checksums in <Mono>SHA256SUMS</Mono>.
              </li>
              <li>There are no Windows or macOS binaries.</li>
            </Notes>
          </TabsContent>
          <TabsContent value="source" className="flex flex-col gap-3">
            <CodeBlock language="bash" filename="terminal" code={SOURCE} />
            <Notes>
              <li>
                Needs the Rust toolchain pinned in <Mono>rust-toolchain.toml</Mono>.
              </li>
              <li>
                Configuration is TOML (<Mono>--config</Mono> or <Mono>JAFARI_CONFIG</Mono>),
                overridden by <Mono>JAFARI_SECTION__KEY</Mono> variables.
              </li>
            </Notes>
          </TabsContent>
        </Tabs>

        <div className="flex min-w-0 flex-col gap-8 lg:col-span-5">
          <div className="flex flex-col gap-3">
            <h3 className="text-h4 text-fg">Ports</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Port</TableHead>
                  <TableHead>Plane</TableHead>
                  <TableHead>Serves</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {PORTS.map((row) => (
                  <TableRow key={row.port}>
                    <TableCell className="align-top font-mono text-[13px]">{row.port}</TableCell>
                    <TableCell className="align-top whitespace-nowrap">{row.plane}</TableCell>
                    <TableCell className="align-top">{row.serves}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-h4 text-fg">Then create a bucket</h3>
            <CodeBlock language="bash" code={FIRST_BUCKET} />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <a href={RELEASE_TAG} {...external}>
                Release {VERSION} on GitHub
                <ArrowUpRight aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
            <Button asChild variant="secondary">
              <a href={repoFile('README.md')} {...external}>
                <BookOpen aria-hidden="true" />
                Read the README
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          </div>
        </div>
      </div>
    </Section>
  );
}

function Mono({ children }: { children: ReactNode }) {
  return <code className="font-mono text-[0.9em] text-fg">{children}</code>;
}

function Notes({ children }: { children: ReactNode }) {
  return (
    <ul className="flex list-disc flex-col gap-1.5 pl-5 text-small text-fg-secondary marker:text-fg-tertiary">
      {children}
    </ul>
  );
}
