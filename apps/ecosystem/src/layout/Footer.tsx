import { ExternalLink } from 'lucide-react';
import type { Copy } from '../content';
import { href, ids, type Locale } from '../routing';
import { Logo } from '../Logo';
import { external, org } from './Accent';
export function Footer({ locale, t }: { locale: Locale; t: Copy }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <a href={href(locale)} aria-label={t.nav.home}>
              <Logo size={32} />
            </a>
            <p>{t.home.manifesto}</p>
          </div>
          <nav aria-label={t.nav.products}>
            {ids.map((id) => (
              <a key={id} href={href(locale, `products/${id}`)}>
                {id[0]!.toUpperCase() + id.slice(1)}
              </a>
            ))}
          </nav>
          <nav aria-label={t.nav.about}>
            {[
              ['about', t.nav.about],
              ['engineering', t.nav.engineering],
              ['docs', t.nav.docs],
            ].map(([p, label]) => (
              <a key={p} href={href(locale, p)}>
                {label}
              </a>
            ))}
            <a href={org} {...external}>
              GitHub <ExternalLink size={12} />
            </a>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© 2026 JAFARI</span>
          <div>
            <a href={href(locale, 'privacy')}>{t.ui.privacy}</a>
            <a href={href(locale, 'terms')}>{t.ui.terms}</a>
          </div>
          <span className="mono">RU / KZ / EN</span>
        </div>
      </div>
    </footer>
  );
}
