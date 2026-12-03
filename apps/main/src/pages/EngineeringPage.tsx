import { Button, CodeBlock, Container } from '@jafari/design-system';
import { Reveal } from '@jafari/animations';
import { JafariMark, ProductMark } from '@jafari/icons';
import type { ProductId } from '@jafari/shared-utils';
import { EvidenceList, StatementList } from '../components/EvidenceList';
import { OnThisPage, type TocItem } from '../components/OnThisPage';
import { PageHeader } from '../components/PageHeader';
import { PRACTICES, TECHNOLOGY, VALUES, type Value } from '../data/engineering';

const TOC: readonly TocItem[] = [
  ...VALUES.map((v) => ({ id: v.id, label: v.title })),
  { id: 'practice', label: 'How the work is done' },
  { id: 'technology', label: 'Technology map' },
];

function ValueBlock({ value }: { value: Value }) {
  const titleId = `${value.id}-title`;
  return (
    <article
      id={value.id}
      aria-labelledby={titleId}
      className="grid gap-8 border-t border-border py-12 first:border-t-0 first:pt-0 xl:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] xl:gap-10"
    >
      <header className="xl:sticky xl:top-28 xl:self-start">
        <p className="flex items-center gap-2.5 font-mono text-caption text-fg-tertiary">
          <span aria-hidden="true" className="size-1.5 rounded-[1px] bg-accent" />
          {value.index}
        </p>
        <h3 id={titleId} className="mt-4 text-h3 text-fg">
          {value.title}
        </h3>
        <p className="mt-3 text-fg-secondary">{value.lead}</p>
      </header>
      <div className="min-w-0">
        {value.evidence ? <EvidenceList items={value.evidence} /> : null}
        {value.statements ? <StatementList items={value.statements} /> : null}
        {value.snippets ? (
          <ul className="space-y-6">
            {value.snippets.map((snippet) => (
              <li key={snippet.product}>
                <CodeBlock
                  code={snippet.code}
                  language={snippet.language}
                  filename={snippet.label}
                  wrap
                />
                <p className="mt-2 flex items-start gap-2 text-caption text-fg-tertiary">
                  <ProductMark product={snippet.product} size={12} className="mt-0.5 shrink-0" />
                  {snippet.note}
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}

const TECH_MARK: Partial<Record<string, ProductId>> = {
  charts: 'charts',
  storage: 'storage',
  nano: 'nano',
  terminal: 'terminal',
};

export function EngineeringPage() {
  return (
    <>
      <PageHeader
        eyebrow="Engineering"
        title="How JAFARI builds software."
        lead="Five values, and the evidence behind each one. Every number on this page comes from a product repository and carries its machine, its date and its limits."
        actions={
          <>
            <Button asChild size="lg" data-cta="primary">
              <a href="/#products">Explore products</a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href="/docs">Documentation</a>
            </Button>
          </>
        }
      />

      <Container className="grid gap-12 py-16 sm:py-20 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16 lg:py-24">
        <OnThisPage items={TOC} />

        <div className="min-w-0">
          <section id="values" aria-labelledby="values-title">
            <h2 id="values-title" className="text-h2 text-fg">
              Five values
            </h2>
            <p className="mt-3 max-w-2xl text-lead text-fg-secondary">
              They come from the JAFARI brand book. Here is what each one means in the products
              today, with the evidence linked to its source.
            </p>
            <div className="mt-12">
              {VALUES.map((value) => (
                <ValueBlock key={value.id} value={value} />
              ))}
            </div>
          </section>

          <section
            id="practice"
            aria-labelledby="practice-title"
            className="mt-12 border-t border-border pt-16 sm:mt-16 sm:pt-20"
          >
            <h2 id="practice-title" className="text-h2 text-fg">
              How the work is done
            </h2>
            <p className="mt-3 max-w-2xl text-lead text-fg-secondary">
              Five habits that turn the values into decisions.
            </p>
            <ol className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-2">
              {PRACTICES.map((practice, i) => (
                <Reveal
                  as="li"
                  key={practice.title}
                  className="flex flex-col bg-bg p-6 sm:p-7 md:last:col-span-2"
                >
                  <p className="font-mono text-caption text-fg-tertiary">
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <h3 className="mt-3 text-h4 text-fg">{practice.title}</h3>
                  <p className="mt-2 text-fg-secondary">{practice.body}</p>
                  <p className="mt-4 border-l-2 border-border-strong pl-4 text-small text-fg-secondary">
                    {practice.example}
                  </p>
                </Reveal>
              ))}
            </ol>
          </section>

          <section
            id="technology"
            aria-labelledby="technology-title"
            className="mt-16 border-t border-border pt-16 sm:mt-20 sm:pt-20"
          >
            <h2 id="technology-title" className="text-h2 text-fg">
              Technology map
            </h2>
            <p className="mt-3 max-w-2xl text-lead text-fg-secondary">
              What each product is built with, from its repository. Nothing here is shared at
              runtime; each product chooses its own stack.
            </p>
            <div className="mt-10 border-b border-border">
              {TECHNOLOGY.map((entry) => {
                const mark = TECH_MARK[entry.id];
                return (
                  <div
                    key={entry.id}
                    className="grid gap-5 border-t border-border py-7 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8"
                  >
                    <h3 className="flex min-h-6 items-center gap-2.5 self-start text-body font-semibold text-fg">
                      {mark ? (
                        <ProductMark product={mark} size={18} />
                      ) : (
                        <JafariMark size={18} className="text-fg-secondary" />
                      )}
                      {entry.name}
                    </h3>
                    <dl className="grid gap-3">
                      {entry.groups.map((group) => (
                        <div
                          key={group.label}
                          className="grid gap-2 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-4"
                        >
                          <dt className="eyebrow pt-1 text-fg-tertiary">{group.label}</dt>
                          <dd>
                            <ul className="flex flex-wrap gap-1.5">
                              {group.items.map((item) => (
                                <li
                                  key={item}
                                  className="inline-flex min-h-6 items-center rounded-sm border border-border bg-bg-subtle px-2 font-mono text-[12px] text-fg-secondary"
                                >
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </Container>
    </>
  );
}
