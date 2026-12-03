import type { ReactNode } from 'react';
import { Section, TextLink } from '@jafari/design-system';
import { Reveal, stagger } from '@jafari/animations';
import { JafariMark, ProductMark } from '@jafari/icons';
import { productList, stageLabel, type ProductId } from '@jafari/shared-utils';
import { stageCounts } from '../data/products';

interface Proof {
  /** The product the proof is about; omitted for ecosystem-wide facts. */
  product?: ProductId;
  /** Short key in mono: a figure or a term. */
  figure: string;
  text: ReactNode;
  /** Conditions of a measurement. */
  caveat?: string;
}

interface Principle {
  index: string;
  title: string;
  body: string;
  proofs: readonly Proof[];
}

function principles(): Principle[] {
  const stages = stageCounts();
  const unreleased = productList()
    .filter((p) => p.status.stage !== 'released')
    .map((p) => `${p.shortName}: ${stageLabel(p.status.stage).toLowerCase()}`)
    .join(', ');
  return [
    {
      index: '01',
      title: 'Performance first',
      body: 'Speed is measured, not described. Every figure is published with its machine, its date and its limits.',
      proofs: [
        {
          product: 'charts',
          figure: '37.6 KB',
          text: 'Charts: a line chart app, min+gzip.',
          caveat: 'Consumer build, React external.',
        },
        {
          product: 'terminal',
          figure: '214 ms',
          text: 'Terminal: 30 concurrent SSH logins.',
          caveat: '2026-11-30 · WSL2 · i5-12400 · 4 vCPU.',
        },
      ],
    },
    {
      index: '02',
      title: 'Designed with purpose',
      body: 'Each product does one job, runs where you choose and says what it leaves out. Accessibility is part of the job.',
      proofs: [
        {
          product: 'terminal',
          figure: 'local-first',
          text: 'Terminal: no accounts, no cloud, no telemetry.',
        },
        {
          product: 'storage',
          figure: 'self-hosted',
          text: 'Storage: S3-compatible storage on your own hardware.',
        },
        {
          product: 'charts',
          figure: 'accessible',
          text: 'Charts: keyboard navigation and a hidden data table.',
        },
      ],
    },
    {
      index: '03',
      title: 'Built for the future',
      body: 'Open interfaces, typed Rust cores and stages stated as they are, so what you build on today still fits tomorrow.',
      proofs: [
        {
          product: 'storage',
          figure: 'S3 API',
          text: 'Storage: AWS CLI, rclone and MinIO client smoke tests pass.',
        },
        {
          product: 'nano',
          figure: '/v1',
          text: 'Nano: an OpenAI-compatible HTTP API on loopback.',
        },
        {
          figure: `${stages.released} of ${stages.total}`,
          text: `products released. ${unreleased}.`,
        },
      ],
    },
  ];
}

function ProofRow({ proof }: { proof: Proof }) {
  return (
    <li className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 border-t border-border py-3.5 first:border-t-0 first:pt-0">
      {proof.product ? (
        <ProductMark product={proof.product} size={16} className="mt-0.5" />
      ) : (
        <JafariMark size={16} className="mt-0.5 text-fg-secondary" />
      )}
      <div className="min-w-0">
        <p className="text-small text-fg-secondary">
          <span className="font-mono text-[13px] font-medium text-fg tnum">{proof.figure}</span>{' '}
          {proof.text}
        </p>
        {proof.caveat ? <p className="mt-1 text-caption text-fg-tertiary">{proof.caveat}</p> : null}
      </div>
    </li>
  );
}

export function Philosophy() {
  return (
    <Section
      id="philosophy"
      eyebrow="Engineering philosophy"
      title="Technology with purpose."
      description="Five values decide how JAFARI products are built. Three of them settle most trade-offs."
    >
      <ol className="grid border-t border-border lg:grid-cols-3">
        {principles().map((p, i) => (
          <Reveal
            as="li"
            key={p.index}
            delay={stagger(i)}
            className="flex flex-col border-b border-border py-8 lg:border-b-0 lg:border-l lg:px-8 lg:pt-10 lg:pb-2 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0"
          >
            <p className="flex items-center gap-2.5 font-mono text-caption text-fg-tertiary">
              <span aria-hidden="true" className="size-1.5 rounded-[1px] bg-accent" />
              {p.index}
            </p>
            <h3 className="mt-4 text-h3 text-fg">{p.title}</h3>
            <p className="mt-3 text-fg-secondary">{p.body}</p>
            <ul className="mt-7">
              {p.proofs.map((proof) => (
                <ProofRow key={proof.figure} proof={proof} />
              ))}
            </ul>
          </Reveal>
        ))}
      </ol>

      <div className="mt-10 grid gap-6 border-t border-border pt-8 md:grid-cols-2 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-start lg:gap-10">
        <p className="text-small text-fg-secondary">
          <strong className="font-medium text-fg">Simplicity without limitations.</strong> Plain
          words and calm interfaces over real depth: real APIs, real commands, real numbers.
        </p>
        <p className="text-small text-fg-secondary">
          <strong className="font-medium text-fg">Reliability by design.</strong> Each product says
          what works, what does not, and what has not been tested yet.
        </p>
        <TextLink href="/engineering" arrow className="text-small md:col-span-2 lg:col-span-1">
          How JAFARI builds
        </TextLink>
      </div>
    </Section>
  );
}
