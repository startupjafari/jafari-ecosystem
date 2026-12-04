import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Globe2, X } from 'lucide-react';
import { meta, type Copy } from '../content';
import { href, ids, languageNames, locales, type Locale, type ProductId } from '../routing';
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

type Menu = 'products' | 'prefs' | null;
const noSubscribe = () => () => {};

/** Pointer-following highlight inside a menu card (CSS reads --mx / --my). */
function spotlight(e: PointerEvent<HTMLElement>) {
  const card = (e.target as Element).closest<HTMLElement>('.mega-card');
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${e.clientX - r.left}px`);
  card.style.setProperty('--my', `${e.clientY - r.top}px`);
}

function saveLanguage(next: Locale) {
  try {
    localStorage.setItem('jafari-language', next);
  } catch {
    /* Browser storage can be unavailable; navigation still works. */
  }
}

export function Header({ locale, page, t }: { locale: Locale; page: string; t: Copy }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const productsTrigger = useRef<HTMLAnchorElement>(null);
  const prefsTrigger = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<Menu>(null);
  // True only after hydration: the products link becomes a menu button only when JS runs.
  const ready = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const [scrolled, setScrolled] = useState(false);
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
      else setMenu(null);
    };
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    mq.addEventListener('change', close);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      mq.removeEventListener('change', close);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // An open menu closes on Escape (focus returns to its trigger) and on a click outside the bar.
  useEffect(() => {
    if (!menu) return;
    const trigger = menu === 'products' ? productsTrigger : prefsTrigger;
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenu(null);
      trigger.current?.focus();
    };
    const down = (e: globalThis.PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setMenu(null);
    };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', down);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', down);
    };
  }, [menu]);

  const toggle = (next: Exclude<Menu, null>) => setMenu((m) => (m === next ? null : next));
  // Hover intent for the products menu, only for a mouse (touch and pen use the click).
  const hoverOpen = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setMenu('products'), 90);
  };
  const hoverClose = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setMenu((m) => (m === 'products' ? null : m)), 220);
  };
  const leaveByFocus = (e: ReactFocusEvent<HTMLElement>) => {
    if (!bar.current?.contains(e.relatedTarget as Node)) setMenu(null);
  };

  return (
    <>
      <a className="skip-link" href="#main-content">
        {t.nav.skip}
      </a>
      <header className="site-header" data-scrolled={scrolled || undefined}>
        <div className="header-inner" ref={bar} onBlur={leaveByFocus}>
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
            {items.map(([p, label]) =>
              p === '#products' ? (
                <a
                  key={p}
                  ref={productsTrigger}
                  href={target(p)}
                  className="nav-products"
                  data-active={active(p) || undefined}
                  // Without JS this stays a plain link to the products section.
                  role={ready ? 'button' : undefined}
                  aria-expanded={ready ? menu === 'products' : undefined}
                  aria-controls={ready ? 'products-menu' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    clearTimeout(hoverTimer.current);
                    toggle('products');
                  }}
                  onKeyDown={(e: KeyboardEvent) => {
                    if (e.key === ' ') {
                      e.preventDefault();
                      toggle('products');
                    }
                  }}
                  onPointerEnter={hoverOpen}
                  onPointerLeave={hoverClose}
                >
                  {label}
                  <ChevronDown className="nav-chevron" size={13} aria-hidden="true" />
                </a>
              ) : (
                <a
                  key={p}
                  href={target(p)}
                  aria-current={p === page ? 'page' : undefined}
                  data-active={active(p) || undefined}
                >
                  {label}
                </a>
              ),
            )}
          </nav>
          <div className="header-controls">
            <button
              ref={prefsTrigger}
              type="button"
              className="prefs-trigger"
              aria-expanded={menu === 'prefs'}
              aria-controls="prefs-menu"
              onClick={() => toggle('prefs')}
            >
              <Globe2 size={15} aria-hidden="true" />
              <span aria-hidden="true">{locale.toUpperCase()}</span>
              <span className="sr-only">
                {t.nav.language}: {languageNames[locale]}. {t.nav.theme}
              </span>
              <ChevronDown className="nav-chevron" size={13} aria-hidden="true" />
            </button>
            <a
              className="header-cta button"
              data-magnetic
              data-product={product}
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
                setMenu(null);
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
          {menu === 'products' && (
            <div
              id="products-menu"
              className="mega-menu"
              onPointerEnter={hoverOpen}
              onPointerLeave={hoverClose}
              onPointerMove={spotlight}
            >
              <ul className="mega-grid">
                {ids.map((id, i) => (
                  <li key={id} style={{ '--i': i } as CSSProperties}>
                    <a
                      href={href(locale, `products/${id}`)}
                      className="mega-card"
                      data-product={id}
                      aria-current={id === product ? 'page' : undefined}
                    >
                      <span className="mega-tile">
                        <Mark product={id} size={22} />
                      </span>
                      <span className="mega-name">
                        JAFARI {productName(id)}
                        <span className="mega-stage">{t.products[id].stage}</span>
                      </span>
                      <span className="mega-meta">
                        {t.products[id].category} ·{' '}
                        <span className="mega-version">v{meta[id].version}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mega-foot">
                <span>{s.family}</span>
                <a href={href(locale) + '#products'} onClick={() => setMenu(null)}>
                  {t.nav.start}
                  <ArrowRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
          {menu === 'prefs' && (
            <div id="prefs-menu" className="prefs-menu" role="dialog" aria-label={s.preferences}>
              <p className="prefs-label">{t.nav.language}</p>
              <ul className="prefs-langs">
                {locales.map((l) => (
                  <li key={l}>
                    <a
                      href={href(l, page)}
                      lang={l === 'kz' ? 'kk' : l}
                      hrefLang={l === 'kz' ? 'kk' : l}
                      aria-current={l === locale ? 'true' : undefined}
                      onClick={(e) => {
                        saveLanguage(l);
                        if (l === locale) {
                          e.preventDefault();
                          setMenu(null);
                          return;
                        }
                        e.preventDefault();
                        location.assign(href(l, page) + location.search + location.hash);
                      }}
                    >
                      <span className="prefs-code">{l.toUpperCase()}</span>
                      {languageNames[l]}
                      {l === locale && (
                        <Check className="prefs-check" size={15} aria-hidden="true" />
                      )}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="prefs-label">{t.nav.theme}</p>
              <ThemePicker t={t} labeled />
            </div>
          )}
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
