import type { CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { MARKS } from '../../../../packages/icons/src/geometry';
import { meta, type Copy } from '../content';
import { href, ids, langTag, languageNames, locales, type Locale } from '../routing';
import { Logo, Mark } from '../Logo';
import { shell } from '../copy/shell';
import { external, org } from './Accent';

const name = (id: string) => id[0]!.toUpperCase() + id.slice(1);

/** The parent J drawn as a construction line (stroke only); it draws itself once on reveal. */
function ConstructionMark() {
  const m = MARKS.jafari;
  return (
    <svg className="footer-mark" viewBox="0 0 24 24" aria-hidden="true" data-reveal="draw">
      <path d={m.path} pathLength={1} />
      <path
        className="footer-mark-module"
        d={m.module}
        pathLength={1}
        style={{ '--i': 2 } as CSSProperties}
      />
    </svg>
  );
}

export function Footer({ locale, page, t }: { locale: Locale; page: string; t: Copy }) {
  const s = shell[locale];
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top" data-reveal-stagger>
          <div className="footer-brand">
            <a href={href(locale)} aria-label={t.nav.home} className="footer-logo">
              <Logo size={30} />
            </a>
            <p>{t.home.manifesto}</p>
          </div>
          <nav aria-label={t.nav.products} className="footer-col">
            <p className="footer-title">{t.nav.products}</p>
            {ids.map((id) => (
              <a key={id} href={href(locale, `products/${id}`)} data-product={id}>
                <Mark product={id} size={16} />
                {name(id)}
                <span className="mono">v{meta[id].version}</span>
              </a>
            ))}
          </nav>
          <nav aria-label="JAFARI" className="footer-col">
            <p className="footer-title">JAFARI</p>
            {(
              [
                ['about', t.nav.about],
                ['engineering', t.nav.engineering],
                ['docs', t.nav.docs],
              ] as const
            ).map(([p, label]) => (
              <a key={p} href={href(locale, p)} aria-current={p === page ? 'page' : undefined}>
                {label}
              </a>
            ))}
            <a href={org} {...external}>
              GitHub <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </nav>
          <nav aria-label={t.nav.language} className="footer-col">
            <p className="footer-title">{t.nav.language}</p>
            {locales.map((l) => (
              <a
                key={l}
                href={href(l, page)}
                hrefLang={langTag[l]}
                lang={langTag[l]}
                aria-current={l === locale ? 'true' : undefined}
              >
                <span className="mono footer-locale">{l.toUpperCase()}</span>
                {languageNames[l]}
              </a>
            ))}
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Mehman Jafari</span>
          <nav aria-label={s.legal}>
            <a
              href={href(locale, 'privacy')}
              aria-current={page === 'privacy' ? 'page' : undefined}
            >
              {t.ui.privacy}
            </a>
            <a href={href(locale, 'terms')} aria-current={page === 'terms' ? 'page' : undefined}>
              {t.ui.terms}
            </a>
          </nav>
        </div>
      </div>
      <ConstructionMark />
    </footer>
  );
}
