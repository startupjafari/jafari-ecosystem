import { Section } from '@jafari/design-system';

interface Group {
  title: string;
  items: readonly { name: string; mono?: boolean }[];
  note?: string;
}

const t = (name: string) => ({ name });
const m = (name: string) => ({ name, mono: true });

const GROUPS: readonly Group[] = [
  {
    title: 'S3 clients',
    items: [t('AWS CLI'), t('AWS SDKs'), t('rclone'), t('MinIO client (mc)')],
    note: 'Smoke-tested with AWS CLI 2.27, rclone 1.70 and mc.',
  },
  {
    title: 'JAFARI SDKs',
    items: [t('Rust'), t('JavaScript'), t('Python'), t('Go'), t('Kotlin'), t('Swift')],
    note: 'In the repository; not yet on package registries.',
  },
  {
    title: 'Key management',
    items: [t('Local keyring'), t('HashiCorp Vault Transit'), t('AWS KMS'), t('Google Cloud KMS')],
  },
  {
    title: 'External backends',
    items: [t('Amazon S3'), t('Cloudflare R2'), t('MinIO'), t('Another JAFARI node')],
    note: 'For Portable Objects and lifecycle tiering.',
  },
  {
    title: 'Identity',
    items: [t('OIDC sign-in'), m('AssumeRoleWithWebIdentity')],
    note: 'One OIDC provider for STS.',
  },
  {
    title: 'Metadata',
    items: [t('SQLite'), t('PostgreSQL')],
    note: 'SQLite for one node, PostgreSQL for a cluster.',
  },
  {
    title: 'Observability',
    items: [t('Prometheus'), t('OpenTelemetry (OTLP)'), m('/health/live'), m('/health/ready')],
    note: 'Structured JSON logs.',
  },
  {
    title: 'Deployment',
    items: [t('Docker (GHCR)'), t('Helm'), t('Kustomize'), t('systemd'), t('Release archives')],
    note: 'Linux amd64 and arm64.',
  },
];

export function Integrations() {
  return (
    <Section
      id="integrations"
      eyebrow="Integrations"
      title="Works with the tools you already run"
      description="Names, not endorsements: these are the clients, key stores, backends and platforms the code integrates with today."
      tone="subtle"
    >
      <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {GROUPS.map((group) => (
          <li key={group.title} className="flex flex-col gap-3 bg-bg-subtle p-5">
            <h3 className="text-sm font-semibold text-fg">{group.title}</h3>
            <ul className="flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <li
                  key={item.name}
                  className={
                    item.mono
                      ? 'rounded-sm border border-border bg-bg px-2 py-1 font-mono text-[11.5px] text-fg-secondary'
                      : 'rounded-sm border border-border bg-bg px-2 py-1 text-xs text-fg-secondary'
                  }
                >
                  {item.name}
                </li>
              ))}
            </ul>
            {group.note ? (
              <p className="mt-auto pt-1 text-xs text-fg-tertiary">{group.note}</p>
            ) : null}
          </li>
        ))}
      </ul>
    </Section>
  );
}
