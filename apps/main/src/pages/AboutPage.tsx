import type { ReactNode } from 'react';
import {
  Badge,
  Button,
  Section,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TextLink,
} from '@jafari/design-system';
import { Github, ProductMark } from '@jafari/icons';
import { PLATFORM_SERVICES, productList, type ProductId } from '@jafari/shared-utils';
import { PageHeader } from '../components/PageHeader';
import { StageBadge } from '../components/StageBadge';
import { EXTERNAL, GITHUB_ORG_LABEL, GITHUB_ORG_URL, repoName } from '../data/links';
import { PRODUCT_FACTS } from '../data/products';

const WHAT_IT_DOES: Record<ProductId, string> = {
  charts:
    'JAFARI Charts draws data in React: 20 chart types on its own math core, rendered as SVG or Canvas.',
  storage:
    'JAFARI Storage keeps objects on your own servers behind an S3-compatible API, written in Rust.',
  nano: 'JAFARI Nano answers requests on a local CPU by the cheapest path that is good enough: algorithms first, compact models last.',
  terminal:
    'JAFARI Terminal manages terminals, SSH, SFTP and tunnels from one local Rust core, as a desktop app and a CLI.',
};

const NEXT: Record<ProductId, string> = {
  charts:
    'Until 1.0, a minor version may change the API. The roadmap lists an SVG string renderer, OffscreenCanvas and worker rendering, and Vue and Svelte adapters for later.',
  storage:
    'Pre-1.0. Object Lock, retention and legal hold are planned, as are FULL_OBJECT CRC checksums. Full Amazon S3 compatibility is not claimed.',
  nano: 'No release yet. Own models and GPU work, and release packaging (signing, installers, SBOM), are not built. GPU, Windows and macOS are not verified on hardware.',
  terminal:
    'Version 0.1.0 is built but not published. Builds are unsigned, Windows and macOS builds come from CI and are not tested on real machines, and there is no auto-update.',
};

function Relation({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="flex flex-col bg-bg p-6 sm:p-7">
      <h3 className="text-h4 text-fg">{title}</h3>
      <div className="mt-2 text-fg-secondary">{children}</div>
    </li>
  );
}

export function AboutPage() {
  const products = productList();
  return (
    <>
      <PageHeader
        eyebrow="About JAFARI"
        title="JAFARI builds technology that makes complex things simple."
        lead="Four products, one brand and one way of working: built in public, measured before it is described, and labelled with its real stage."
        actions={
          <>
            <Button asChild size="lg" data-cta="primary">
              <a href="/#products">Explore products</a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href={GITHUB_ORG_URL} {...EXTERNAL}>
                <Github aria-hidden="true" />
                GitHub organisation
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          </>
        }
      />

      <Section id="what" eyebrow="What JAFARI is" title="A family of four products.">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-4 text-lead text-fg-secondary lg:col-span-6">
            <p>
              JAFARI is a family of four software products, and the brand, design system and web
              platform they share.
            </p>
            <p className="text-body">
              The positioning fits in one line:{' '}
              <span className="text-fg">Engineering what’s next.</span> The philosophy fits in
              another: technology that makes complex things simple. Every page about a product is
              written to be checked: real APIs, real commands, and numbers with their caveats.
            </p>
          </div>
          <ul className="border-b border-border lg:col-span-6">
            {products.map((product) => (
              <li
                key={product.id}
                className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 border-t border-border py-4"
              >
                <ProductMark product={product.id} size={20} className="mt-0.5" />
                <div>
                  <p className="font-medium text-fg">{product.tagline}</p>
                  <p className="mt-1 text-small text-fg-secondary">{WHAT_IT_DOES[product.id]}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section
        id="relationships"
        tone="subtle"
        eyebrow="How the products relate"
        title="Independent by design."
        description="The products share a standard, not a runtime."
      >
        <ul className="grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
          <Relation title="Independent">
            Each product has its own repository and its own release cycle, and its licence is
            decided per product. One can ship without the others.
          </Relation>
          <Relation title="Shared">
            One brand, one design system and this web platform: jafari.tech and the four product
            sites.
          </Relation>
          <Relation title="Not connected yet">
            No integration between products ships today. Nano’s repository has examples of calling
            it over HTTP; they are examples, not features.
          </Relation>
        </ul>

        <Table label="Products, stages and licences" containerClassName="mt-10 bg-bg">
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead>Licence</TableHead>
              <TableHead>Repository</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="whitespace-nowrap">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <ProductMark product={product.id} size={16} />
                    {product.name}
                  </span>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <StageBadge status={product.status} />
                </TableCell>
                <TableCell className="min-w-[14rem]">
                  {PRODUCT_FACTS[product.id].licenceDetail}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <TextLink
                    href={product.repository}
                    external
                    variant="subtle"
                    className="font-mono text-[13px] font-normal"
                  >
                    {repoName(product.id)}
                  </TextLink>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      <Section
        id="next"
        eyebrow="What is next"
        title="Planned, and labelled as planned."
        description="Nothing below has a date, because a date we cannot keep would be a claim we cannot back."
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <h3 className="text-h4 text-fg">Shared platform services</h3>
            <p className="mt-2 text-small text-fg-secondary">
              Reserved in the architecture, not built. They have no sites yet, so they are not
              linked anywhere.
            </p>
            <ul className="mt-6 space-y-3">
              {PLATFORM_SERVICES.map((service) => (
                <li
                  key={service.id}
                  className="rounded-lg border border-dashed border-border-strong p-4"
                >
                  <p className="flex flex-wrap items-center justify-between gap-2 font-medium text-fg">
                    {service.name}
                    <Badge variant="outline" size="sm">
                      Planned
                    </Badge>
                  </p>
                  <p className="mt-1 text-small text-fg-secondary">{service.purpose}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <h3 className="text-h4 text-fg">The products, as they stand</h3>
            <ul className="mt-6 border-b border-border">
              {products.map((product) => (
                <li
                  key={product.id}
                  className="grid gap-x-4 gap-y-2 border-t border-border py-5 sm:grid-cols-[8.5rem_minmax(0,1fr)]"
                >
                  <p className="flex min-h-[1lh] items-center gap-2 self-start text-small font-medium text-fg">
                    <ProductMark product={product.id} size={16} />
                    {product.shortName}
                  </p>
                  <p className="text-small text-fg-secondary">{NEXT[product.id]}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section
        id="contact"
        tone="subtle"
        eyebrow="Where the work happens"
        title="In public, on GitHub."
        description="Code, documentation and release notes live in public repositories under one organisation."
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <h3 className="text-h4 text-fg">Contact</h3>
            <p className="mt-2 text-fg-secondary">
              There is no email address, phone number or contact form. To report a problem or ask a
              question, open an issue in the GitHub repository of the product it concerns.
            </p>
            <TextLink href={GITHUB_ORG_URL} external className="mt-5 font-mono text-[14px]">
              {GITHUB_ORG_LABEL}
            </TextLink>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            {products.map((product) => (
              <li key={product.id} data-accent={product.id}>
                <a
                  href={product.repository}
                  {...EXTERNAL}
                  className="group/repo flex h-full flex-col gap-1 rounded-lg border border-border bg-bg p-4 transition-jf hover:border-border-strong"
                >
                  <span className="flex items-center gap-2 font-medium text-fg">
                    <ProductMark product={product.id} size={16} />
                    {product.shortName}
                  </span>
                  <span className="font-mono text-[12px] text-fg-tertiary group-hover/repo:text-fg-secondary">
                    {repoName(product.id)}
                    <span className="sr-only"> on GitHub (opens in a new tab)</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
