import { Badge, Button, Callout, CodeBlock, Container, TextLink } from '@jafari/design-system';
import { ArrowUpRight, Github, ProductMark } from '@jafari/icons';
import { PRODUCTS, siteUrl } from '@jafari/shared-utils';
import { OnThisPage } from '../components/OnThisPage';
import { PageHeader } from '../components/PageHeader';
import { PathText } from '../components/PathText';
import { StageBadge } from '../components/StageBadge';
import { PRODUCT_DOCS, type DocLink, type ProductDocs } from '../data/docs';
import { EXTERNAL, GITHUB_ORG_URL } from '../data/links';
import { PRODUCT_FACTS } from '../data/products';

function LinkRow({ link, lang }: { link: DocLink; lang: string }) {
  return (
    <li>
      <a
        href={link.href}
        hrefLang={lang}
        {...EXTERNAL}
        className="group/doc grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 rounded-md px-3 py-3 transition-jf hover:bg-surface-hover/60 sm:-mx-3"
      >
        <span className="min-w-0">
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <span className="font-medium text-fg">{link.title}</span>
            <PathText path={link.path} className="font-mono text-[12px] text-fg-tertiary" />
          </span>
          <span className="mt-1 block text-small text-fg-secondary">{link.description}</span>
        </span>
        <ArrowUpRight
          aria-hidden="true"
          className="mt-1 size-4 text-fg-tertiary transition-transform duration-(--jf-duration-fast) group-hover/doc:translate-x-px group-hover/doc:-translate-y-px group-hover/doc:text-accent-text"
        />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </li>
  );
}

function ProductDocsSection({ docs }: { docs: ProductDocs }) {
  const product = PRODUCTS[docs.id];
  const facts = PRODUCT_FACTS[docs.id];
  const lang = facts.docsLanguage === 'Russian' ? 'ru' : 'en';
  const titleId = `${docs.id}-docs-title`;
  return (
    <section
      id={docs.id}
      aria-labelledby={titleId}
      data-accent={docs.id}
      className="grid gap-8 border-t border-border py-12 first:border-t-0 first:pt-0 xl:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] xl:gap-12"
    >
      <div className="min-w-0 xl:sticky xl:top-28 xl:self-start">
        <h2 id={titleId} className="flex items-center gap-3 text-h3 text-fg">
          <ProductMark product={docs.id} size={24} />
          {product.name}
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <StageBadge status={product.status} />
          <Badge variant="outline">Docs in {facts.docsLanguage}</Badge>
          <Badge variant="outline">{facts.licence}</Badge>
        </div>
        <p className="mt-4 text-small text-fg-secondary">{product.summary}</p>

        <p className="mt-6 eyebrow text-fg-tertiary">First step</p>
        {docs.start.kind === 'command' ? (
          <CodeBlock code={docs.start.value} language="bash" wrap className="mt-2" />
        ) : (
          <p className="mt-2 text-small text-fg">{docs.start.value}</p>
        )}
        {docs.note ? <p className="mt-3 text-caption text-fg-tertiary">{docs.note}</p> : null}

        <TextLink href={siteUrl(docs.id, '/')} arrow className="mt-6 text-small">
          {product.domain}
        </TextLink>
      </div>

      <div className="min-w-0 space-y-8">
        {docs.groups.map((group) => (
          <div key={group.label}>
            <h3 className="eyebrow text-fg-tertiary">{group.label}</h3>
            <ul className="mt-2 divide-y divide-border border-y border-border">
              {group.links.map((link) => (
                <LinkRow key={link.href} link={link} lang={lang} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function DocsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Documentation"
        title="Documentation, where it lives."
        lead="Each product documents itself in its own repository. These are the entry points, with the language each one is written in."
        actions={
          <Button asChild size="lg" data-cta="primary">
            <a href={GITHUB_ORG_URL} {...EXTERNAL}>
              <Github aria-hidden="true" />
              Browse on GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Button>
        }
      />

      <Container className="grid gap-12 py-16 sm:py-20 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16 lg:py-24">
        <OnThisPage
          label="Products"
          items={PRODUCT_DOCS.map((d) => ({
            id: d.id,
            label: PRODUCTS[d.id].shortName,
            icon: <ProductMark product={d.id} size={14} />,
          }))}
        />
        <div className="min-w-0">
          <Callout variant="note" title="JAFARI Docs is planned" className="mb-12">
            A single documentation site for every product is planned and not built yet. Until it
            exists, each repository is the source of truth. Nano and Terminal are documented in
            Russian today.
          </Callout>
          {PRODUCT_DOCS.map((docs) => (
            <ProductDocsSection key={docs.id} docs={docs} />
          ))}
        </div>
      </Container>
    </>
  );
}
