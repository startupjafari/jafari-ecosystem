import { Callout, Section, TextLink } from '@jafari/design-system';
import { Activity, Hash, KeyRound, Lock, Shield, ShieldCheck } from '@jafari/icons';
import { useId, type ReactNode } from 'react';
import { repoFile } from '../lib/links';
import type { IconComponent } from './console/ui';

interface Capability {
  icon: IconComponent;
  title: string;
  body: ReactNode;
}

const CAPABILITIES: readonly Capability[] = [
  {
    icon: Hash,
    title: 'AWS Signature Version 4',
    body: 'Header, presigned URLs (up to 7 days), POST policies and aws-chunked uploads, signed or unsigned with trailers. Constant-time comparison and a clock-skew check.',
  },
  {
    icon: KeyRound,
    title: 'Sealed secrets',
    body: 'Access-key secrets are sealed with AES-256-GCM. The admin API has its own listener, on loopback by default.',
  },
  {
    icon: Lock,
    title: 'Envelope encryption at rest',
    body: 'AES-256-GCM per block, so range reads stay cheap. The key-encryption key rotates without rewriting data.',
  },
  {
    icon: Shield,
    title: 'Roles, scoped',
    body: 'Owner, read-write and read-only, plus custom roles scoped to a bucket and a key prefix. Bind them to access keys, OIDC users or OIDC groups.',
  },
  {
    icon: ShieldCheck,
    title: 'OIDC and STS',
    body: 'OIDC sign-in for the admin plane. STS AssumeRoleWithWebIdentity trades an OIDC token for temporary credentials scoped to a role.',
  },
  {
    icon: Activity,
    title: 'Audit, TLS and limits',
    body: 'An audit log in the CLI and the console. Native TLS 1.2 and 1.3 (rustls) with hot reload. Per-key rate limits, failed-auth throttling and cargo-fuzz targets.',
  },
];

const KMS = ['Local keyring', 'HashiCorp Vault Transit', 'AWS KMS', 'Google Cloud KMS'] as const;

export function Security() {
  return (
    <Section
      id="security"
      eyebrow="Security"
      title="Security, with the limits stated"
      description="Requests are authenticated with SigV4, secrets are sealed, and access is decided by roles and bucket policies. Read the limits before you deploy."
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        <ul className="grid grid-cols-1 content-start gap-x-8 gap-y-10 sm:grid-cols-2 lg:col-span-7">
          {CAPABILITIES.map((item) => (
            <li key={item.title} className="flex flex-col gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-8 items-center justify-center rounded-md border border-border bg-bg-subtle text-accent-text"
              >
                <item.icon className="size-4" />
              </span>
              <h3 className="text-base font-semibold tracking-[-0.01em] text-fg">{item.title}</h3>
              <p className="text-small text-fg-secondary">{item.body}</p>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-5 lg:col-span-5">
          <KeyHierarchy />
          <Callout variant="warning" title="Know the limits">
            <ul className="mt-1 flex list-disc flex-col gap-1.5 pl-4 marker:text-fg-tertiary">
              <li>Encryption at rest is off by default and applies to new blobs.</li>
              <li>It covers blob content only. Object metadata is not encrypted.</li>
              <li>
                SSE-S3, SSE-KMS and SSE-C headers are rejected, so no request can claim encryption
                that does not exist.
              </li>
              <li>Admin accounts have no built-in MFA. Use your OIDC provider’s MFA.</li>
              <li>STS supports one OIDC provider. There is no AssumeRole and no SAML.</li>
              <li>There are no ACLs, by design. Use bucket policies.</li>
            </ul>
          </Callout>
          <TextLink href={repoFile('SECURITY.md')} external className="self-start text-small">
            Security policy and reporting
          </TextLink>
        </div>
      </div>
    </Section>
  );
}

/** Envelope encryption as a key hierarchy: KEK wraps data keys, data keys encrypt blocks. */
function KeyHierarchy() {
  const captionId = useId();
  return (
    <figure
      aria-labelledby={captionId}
      className="m-0 flex flex-col rounded-xl border border-border bg-surface p-4 shadow-edge sm:p-5 light:shadow-sm"
    >
      <p id={captionId} className="eyebrow mb-4 text-fg-tertiary">
        Envelope encryption
      </p>
      <div className="flex flex-col">
        <Tier name="Key-encryption key" note="from one provider">
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {KMS.map((provider) => (
              <li
                key={provider}
                className="rounded-sm border border-border bg-bg-subtle px-1.5 py-0.5 text-xs text-fg-secondary"
              >
                {provider}
              </li>
            ))}
          </ul>
        </Tier>
        <Link label="wraps" />
        <Tier
          name="Data keys"
          note="rotate the KEK: data keys are re-wrapped, data is not rewritten"
        />
        <Link label="encrypt each block · AES-256-GCM" />
        <Tier name="Blob content" note="framed blocks">
          <span aria-hidden="true" className="mt-2.5 grid grid-cols-8 gap-1">
            {Array.from({ length: 8 }, (_, i) => (
              <span
                key={i}
                className="flex aspect-square items-center justify-center rounded-[3px] border border-border-strong bg-accent-soft text-accent-text"
              >
                <Lock className="size-2.5" />
              </span>
            ))}
          </span>
        </Tier>
        <div className="mt-3 flex items-baseline justify-between gap-3 rounded-md border border-dashed border-border-strong px-3 py-2">
          <p className="text-[13px] font-medium text-fg-secondary">Metadata</p>
          <p className="text-xs text-fg-tertiary">not encrypted</p>
        </div>
      </div>
    </figure>
  );
}

function Tier({ name, note, children }: { name: string; note: string; children?: ReactNode }) {
  return (
    <div className="rounded-md border border-border bg-bg-subtle/60 px-3 py-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <p className="text-[13px] font-medium text-fg">{name}</p>
        <p className="text-xs text-fg-tertiary">{note}</p>
      </div>
      {children}
    </div>
  );
}

function Link({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 py-1.5 pl-5">
      <span aria-hidden="true" className="h-5 w-px bg-border-strong" />
      <span className="font-mono text-[11px] text-fg-tertiary">{label}</span>
    </div>
  );
}
