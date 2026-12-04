import { type CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import { meta, type Copy } from '../content';
import { href, ids, type Locale } from '../routing';
import { Mark } from '../Logo';
import { Section } from '../components';
import { external, org } from '../layout/Accent';
import { editorial } from '../copy/editorial';
import { NewTab, PageHero, delay, name, pad } from './Editorial';

/** A small path-and-module drawing for the large bento cell; draws itself when revealed. */
function ModuleDiagram() {
  return (
    <svg className="about-diagram" viewBox="0 0 240 120" aria-hidden="true" data-reveal="draw">
      <path d="M8 96H72V40H136V72H200" pathLength={1} />
      {(['charts', 'storage', 'nano', 'terminal'] as const).map((id, i) => {
        const [x, y] = (
          [
            [72, 96],
            [72, 40],
            [136, 72],
            [200, 72],
          ] as const
        )[i]!;
        return (
          <rect
            key={id}
            className="about-diagram-module"
            data-product={id}
            x={x - 7}
            y={y - 7}
            width={14}
            height={14}
            rx={3}
            style={{ '--i': i } as CSSProperties}
          />
        );
      })}
    </svg>
  );
}

export function About({ locale, t }: { locale: Locale; t: Copy }) {
  const c = editorial[locale];
  return (
    <div className="editorial about-page">
      <PageHero eyebrow={t.nav.about} title={t.about.title} lead={t.about.lead} />

      <Section eyebrow={c.about.storyEyebrow} title={t.about.authorTitle} className="about-story">
        <div className="about-story-grid">
          <aside className="about-author" data-reveal="scale" data-spotlight>
            <div className="about-monogram" aria-hidden="true">
              <span>MJ</span>
              <i />
            </div>
            <p className="about-author-name">{t.about.author}</p>
            <p className="about-author-role mono">{c.about.role}</p>
            <a className="text-link" href={org} {...external}>
              github.com/startupjafari
              <ArrowUpRight size={15} aria-hidden="true" />
              <NewTab c={c} />
            </a>
          </aside>
          <div className="about-story-body">
            <p className="about-statement" data-reveal>
              {t.about.body}
            </p>
            <p className="about-manifesto" data-reveal="mask" style={delay(80)}>
              {t.home.manifesto}
            </p>
            <div className="about-approach" data-reveal style={delay(120)}>
              <h3>{t.about.approach}</h3>
              <p>{t.about.approachBody}</p>
            </div>
          </div>
        </div>
      </Section>

      <Section eyebrow={c.about.valuesEyebrow} title={c.about.valuesTitle} className="about-values">
        <ul className="about-bento" data-reveal-stagger>
          {t.home.principles.map(([title, body], i) => (
            <li key={title} className="bento-cell" data-spotlight>
              <span className="bento-index mono" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <h3>{title}</h3>
              <p>{body}</p>
              {i === 0 && <ModuleDiagram />}
            </li>
          ))}
        </ul>
      </Section>

      <Section eyebrow={c.about.familyEyebrow} title={t.about.facts} className="about-family">
        <div className="ecosystem-hairline" aria-hidden="true" />
        <ul className="family-grid" data-reveal-stagger>
          {ids.map((id) => (
            <li key={id}>
              <a
                className="family-card"
                href={href(locale, `products/${id}`)}
                data-product={id}
                data-spotlight
              >
                <span className="family-top">
                  <span className="family-mark">
                    <Mark product={id} size={30} />
                  </span>
                  <ArrowRight className="family-arrow" size={18} aria-hidden="true" />
                </span>
                <h3>JAFARI {name(id)}</h3>
                <span className="family-category mono">{t.products[id].category}</span>
                <span className="family-summary">{t.products[id].summary}</span>
                <span className="family-meta">
                  <span className="stage-pill">{t.products[id].stage}</span>
                  <span className="mono">v{meta[id].version}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        eyebrow={c.about.contactEyebrow}
        title={t.about.contact}
        lead={t.about.contactBody}
        className="about-contact"
      >
        <ul className="closing-products about-issues" data-reveal-stagger>
          {ids.map((id) => (
            <li key={id}>
              <a href={meta[id].repo + '/issues'} data-product={id} data-spotlight {...external}>
                <Mark product={id} size={22} />
                {name(id)}
                <ExternalLink size={13} aria-hidden="true" />
                <NewTab c={c} />
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
