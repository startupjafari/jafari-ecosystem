import { BookOpen, ExternalLink, GitBranch } from 'lucide-react';
import { meta, type Copy } from '../content';
import { href, ids, type Locale, type ProductId } from '../routing';
import { Mark } from '../Logo';
import { Demo } from '../demos';
import { Accordion, Code, Section } from '../components';
import { Accent, external } from '../layout/Accent';
export function ProductPage({
  product: id,
  locale,
  t,
}: {
  product: ProductId;
  locale: Locale;
  t: Copy;
}) {
  const p = t.products[id],
    m = meta[id];
  return (
    <Accent product={id}>
      <section className="product-hero">
        <div className="container">
          <a className="back-link" href={href(locale)}>
            {t.ui.back}
          </a>
          <div className="product-hero-grid">
            <div className="hero-copy">
              <p className="product-label product-heading">
                <Mark product={id} size={32} />
                JAFARI {id[0]!.toUpperCase() + id.slice(1)}
              </p>
              <div className="release-line">
                <span className="stage-pill">{p.stage}</span>
                <span className="mono">v{m.version}</span>
              </div>
              <h1>{p.headline}</h1>
              <p className="hero-lead">{p.summary}</p>
              <p className="availability">{p.availability}</p>
              <div className="hero-actions">
                <a className="button" href="#get-started">
                  {t.ui.start}
                </a>
                <a className="button secondary" href={m.repo} {...external}>
                  <GitBranch size={17} />
                  {t.ui.openSource}
                </a>
              </div>
            </div>
            <div id="demo" className="product-demo-frame">
              <div className="demo-frame-label">
                <span className="tiny-square" />
                {t.ui.demo}
                <span>{t.ui.sample}</span>
              </div>
              <Demo product={id} t={t} locale={locale} />
            </div>
          </div>
          <div className="product-section-links">
            <a href="#features">{t.ui.features}</a>
            <a href="#workflow">{t.ui.workflow}</a>
            <a href="#technical">{t.ui.details}</a>
            <a href="#get-started">{t.ui.start}</a>
          </div>
        </div>
      </section>
      <Section id="features" eyebrow={p.category} title={t.ui.features}>
        <div className="feature-grid">
          {p.features.map(([title, body], i) => (
            <article key={title} data-reveal>
              <span className="feature-number">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </Section>
      <Section id="workflow" title={t.ui.workflow} className="workflow-section">
        <div className="workflow-grid">
          {p.steps.map(([title, body], i) => (
            <article key={title}>
              <span className="step-number">{i + 1}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </Section>
      <Section id="technical" title={t.ui.details}>
        <div className="technical-grid">
          <dl>
            <div>
              <dt>{t.ui.version}</dt>
              <dd>{m.version}</dd>
            </div>
            <div>
              <dt>{t.ui.licence}</dt>
              <dd>{m.licence || t.ui.undecided}</dd>
            </div>
            <div>
              <dt>{t.nav.products}</dt>
              <dd>{m.tech}</dd>
            </div>
          </dl>
          <div>
            <Accordion title={t.ui.requirements}>
              <p>{p.requirements}</p>
            </Accordion>
            <Accordion title={t.ui.readDocs}>
              <p>{t.docs.sourceLanguage}</p>
              <a href={m.docs} {...external} className="text-link">
                {t.ui.readDocs}
                <ExternalLink size={14} />
              </a>
            </Accordion>
          </div>
        </div>
      </Section>
      <Section id="get-started" eyebrow={t.ui.start} title={p.start}>
        <div className="start-grid">
          <div>
            <p className="lead">{p.requirements}</p>
            <a className="button secondary" href={m.docs} {...external}>
              <BookOpen size={17} />
              {t.ui.readDocs}
            </a>
          </div>
          <Code code={m.command} t={t} />
        </div>
      </Section>
      <section className="product-next">
        <div className="container">
          <h2>{t.ui.allProducts}</h2>
          <div className="closing-products">
            {ids
              .filter((x) => x !== id)
              .map((x) => (
                <a key={x} href={href(locale, `products/${x}`)}>
                  <Mark product={x} />
                  {x[0]!.toUpperCase() + x.slice(1)}
                </a>
              ))}
          </div>
        </div>
      </section>
    </Accent>
  );
}
