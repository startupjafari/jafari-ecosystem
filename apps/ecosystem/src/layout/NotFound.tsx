import type { CSSProperties } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Copy } from '../content';
import { href, ids, type Locale } from '../routing';
import { Mark } from '../Logo';
import { SplitText } from '../motion';

/** The 404 page body: the J draws itself on a construction grid, the headline rises. */
export function NotFound({ locale, t }: { locale: Locale; t: Copy }) {
  return (
    <section className="not-found">
      <div className="not-found-art grid-texture" aria-hidden="true">
        <Mark size={200} />
      </div>
      <div className="container not-found-inner">
        <p className="eyebrow not-found-code" data-vt="hero">
          <span className="mono">404</span>
        </p>
        <SplitText as="h1" text={t.ui.notFound} />
        <p className="lead" data-reveal style={{ '--reveal-delay': '160ms' } as CSSProperties}>
          {t.ui.notFoundLead}
        </p>
        <div className="not-found-actions">
          <a className="button" href={href(locale)} data-magnetic>
            <ArrowLeft size={16} aria-hidden="true" />
            {t.ui.back}
          </a>
        </div>
        <nav className="closing-products" aria-label={t.ui.allProducts} data-reveal-stagger>
          {ids.map((id) => (
            <a key={id} href={href(locale, `products/${id}`)} data-product={id} data-spotlight>
              <Mark product={id} size={22} />
              {id[0]!.toUpperCase() + id.slice(1)}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
