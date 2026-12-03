import type { ReactNode } from 'react';
import { Section, TextLink } from '@jafari/design-system';
import { Reveal } from '@jafari/animations';
import { productList } from '@jafari/shared-utils';
import { GITHUB_ORG_LABEL, GITHUB_ORG_URL } from '../data/links';
import { PRODUCT_FACTS, releasedProducts, stageCounts } from '../data/products';

function Row({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-t border-border py-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6">
      <dt className="eyebrow pt-0.5 text-fg-tertiary">{term}</dt>
      <dd className="text-small text-fg-secondary">{children}</dd>
    </div>
  );
}

export function AboutTeaser() {
  const counts = stageCounts();
  const released = releasedProducts()
    .map((p) => `${p.shortName} ${p.status.label}`)
    .join(' · ');
  const decided = productList().filter((p) => p.license !== null);
  const undecided = productList()
    .filter((p) => p.license === null)
    .map((p) => p.shortName)
    .join(' and ');

  return (
    <Section id="about" aria-labelledby="about-title">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <p className="eyebrow text-accent-text">About</p>
          <h2 id="about-title" className="mt-3 text-h2 text-fg">
            Complex things, made simple.
          </h2>
          <div className="mt-6 max-w-xl space-y-4 text-lead text-fg-secondary">
            <p>JAFARI builds technology that makes complex things simple.</p>
            <p className="text-body">
              The work is concrete: a chart library, an object storage engine, a local AI runtime
              and an infrastructure terminal. Each one is built in public, measured before it is
              described, and labelled with its real stage.
            </p>
          </div>
          <TextLink href="/about" arrow className="mt-7">
            More about JAFARI
          </TextLink>
        </div>

        <Reveal className="lg:col-span-5 lg:col-start-8">
          <dl className="border-b border-border">
            <Row term="Products">
              <span className="font-mono text-fg tnum">{counts.total}</span> ·{' '}
              {productList()
                .map((p) => p.shortName)
                .join(', ')}
            </Row>
            <Row term="Released">
              <span className="font-mono text-fg tnum">{counts.released}</span> · {released}
            </Row>
            <Row term="Licences">
              {decided.map((p) => `${p.shortName}: ${PRODUCT_FACTS[p.id].licence}`).join(' · ')}.{' '}
              {undecided}: licence to be decided.
            </Row>
            <Row term="Source">
              <TextLink href={GITHUB_ORG_URL} external className="font-mono text-[13px]">
                {GITHUB_ORG_LABEL}
              </TextLink>
            </Row>
            <Row term="Contact">
              Open an issue in the GitHub repository of the product it concerns.
            </Row>
          </dl>
        </Reveal>
      </div>
    </Section>
  );
}
