import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Code2,
  ExternalLink,
  GitBranch,
  Globe2,
  Layers,
  Menu,
  Monitor,
  ShieldCheck,
  X,
} from 'lucide-react';
import { copy, meta, type Copy } from './content';
import { href, ids, languageNames, locales, type Locale, type ProductId } from './routing';
import { Logo, Mark } from './Logo';
import { Demo, MiniGraphic } from './demos';
import { Accordion, Code, RevealSetup, Section } from './components';
const external = { target: '_blank', rel: 'noopener noreferrer' };
const org = 'https://github.com/startupjafari';
export interface AppProps {
  locale: Locale;
  page: string;
  valid?: boolean;
}
function Accent({
  product,
  children,
  className = '',
}: {
  product?: ProductId;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={className}
      data-product={product}
      style={product ? ({ '--accent': `var(--${product})` } as CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}
function LanguagePicker({ locale, page, t }: { locale: Locale; page: string; t: Copy }) {
  return (
    <label className="language-picker">
      <Globe2 size={15} aria-hidden="true" />
      <span className="sr-only">{t.nav.language}</span>
      <select
        value={locale}
        onChange={(e) => {
          const next = e.target.value as Locale;
          try {
            localStorage.setItem('jafari-language', next);
          } catch {
            /* Browser storage can be unavailable; navigation still works. */
          }
          location.assign(href(next, page) + location.search + location.hash);
        }}
      >
        {locales.map((l) => (
          <option value={l} lang={l === 'kz' ? 'kk' : l} key={l}>
            {languageNames[l]}
          </option>
        ))}
      </select>
      <ChevronDown size={12} aria-hidden="true" />
    </label>
  );
}
let themeOverride: string | undefined;
function readThemePreference() {
  if (themeOverride) return themeOverride;
  try {
    const stored = localStorage.getItem('jafari-theme');
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
}
function subscribeThemePreference(listener: () => void) {
  const storageChanged = () => {
    themeOverride = undefined;
    listener();
  };
  window.addEventListener('storage', storageChanged);
  window.addEventListener('jafari-theme-change', listener);
  return () => {
    window.removeEventListener('storage', storageChanged);
    window.removeEventListener('jafari-theme-change', listener);
  };
}
const serverThemePreference = () => 'system';
function ThemePicker({ t }: { t: Copy }) {
  const theme = useSyncExternalStore(
    subscribeThemePreference,
    readThemePreference,
    serverThemePreference,
  );
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      document.documentElement.dataset.theme =
        theme === 'system' ? (mq.matches ? 'light' : 'dark') : theme;
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
  return (
    <label className="theme-picker">
      <Monitor size={17} aria-hidden="true" />
      <span className="sr-only">{t.nav.theme}</span>
      <select
        value={theme}
        onChange={(e) => {
          const v = e.target.value;
          themeOverride = v;
          try {
            if (v === 'system') localStorage.removeItem('jafari-theme');
            else localStorage.setItem('jafari-theme', v);
          } catch {
            /* Preferences still work for this session without storage. */
          }
          window.dispatchEvent(new Event('jafari-theme-change'));
        }}
      >
        <option value="system">{t.nav.system}</option>
        <option value="dark">{t.nav.dark}</option>
        <option value="light">{t.nav.light}</option>
      </select>
    </label>
  );
}
function Header({ locale, page, t }: { locale: Locale; page: string; t: Copy }) {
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
function Footer({ locale, t }: { locale: Locale; t: Copy }) {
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
function EcosystemVisual({ locale, t }: { locale: Locale; t: Copy }) {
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
function ProductCards({ locale, t }: { locale: Locale; t: Copy }) {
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
function Home({ locale, t }: { locale: Locale; t: Copy }) {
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
function Closing({ locale, t }: { locale: Locale; t: Copy }) {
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
function ProductPage({ product: id, locale, t }: { product: ProductId; locale: Locale; t: Copy }) {
  const p = t.products[id],
    m = meta[id];
  return (
    <Accent product={id}>
      <section className="product-hero">
        <div className="container">
          <a className="back-link" href={href(locale)}>
            {t.ui.back}
          </a>
          <div className="product-hero-grid">
            <div className="hero-copy">
              <p className="product-label product-heading">
                <Mark product={id} size={32} />
                JAFARI {id[0]!.toUpperCase() + id.slice(1)}
              </p>
              <div className="release-line">
                <span className="stage-pill">{p.stage}</span>
                <span className="mono">v{m.version}</span>
              </div>
              <h1>{p.headline}</h1>
              <p className="hero-lead">{p.summary}</p>
              <p className="availability">{p.availability}</p>
              <div className="hero-actions">
                <a className="button" href="#get-started">
                  {t.ui.start}
                </a>
                <a className="button secondary" href={m.repo} {...external}>
                  <GitBranch size={17} />
                  {t.ui.openSource}
                </a>
              </div>
            </div>
            <div id="demo" className="product-demo-frame">
              <div className="demo-frame-label">
                <span className="tiny-square" />
                {t.ui.demo}
                <span>{t.ui.sample}</span>
              </div>
              <Demo product={id} t={t} locale={locale} />
            </div>
          </div>
          <div className="product-section-links">
            <a href="#features">{t.ui.features}</a>
            <a href="#workflow">{t.ui.workflow}</a>
            <a href="#technical">{t.ui.details}</a>
            <a href="#get-started">{t.ui.start}</a>
          </div>
        </div>
      </section>
      <Section id="features" eyebrow={p.category} title={t.ui.features}>
        <div className="feature-grid">
          {p.features.map(([title, body], i) => (
            <article key={title} data-reveal>
              <span className="feature-number">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </Section>
      <Section id="workflow" title={t.ui.workflow} className="workflow-section">
        <div className="workflow-grid">
          {p.steps.map(([title, body], i) => (
            <article key={title}>
              <span className="step-number">{i + 1}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </Section>
      <Section id="technical" title={t.ui.details}>
        <div className="technical-grid">
          <dl>
            <div>
              <dt>{t.ui.version}</dt>
              <dd>{m.version}</dd>
            </div>
            <div>
              <dt>{t.ui.licence}</dt>
              <dd>{m.licence || t.ui.undecided}</dd>
            </div>
            <div>
              <dt>{t.nav.products}</dt>
              <dd>{m.tech}</dd>
            </div>
          </dl>
          <div>
            <Accordion title={t.ui.requirements}>
              <p>{p.requirements}</p>
            </Accordion>
            <Accordion title={t.ui.readDocs}>
              <p>{t.docs.sourceLanguage}</p>
              <a href={m.docs} {...external} className="text-link">
                {t.ui.readDocs}
                <ExternalLink size={14} />
              </a>
            </Accordion>
          </div>
        </div>
      </Section>
      <Section id="get-started" eyebrow={t.ui.start} title={p.start}>
        <div className="start-grid">
          <div>
            <p className="lead">{p.requirements}</p>
            <a className="button secondary" href={m.docs} {...external}>
              <BookOpen size={17} />
              {t.ui.readDocs}
            </a>
          </div>
          <Code code={m.command} t={t} />
        </div>
      </Section>
      <section className="product-next">
        <div className="container">
          <h2>{t.ui.allProducts}</h2>
          <div className="closing-products">
            {ids
              .filter((x) => x !== id)
              .map((x) => (
                <a key={x} href={href(locale, `products/${x}`)}>
                  <Mark product={x} />
                  {x[0]!.toUpperCase() + x.slice(1)}
                </a>
              ))}
          </div>
        </div>
      </section>
    </Accent>
  );
}
function PageHero({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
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
function About({ locale, t }: { locale: Locale; t: Copy }) {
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
function Engineering({ t }: { t: Copy }) {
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
function Docs({ locale, t }: { locale: Locale; t: Copy }) {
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
function Legal({ kind, t }: { kind: 'privacy' | 'terms'; t: Copy }) {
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
export function App({ locale, page, valid = true }: AppProps) {
  const t = copy[locale];
  let body: ReactNode;
  if (!valid)
    body = (
      <section className="container not-found">
        <Mark size={70} />
        <h1>{t.ui.notFound}</h1>
        <p>{t.ui.notFoundLead}</p>
        <a className="button" href={href(locale)}>
          {t.ui.back}
        </a>
      </section>
    );
  else if (page.startsWith('products/'))
    body = <ProductPage product={page.split('/')[1] as ProductId} locale={locale} t={t} />;
  else if (page === 'about') body = <About locale={locale} t={t} />;
  else if (page === 'engineering') body = <Engineering t={t} />;
  else if (page === 'docs') body = <Docs locale={locale} t={t} />;
  else if (page === 'privacy' || page === 'terms') body = <Legal kind={page} t={t} />;
  else body = <Home locale={locale} t={t} />;
  return (
    <>
      <Header locale={locale} page={page} t={t} />
      <main id="main-content" tabIndex={-1}>
        {body}
      </main>
      <Footer locale={locale} t={t} />
      <RevealSetup />
    </>
  );
}
