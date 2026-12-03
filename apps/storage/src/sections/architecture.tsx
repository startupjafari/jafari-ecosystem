import { Badge, cn, Section } from '@jafari/design-system';
import { useId, type ReactNode } from 'react';

interface Crate {
  name: string;
  role: string;
}

const ADAPTERS: readonly Crate[] = [
  { name: 'storage-auth', role: 'SigV4, bucket policies, RBAC, OIDC, STS' },
  { name: 'storage-kms', role: 'local keyring, Vault, AWS KMS, Google Cloud KMS' },
  { name: 'storage-media', role: 'sandboxed libvips and FFmpeg' },
  { name: 'storage-cache', role: 'Smart Cache, L1 memory and L2 disk' },
  { name: 'storage-backends', role: 'external S3-compatible backends' },
  { name: 'storage-telemetry', role: 'metrics, traces, logs' },
];

export function Architecture() {
  const captionId = useId();
  return (
    <Section
      id="architecture"
      eyebrow="Architecture"
      title="One binary, clear layers"
      description="JAFARI Storage is a modular monolith: one Rust binary, 14 crates, ports and adapters. The data plane, the control plane and the console run in one process on separate listeners."
      tone="subtle"
    >
      <figure aria-labelledby={captionId} className="m-0 flex flex-col">
        {/* Clients, aligned over the plane they talk to. */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[3fr_2fr] md:gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Client name="AWS CLI, AWS SDKs, rclone, mc" via="S3" />
            <Client name="JAFARI SDKs" via="S3 + JTP" />
          </div>
          <Client name="Operator console" via="/admin/v1" />
        </div>

        <div className="mt-3 overflow-hidden rounded-xl border border-border-strong bg-bg shadow-edge md:mt-6 light:shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border bg-surface px-4 py-3 sm:px-5">
            <p className="font-mono text-[13px] font-medium text-fg">jafari-storage</p>
            <p className="text-xs text-fg-tertiary">one process · modular monolith · 14 crates</p>
          </div>

          <Layer label="Interfaces">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[3fr_2fr] md:gap-4">
              <Plane name="Data plane" port=":9000">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <CrateCell name="storage-s3" role="S3 routing, XML, SigV4" />
                  <CrateCell
                    name="storage-jtp"
                    role="JTP: intents, manifests, delivery, delta, uploads, search"
                  />
                </div>
              </Plane>
              <Plane name="Control plane" port=":9001">
                <CrateCell name="storage-api" role="admin API, metrics, health, TLS, console" />
              </Plane>
            </div>
          </Layer>

          <Layer label="Domain">
            <CrateCell
              name="storage-core"
              role="domain model, BlobStore and MetadataStore ports, governor, intents, object graph"
              strong
            />
          </Layer>

          <Layer label="Adapters">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {ADAPTERS.map((crate) => (
                <CrateCell key={crate.name} {...crate} />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-md border border-dashed border-border-strong px-3 py-2.5">
              <p className="text-[13px] font-medium text-fg">Transactional outbox</p>
              <p className="text-xs text-fg-secondary">
                background jobs and events committed together with the metadata
              </p>
            </div>
          </Layer>

          <Layer label="Persistence">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <CrateCell
                name="storage-engine"
                role="filesystem blob store: staging, fsync, atomic rename, BLAKE3 verify-on-read, framed format with Zstd blocks and chunked AEAD"
              />
              <CrateCell
                name="storage-metadata"
                role="SQLite (WAL, group commit) or PostgreSQL behind one contract"
              />
            </div>
          </Layer>

          <Layer label="Cluster" last>
            <Plane name="Internal cluster API" port=":9100">
              <CrateCell
                name="storage-cluster"
                role="placement, replication, erasure coding, healing, migrations"
              />
            </Plane>
          </Layer>
        </div>
        <figcaption id={captionId} className="mt-3 text-caption text-fg-tertiary">
          Architecture of JAFARI Storage 0.2.0: clients on top, then the layers of the single binary
          from its listeners down to disk and the cluster.
        </figcaption>
      </figure>

      <dl className="mt-12 grid grid-cols-1 gap-x-8 gap-y-8 border-t border-border pt-10 md:grid-cols-3">
        <Note title="Separate admin listener">
          The control plane on <Mono>9001</Mono> listens on loopback by default. Expose the data
          plane, keep the admin plane private.
        </Note>
        <Note title="SQLite or PostgreSQL">
          One node keeps metadata in SQLite. A cluster shares PostgreSQL. Both sit behind the same
          metadata contract.
        </Note>
        <Note title="Configuration">
          A TOML file (<Mono>--config</Mono> or <Mono>JAFARI_CONFIG</Mono>), overridden by
          environment variables such as <Mono>JAFARI_SECTION__KEY</Mono>.
        </Note>
      </dl>
    </Section>
  );
}

function Mono({ children }: { children: ReactNode }) {
  return <code className="font-mono text-[0.92em] text-fg">{children}</code>;
}

function Client({ name, via }: { name: string; via: string }) {
  return (
    <div className="relative flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 shadow-edge light:shadow-sm md:after:absolute md:after:left-1/2 md:after:top-full md:after:h-6 md:after:w-px md:after:bg-border-strong md:after:content-['']">
      <p className="min-w-0 text-[13px] font-medium text-fg">{name}</p>
      <p className="shrink-0 font-mono text-xs text-accent-text">{via}</p>
    </div>
  );
}

function Layer({
  label,
  last = false,
  children,
}: {
  label: string;
  last?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-3 px-4 py-4 sm:px-5 md:grid-cols-[7.5rem_minmax(0,1fr)] md:gap-5',
        !last && 'border-b border-border',
      )}
    >
      <p className="eyebrow pt-1 text-fg-tertiary">{label}</p>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function Plane({ name, port, children }: { name: string; port: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 rounded-lg border border-border bg-bg-subtle p-2.5">
      <div className="flex items-center justify-between gap-3 px-1">
        <p className="text-xs font-medium text-fg-secondary">{name}</p>
        <Badge variant="accent" size="sm" mono>
          {port}
        </Badge>
      </div>
      {children}
    </div>
  );
}

function CrateCell({ name, role, strong = false }: Crate & { strong?: boolean }) {
  return (
    <div
      className={cn(
        'flex h-full flex-col gap-1 rounded-md border bg-surface px-3 py-2.5',
        strong ? 'border-border-strong' : 'border-border',
      )}
    >
      <p className="font-mono text-[13px] text-fg">{name}</p>
      <p className="text-xs leading-snug text-fg-secondary">{role}</p>
    </div>
  );
}

function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <dt className="text-sm font-semibold text-fg">{title}</dt>
      <dd className="text-small text-fg-secondary">{children}</dd>
    </div>
  );
}
