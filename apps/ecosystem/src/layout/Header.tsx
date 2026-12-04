import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import type { Copy } from '../content';
import { href, ids, type Locale, type ProductId } from '../routing';
import { Logo, Mark } from '../Logo';
import { shell } from '../copy/shell';
import { LanguagePicker, ThemePicker } from './pickers';

const productName = (id: ProductId) => id[0]!.toUpperCase() + id.slice(1);

/** Moves the hover pill of the desktop navigation to the link under the pointer or focus. */
function useNavIndicator() {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = nav.current;
    if (!el) return;
    const pill = el.querySelector<HTMLElement>('.nav-pill');
    if (!pill) return;
    const show = (link: HTMLElement) => {
      const first = !el.hasAttribute('data-pill');
      if (first) pill.style.transition = 'none';
      el.style.setProperty('--pill-x', `${link.offsetLeft}px`);
      el.style.setProperty('--pill-w', `${link.offsetWidth}px`);
      el.setAttribute('data-pill', '');
      if (first) {
        void pill.offsetWidth;
        pill.style.transition = '';
      }
    };
    const hide = () => el.removeAttribute('data-pill');
    const over = (e: Event) => {
      const link = (e.target as Element).closest<HTMLElement>('a');
      if (link && el.contains(link)) show(link);
    };
    const out = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node)) hide();
    };
    el.addEventListener('pointerover', over);
    el.addEventListener('focusin', over);
    el.addEventListener('pointerleave', hide);
    el.addEventListener('focusout', out);
    return () => {
      el.removeEventListener('pointerover', over);
      el.removeEventListener('focusin', over);
      el.removeEventListener('pointerleave', hide);
      el.removeEventListener('focusout', out);
    };
  }, []);
  return nav;
}

export function Header({ locale, page, t }: { locale: Locale; page: string; t: Copy }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const nav = useNavIndicator();
  const s = shell[locale];
  const product = page.startsWith('products/') ? (page.split('/')[1] as ProductId) : undefined;
  const items = [
    ['#products', t.nav.products],
    ['engineering', t.nav.engineering],
    ['docs', t.nav.docs],
    ['about', t.nav.about],
  ] as const;
  const target = (p: string) => (p.startsWith('#') ? href(locale) + p : href(locale, p));
  // The products link marks the section a product page belongs to (not the current page).
  const active = (p: string) => p === page || (p === '#products' && !!product);
  useEffect(() => {
    const mq = matchMedia('(min-width: 1000px)');
    const close = () => {
      if (mq.matches) dialog.current?.close();
    };
    mq.addEventListener('change', close);
    return () => mq.removeEventListener('change', close);
  }, []);
  return (
    <>
      <a className="skip-link" href="#main-content">
        {t.nav.skip}
      </a>
      <header className="site-header">
        <div className="header-inner">
          <div className="header-start">
            <a className="brand-link" href={href(locale)} aria-label={t.nav.home}>
              <Logo size={24} />
            </a>
            {product && (
              <span className="header-product" data-product={product}>
                <Mark product={product} size={16} />
                {productName(product)}
              </span>
            )}
          </div>
          <nav className="desktop-nav" aria-label={s.mainNav} ref={nav}>
            <span className="nav-pill" aria-hidden="true" />
            {items.map(([p, label]) => (
              <a
                key={p}
                href={target(p)}
                aria-current={p === page ? 'page' : undefined}
                data-active={active(p) || undefined}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="header-controls">
            <LanguagePicker locale={locale} page={page} t={t} />
            <ThemePicker t={t} />
            <a
              className="header-cta button"
              data-magnetic
              href={product ? '#get-started' : href(locale) + '#products'}
            >
              {product ? t.ui.start : t.nav.start}
              <ArrowRight size={15} aria-hidden="true" />
            </a>
            <button
              className="menu-trigger icon-button"
              aria-label={t.nav.menu}
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={() => {
                dialog.current?.showModal();
                setOpen(true);
              }}
            >
              <span className="menu-icon" aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
      </header>
      <dialog
        ref={dialog}
        className="mobile-dialog"
        aria-labelledby="mobile-menu-title"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="mobile-dialog-head">
          <span id="mobile-menu-title">
            <Logo size={24} />
          </span>
          <button
            className="icon-button"
            aria-label={t.nav.close}
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <nav className="mobile-nav" aria-label={s.mainNav}>
          {items.map(([p, label], i) => (
            <a
              key={p}
              href={target(p)}
              className="mobile-item"
              style={{ '--i': i } as CSSProperties}
              aria-current={p === page ? 'page' : undefined}
              onClick={() => p.startsWith('#') && dialog.current?.close()}
            >
              {label}
              <ArrowUpRight size={20} aria-hidden="true" />
            </a>
          ))}
        </nav>
        <div className="mobile-product-links">
          {ids.map((id, i) => (
            <a
              href={href(locale, `products/${id}`)}
              key={id}
              data-product={id}
              className="mobile-item"
              style={{ '--i': i + items.length } as CSSProperties}
              aria-current={id === product ? 'page' : undefined}
            >
              <Mark product={id} size={22} />
              <span>
                {productName(id)}
                <small>{t.products[id].stage}</small>
              </span>
            </a>
          ))}
        </div>
        <div
          className="mobile-preferences mobile-item"
          style={{ '--i': items.length + ids.length } as CSSProperties}
        >
          <p className="eyebrow">{s.preferences}</p>
          <div>
            <LanguagePicker locale={locale} page={page} t={t} />
            <ThemePicker t={t} />
          </div>
        </div>
      </dialog>
    </>
  );
}
