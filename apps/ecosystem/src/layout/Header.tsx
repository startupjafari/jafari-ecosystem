import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import type { Copy } from '../content';
import { href, ids, type Locale, type ProductId } from '../routing';
import { Logo, Mark } from '../Logo';
import { LanguagePicker, ThemePicker } from './pickers';
export function Header({ locale, page, t }: { locale: Locale; page: string; t: Copy }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const nav = [
    ['#products', t.nav.products],
    ['engineering', t.nav.engineering],
    ['docs', t.nav.docs],
    ['about', t.nav.about],
  ];
  const product = page.startsWith('products/') ? (page.split('/')[1] as ProductId) : undefined;
  const target = (p: string) => (p.startsWith('#') ? href(locale) + p : href(locale, p));
  useEffect(() => {
    const mq = matchMedia('(min-width: 1000px)');
    const close = () => {
      if (mq.matches) {
        dialog.current?.close();
        setOpen(false);
      }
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
          <a className="brand-link" href={href(locale)} aria-label={t.nav.home}>
            <Logo />
            {product && (
              <span className="header-product" data-product={product}>
                / {product[0]!.toUpperCase() + product.slice(1)}
              </span>
            )}
          </a>
          <nav className="desktop-nav" aria-label={t.nav.menu}>
            {nav.map(([p, label]) => (
              <a key={p} href={target(p!)} aria-current={p === page ? 'page' : undefined}>
                {label}
              </a>
            ))}
          </nav>
          <div className="header-controls">
            <LanguagePicker locale={locale} page={page} t={t} />
            <ThemePicker t={t} />
            <a
              className="header-cta button"
              href={product ? '#get-started' : href(locale) + '#products'}
            >
              {product ? t.ui.start : t.nav.start}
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
              <Menu size={21} />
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
            <Logo />
          </span>
          <button
            className="icon-button"
            aria-label={t.nav.close}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <nav aria-label={t.nav.menu}>
          {nav.map(([p, label]) => (
            <a key={p} href={target(p!)}>
              {label}
              <ArrowUpRight size={18} />
            </a>
          ))}
        </nav>
        <div className="mobile-product-links">
          {ids.map((id) => (
            <a href={href(locale, `products/${id}`)} key={id}>
              <Mark product={id} />
              {id[0]!.toUpperCase() + id.slice(1)}
            </a>
          ))}
        </div>
        <LanguagePicker locale={locale} page={page} t={t} />
      </dialog>
    </>
  );
}
