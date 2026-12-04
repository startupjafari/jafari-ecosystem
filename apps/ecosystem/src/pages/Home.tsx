import { useState } from 'react';
import { ArrowUpRight, Code2, Layers, ShieldCheck } from 'lucide-react';
import { meta, type Copy } from '../content';
import { href, ids, type Locale, type ProductId } from '../routing';
import { Logo, Mark } from '../Logo';
import { MiniGraphic } from '../demos';
import { Accordion, Section } from '../components';
import { Accent } from '../layout/Accent';
export function EcosystemVisual({ locale, t }: { locale: Locale; t: Copy }) {
  const [selected, setSelected] = useState<ProductId>('charts');
  return (
    <div className="ecosystem-visual">
      <div className="ecosystem-map">
        <div className="orbit-grid" aria-hidden="true" />
        <svg className="connection-map" viewBox="0 0 500 350" aria-hidden="true">
          <path d="M100 80H250V175M400 80H250V175M100 270H250V175M400 270H250V175" />
          <path
            key={selected}
            className="active-path"
            data-selected={selected}
            d={
              selected === 'charts'
                ? 'M250 175V80H100'
                : selected === 'storage'
                  ? 'M250 175V80H400'
                  : selected === 'nano'
                    ? 'M250 175V270H100'
                    : 'M250 175V270H400'
            }
          />
        </svg>
        <div className="ecosystem-core" aria-hidden="true">
          <Mark size={74} />
          <span className="core-glow" />
        </div>
        <div className="orbit-products" role="group" aria-label={t.home.select}>
          {ids.map((id) => (
            <button
              key={id}
              data-product={id}
              className={`orbit-product orbit-${id}`}
              aria-pressed={selected === id}
              onClick={() => setSelected(id)}
            >
              <span className="orbit-symbol">
                <Mark product={id} size={36} />
              </span>
              <span>{id[0]!.toUpperCase() + id.slice(1)}</span>
            </button>
          ))}
        </div>
      </div>
      <Accent product={selected} className="ecosystem-preview">
        <div key={selected} className="preview-content">
          <div className="preview-title">
            <span className="product-label">
              <Mark product={selected} size={19} />
              {selected[0]!.toUpperCase() + selected.slice(1)}
            </span>
            <span className="stage-pill">{t.products[selected].stage}</span>
          </div>
          <p>{t.products[selected].summary}</p>
          <a className="text-link" href={href(locale, `products/${selected}`)}>
            {t.home.detail}
            <ArrowUpRight size={16} />
          </a>
          <div className="preview-wave">
            <MiniGraphic product={selected} />
          </div>
        </div>
      </Accent>
    </div>
  );
}
export function ProductCards({ locale, t }: { locale: Locale; t: Copy }) {
  return (
    <div className="product-grid">
      {ids.map((id) => (
        <Accent key={id} product={id} className={`product-card product-card-${id}`}>
          <article data-reveal>
            <a href={href(locale, `products/${id}`)} className="product-card-link">
              <div className="card-top">
                <span className="product-label">
                  <Mark product={id} size={30} />
                  <span>JAFARI {id[0]!.toUpperCase() + id.slice(1)}</span>
                </span>
                <span className="card-open">
                  <ArrowUpRight size={22} />
                </span>
              </div>
              <MiniGraphic product={id} />
              <div className="card-copy">
                <p className="eyebrow">{t.products[id].category}</p>
                <h3>{t.products[id].headline}</h3>
                <p>{t.products[id].summary}</p>
                <div className="card-meta">
                  <span className="stage-pill">{t.products[id].stage}</span>
                  <span className="mono">v{meta[id].version}</span>
                </div>
              </div>
            </a>
          </article>
        </Accent>
      ))}
    </div>
  );
}
export function Home({ locale, t }: { locale: Locale; t: Copy }) {
  return (
    <>
      <section className="home-hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="tiny-square" />
              {t.home.eyebrow}
            </p>
            <h1>
              {t.home.headline[0]}
              <span>{t.home.headline[1]}</span>
            </h1>
            <p className="hero-lead">{t.home.lead}</p>
            <div className="hero-actions">
              <a className="button" href="#products">
                {t.home.explore}
              </a>
              <a className="button secondary" href={href(locale, 'engineering')}>
                {t.nav.engineering}
              </a>
            </div>
            <div className="hero-proof">
              <span className="proof-marks">
                {ids.map((id) => (
                  <Mark product={id} size={21} key={id} />
                ))}
              </span>
              <span>{t.home.manifesto}</span>
            </div>
          </div>
          <EcosystemVisual locale={locale} t={t} />
        </div>
      </section>
      <div className="container stats-strip">
        {t.home.stats.map(([n, label]) => (
          <div key={n}>
            <strong>{n}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <Section
        id="products"
        eyebrow="JAFARI ECOSYSTEM"
        title={t.home.productTitle}
        lead={t.home.productLead}
      >
        <ProductCards locale={locale} t={t} />
      </Section>
      <Section className="principles-section" title={t.home.principleTitle}>
        <div className="principle-grid">
          {t.home.principles.map(([title, body], i) => (
            <article data-reveal key={title}>
              <span className="principle-icon">
                {i === 0 ? <ShieldCheck /> : i === 1 ? <Code2 /> : <Layers />}
              </span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <a className="text-link" href={href(locale, 'engineering')}>
          {t.nav.engineering}
          <ArrowUpRight size={16} />
        </a>
      </Section>
      <Section title={t.home.architecture} lead={t.home.architectureLead}>
        <div className="architecture-root">
          <Logo size={33} />
          <span>{t.nav.products}</span>
        </div>
        <div className="architecture-products">
          {ids.map((id) => (
            <a key={id} href={href(locale, `products/${id}`)}>
              <Mark product={id} size={28} />
              <strong>{id[0]!.toUpperCase() + id.slice(1)}</strong>
              <span>{t.products[id].stage}</span>
            </a>
          ))}
        </div>
        <Accordion title={t.home.planned}>
          <p>{t.home.plannedLead}</p>
          <div className="planned-services">
            <span>JAFARI Account</span>
            <span>JAFARI Docs</span>
            <span>JAFARI Status</span>
          </div>
        </Accordion>
      </Section>
      <section className="about-band">
        <div className="container">
          <div>
            <p className="eyebrow">JAFARI</p>
            <h2>{t.home.aboutTitle}</h2>
          </div>
          <div>
            <p className="lead">{t.home.aboutLead}</p>
            <a href={href(locale, 'about')} className="text-link">
              {t.nav.about}
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </section>
      <Closing locale={locale} t={t} />
    </>
  );
}
export function Closing({ locale, t }: { locale: Locale; t: Copy }) {
  return (
    <section className="closing">
      <div className="container closing-panel">
        <div className="closing-mark" aria-hidden="true">
          <Mark size={180} />
        </div>
        <div className="closing-content">
          <p className="eyebrow">JAFARI ECOSYSTEM</p>
          <h2>{t.home.closing}</h2>
          <p className="lead">{t.home.closingLead}</p>
          <div className="closing-products">
            {ids.map((id) => (
              <a key={id} href={href(locale, `products/${id}`)}>
                <Mark product={id} size={23} />
                {id[0]!.toUpperCase() + id.slice(1)}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
