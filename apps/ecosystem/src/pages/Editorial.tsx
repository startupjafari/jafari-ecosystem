import { ArrowUpRight, Code2, ExternalLink, Globe2 } from 'lucide-react';
import { meta, type Copy } from '../content';
import { href, ids, type Locale } from '../routing';
import { Mark } from '../Logo';
import { Section } from '../components';
import { Accent, external, org } from '../layout/Accent';
export function PageHero({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: string;
  lead: string;
}) {
  return (
    <section className="page-hero">
      <div className="container">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="hero-lead">{lead}</p>
        <div className="page-hero-mark" aria-hidden="true">
          <Mark size={220} />
        </div>
      </div>
    </section>
  );
}
export function About({ locale, t }: { locale: Locale; t: Copy }) {
  return (
    <>
      <PageHero eyebrow={t.nav.about} title={t.about.title} lead={t.about.lead} />
      <Section title={t.about.authorTitle}>
        <div className="author-grid">
          <div className="author-card">
            <div className="author-monogram" aria-hidden="true">
              MJ
            </div>
            <h3>{t.about.author}</h3>
            <a className="text-link" href={org} {...external}>
              startupjafari <ExternalLink size={14} />
            </a>
          </div>
          <div>
            <p className="lead">{t.about.body}</p>
            <h3>{t.about.approach}</h3>
            <p>{t.about.approachBody}</p>
          </div>
        </div>
      </Section>
      <Section title={t.about.facts}>
        <div className="product-facts">
          {ids.map((id) => (
            <a key={id} href={href(locale, `products/${id}`)}>
              <Mark product={id} size={32} />
              <h3>{id[0]!.toUpperCase() + id.slice(1)}</h3>
              <p>
                {t.products[id].stage} · v{meta[id].version}
              </p>
              <span>{t.products[id].category}</span>
            </a>
          ))}
        </div>
      </Section>
      <Section title={t.about.contact} lead={t.about.contactBody}>
        <div className="closing-products">
          {ids.map((id) => (
            <a key={id} href={meta[id].repo + '/issues'} {...external}>
              <Mark product={id} size={23} />
              {id[0]!.toUpperCase() + id.slice(1)}
              <ExternalLink size={13} />
            </a>
          ))}
        </div>
      </Section>
    </>
  );
}
export function Engineering({ t }: { t: Copy }) {
  return (
    <>
      <PageHero eyebrow={t.nav.engineering} title={t.engineering.title} lead={t.engineering.lead} />
      <Section title={t.home.principleTitle}>
        <div className="engineering-principles">
          {t.engineering.principles.map(([title, body], i) => (
            <article key={title}>
              <span className="mono">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </Section>
      <Section
        title={t.engineering.evidence}
        lead={t.engineering.evidenceLead}
        className="evidence-section"
      >
        <div className="evidence-grid">
          {t.engineering.benchmarks.map(([value, label, note], i) => (
            <article key={value}>
              <strong>{value}</strong>
              <h3>{label}</h3>
              <p>{note}</p>
              <a
                className="text-link"
                href={
                  i === 0
                    ? meta.charts.repo + '/blob/main/benchmarks/size.json'
                    : i === 1
                      ? meta.terminal.repo +
                        '/blob/main/docs/testing/benchmarks/2026-11-30-phase3-ssh.md'
                      : meta.nano.repo + '/blob/main/docs/REPORT.md'
                }
                {...external}
              >
                {t.ui.openSource}
                <ExternalLink size={13} />
              </a>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}
export function Docs({ locale, t }: { locale: Locale; t: Copy }) {
  return (
    <>
      <PageHero eyebrow={t.nav.docs} title={t.docs.title} lead={t.docs.lead} />
      <Section title={t.docs.choose}>
        <p className="docs-language-note">
          <Globe2 size={20} />
          {t.docs.sourceLanguage}
        </p>
        <div className="docs-products">
          {ids.map((id) => (
            <Accent key={id} product={id} className="docs-product">
              <div>
                <span className="product-label">
                  <Mark product={id} size={30} />
                  <h3>JAFARI {id[0]!.toUpperCase() + id.slice(1)}</h3>
                </span>
                <p>{t.products[id].summary}</p>
                <span className="stage-pill">{t.products[id].stage}</span>
                <a className="text-link" href={href(locale, `products/${id}`)}>
                  {t.ui.demo}
                  <ArrowUpRight size={14} />
                </a>
              </div>
              <nav aria-label={`JAFARI ${id}`}>
                <a href={href(locale, `products/${id}`) + '#get-started'}>
                  <span>{t.docs.install}</span>
                  <Code2 size={18} />
                </a>
                <a href={meta[id].repo + '#readme'} {...external}>
                  <span>
                    {t.docs.first}
                    <small>{t.docs.external}</small>
                  </span>
                  <ExternalLink size={15} />
                </a>
                <a href={meta[id].docs} {...external}>
                  <span>
                    {t.docs.api}
                    <small>{t.docs.external}</small>
                  </span>
                  <ExternalLink size={15} />
                </a>
                <a href={meta[id].repo + '/issues'} {...external}>
                  <span>
                    {t.docs.troubleshoot}
                    <small>{t.docs.external}</small>
                  </span>
                  <ExternalLink size={15} />
                </a>
              </nav>
            </Accent>
          ))}
        </div>
      </Section>
    </>
  );
}
export function Legal({ kind, t }: { kind: 'privacy' | 'terms'; t: Copy }) {
  return (
    <>
      <PageHero
        eyebrow={kind === 'privacy' ? t.ui.privacy : t.ui.terms}
        title={kind === 'privacy' ? t.legal.privacyTitle : t.legal.termsTitle}
        lead={kind === 'privacy' ? t.legal.privacyLead : t.legal.termsLead}
      />
      <div className="container legal-content">
        <p className="fine">{t.ui.updated}</p>
        {t.legal[kind].map(([title, body]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
        <a className="text-link" href={`${org}/jafari-ecosystem/issues`} {...external}>
          {t.ui.support}
          <ExternalLink size={15} />
        </a>
      </div>
    </>
  );
}
export function NotFound({ locale, t }: { locale: Locale; t: Copy }) {
  return (
    <section className="container not-found">
      <Mark size={70} />
      <h1>{t.ui.notFound}</h1>
      <p>{t.ui.notFoundLead}</p>
      <a className="button" href={href(locale)}>
        {t.ui.back}
      </a>
    </section>
  );
}
