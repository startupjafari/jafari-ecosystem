import { ArrowRight, ArrowUpRight, Code2, ExternalLink, Globe2 } from 'lucide-react';
import { meta, type Copy } from '../content';
import { href, ids, type Locale } from '../routing';
import { Mark } from '../Logo';
import { Code, Section } from '../components';
import { external } from '../layout/Accent';
import { editorial } from '../copy/editorial';
import { NewTab, PageHero, name } from './Editorial';

export function Docs({ locale, t }: { locale: Locale; t: Copy }) {
  const c = editorial[locale];
  return (
    <div className="editorial docs-page">
      <PageHero eyebrow={t.nav.docs} title={t.docs.title} lead={t.docs.lead}>
        <nav className="docs-jump" aria-label={c.docs.jump}>
          {ids.map((id) => (
            <a key={id} href={`#docs-${id}`} data-product={id}>
              <Mark product={id} size={18} />
              {name(id)}
            </a>
          ))}
        </nav>
      </PageHero>

      <Section eyebrow={c.docs.eyebrow} title={t.docs.choose} className="docs-hub">
        <p className="docs-note" data-reveal>
          <Globe2 size={18} aria-hidden="true" />
          <span>{t.docs.sourceLanguage}</span>
        </p>
        <div className="docs-grid">
          {ids.map((id) => {
            const note = c.docs.notes[id];
            const upstream: [string, string][] = [
              [t.docs.first, meta[id].repo + '#readme'],
              [t.docs.api, meta[id].docs],
              [t.docs.troubleshoot, meta[id].repo + '/issues'],
            ];
            return (
              <article
                key={id}
                id={`docs-${id}`}
                className="docs-card"
                data-product={id}
                data-spotlight
                data-reveal
              >
                <header className="docs-card-head">
                  <span className="docs-card-mark">
                    <Mark product={id} size={26} />
                  </span>
                  <h3>JAFARI {name(id)}</h3>
                  <span className="docs-card-release">
                    <span className="stage-pill">{t.products[id].stage}</span>
                    <span className="mono">v{meta[id].version}</span>
                  </span>
                </header>
                <p className="docs-card-summary">{t.products[id].summary}</p>
                {note && <p className="docs-card-note">{note}</p>}
                <div className="docs-quick">
                  <p className="docs-quick-label mono">{c.docs.quickStart}</p>
                  <Code code={meta[id].command} t={t} />
                </div>
                <ul className="docs-links">
                  <li>
                    <a href={href(locale, `products/${id}`) + '#get-started'}>
                      <Code2 size={17} aria-hidden="true" />
                      <span>
                        {t.docs.install}
                        <small>{c.docs.overview}</small>
                      </span>
                      <ArrowRight className="docs-link-icon" size={16} aria-hidden="true" />
                    </a>
                  </li>
                  {upstream.map(([label, url]) => (
                    <li key={label}>
                      <a href={url} {...external}>
                        <ExternalLink size={16} aria-hidden="true" />
                        <span>
                          {label}
                          <small>{t.docs.external}</small>
                        </span>
                        <ArrowUpRight className="docs-link-icon" size={16} aria-hidden="true" />
                        <NewTab c={c} />
                      </a>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
