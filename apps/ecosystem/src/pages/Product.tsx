import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  GitBranch,
  Package,
  Terminal,
} from 'lucide-react';
import { GRID, MARKS, MODULE, STROKE } from '../../../../packages/icons/src/geometry';
import { meta, type Copy } from '../content';
import { productPage, factValues, type ProductPageCopy } from '../copy/product';
import { href, ids, type Locale, type ProductId } from '../routing';
import { Mark } from '../Logo';
import { Demo } from '../demos';
import { Accordion, Code } from '../components';
import { Accent, external } from '../layout/Accent';
import { SplitText, prefersReducedMotion, useCountUp, useScrollProgress } from '../motion';

type Style = CSSProperties & Record<`--${string}`, string | number>;

const name = (id: ProductId) => id[0]!.toUpperCase() + id.slice(1);

/** Section ids in page order; the in-page navigation follows them. */
export const productSections = [
  'demo',
  'features',
  'workflow',
  'technical',
  'get-started',
] as const;
type SectionId = (typeof productSections)[number];

/**
 * The section currently crossing the middle band of the viewport (or null above the first one).
 * One IntersectionObserver; no scroll listener.
 */
export function useActiveSection(sections: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting);
        setActive(sections.find((id) => visible.get(id)) ?? null);
      },
      { rootMargin: '-42% 0px -52% 0px' },
    );
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [sections]);
  return active;
}

/** Siblings in the ecosystem order: next first, previous last. */
export function siblings(id: ProductId): { id: ProductId; role: 'next' | 'other' | 'previous' }[] {
  const i = ids.indexOf(id);
  const at = (n: number) => ids[(i + n) % ids.length]!;
  return [
    { id: at(1), role: 'next' },
    { id: at(2), role: 'other' },
    { id: at(3), role: 'previous' },
  ];
}

export function ProductPage({
  product: id,
  locale,
  t,
}: {
  product: ProductId;
  locale: Locale;
  t: Copy;
}) {
  const p = t.products[id],
    m = meta[id],
    c = productPage[locale];
  const demo = {
    charts: [t.demos.chartTitle, t.demos.chartLead],
    storage: [t.demos.storageTitle, t.demos.storageLead],
    nano: [t.demos.nanoTitle, t.demos.nanoLead],
    terminal: [t.demos.terminalTitle, t.demos.terminalLead],
  }[id];
  const labels: Record<SectionId, string> = {
    demo: t.ui.demo,
    features: t.ui.features,
    workflow: t.ui.workflow,
    technical: t.ui.details,
    'get-started': t.ui.start,
  };
  return (
    <Accent product={id} className="product-page">
      <ProductHero id={id} locale={locale} t={t} c={c} />
      <SectionNav labels={labels} label={c.onThisPage} />

      <section id="demo" className="section product-stage-section">
        <div className="container">
          <Heading eyebrow={t.ui.demo} title={demo[0]!} lead={demo[1]} />
          <div className="product-stage" data-reveal="fade">
            <div className="stage-glow" aria-hidden="true" />
            <div className="stage-window">
              <div className="stage-bar">
                <span className="stage-lights" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="stage-title">
                  <Mark product={id} size={14} />
                  JAFARI {name(id)}
                </span>
              </div>
              <div className="stage-body">
                <Demo product={id} t={t} locale={locale} />
              </div>
            </div>
            <p className="stage-note mono">{t.ui.demoNote}</p>
          </div>
        </div>
      </section>

      <section id="features" className="section product-features">
        <div className="container">
          <Heading eyebrow={p.category} title={t.ui.features} />
          <div className="bento">
            {p.features.map(([title, body], i) => (
              <article
                key={title}
                className={`bento-card${i === 0 ? ' bento-lead' : ''}`}
                data-spotlight
                data-reveal
                style={{ '--reveal-delay': `calc(${i} * var(--stagger) * 2)` } as Style}
              >
                <span className="bento-index num-badge">{String(i + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{body}</p>
                {i === 0 && (
                  <svg
                    className="bento-mark"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    data-reveal="draw"
                  >
                    <path d={MARKS[id].path} pathLength={1} />
                    <path
                      className="bento-mark-module"
                      d={MARKS[id].module}
                      pathLength={1}
                      style={{ '--i': 3 } as Style}
                    />
                  </svg>
                )}
              </article>
            ))}
            <aside
              className="bento-card bento-facts"
              data-spotlight
              data-reveal
              style={{ '--reveal-delay': 'calc(var(--stagger) * 6)' } as Style}
            >
              <h3 className="bento-facts-title">{c.glance}</h3>
              <ul>
                {factValues[id].map((value, i) => (
                  <Fact key={i} value={value} label={c.facts[id][i]!} />
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      <section id="workflow" className="section product-workflow">
        <div className="container workflow-layout">
          <div className="workflow-aside">
            <Heading eyebrow={`JAFARI ${name(id)}`} title={t.ui.workflow} />
          </div>
          <Steps steps={p.steps} label={c.step} />
        </div>
      </section>

      <section id="technical" className="section product-technical">
        <div className="container">
          <Heading eyebrow={c.specification} title={t.ui.details} />
          <div className="technical-layout">
            <dl className="spec-sheet" data-reveal-stagger>
              <div>
                <dt>{t.ui.version}</dt>
                <dd className="mono">{m.version}</dd>
              </div>
              <div>
                <dt>{c.stage}</dt>
                <dd>
                  <span className="stage-pill">{p.stage}</span>
                </dd>
              </div>
              <div>
                <dt>{t.ui.licence}</dt>
                <dd>{m.licence || t.ui.undecided}</dd>
              </div>
              <div>
                <dt>{c.stack}</dt>
                <dd>{m.tech}</dd>
              </div>
              <div>
                <dt>{c.availability}</dt>
                <dd className="mono">{p.availability}</dd>
              </div>
            </dl>
            <div className="technical-accordions" data-reveal>
              <Accordion title={t.ui.requirements}>
                <p>{p.requirements}</p>
              </Accordion>
              <Accordion title={t.ui.readDocs}>
                <p>{t.docs.sourceLanguage}</p>
                <a href={m.docs} {...external} className="text-link">
                  {t.ui.readDocs}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </Accordion>
            </div>
          </div>
        </div>
      </section>

      <section id="get-started" className="section product-start">
        <div className="container">
          <Heading eyebrow={t.ui.start} title={p.start} />
          <div className="start-layout">
            <div className="start-code" data-reveal>
              <p className="start-code-label mono">
                {id === 'charts' ? (
                  <Package size={14} aria-hidden="true" />
                ) : (
                  <Terminal size={14} aria-hidden="true" />
                )}
                {id === 'charts' ? c.install : c.sourceBuild}
              </p>
              <Code code={m.command} t={t} />
              <p className="start-requirements">{p.requirements}</p>
            </div>
            <nav
              className="references"
              aria-label={c.references}
              data-reveal
              style={{ '--reveal-delay': 'calc(var(--stagger) * 2)' } as Style}
            >
              <p className="references-title">{c.references}</p>
              <a href={m.repo} {...external} data-spotlight>
                <GitBranch size={18} aria-hidden="true" />
                <span>
                  <strong>{c.repository}</strong>
                  <small className="mono">{m.repo.replace('https://', '')}</small>
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <a href={m.docs} {...external} data-spotlight>
                <BookOpen size={18} aria-hidden="true" />
                <span>
                  <strong>{t.ui.readDocs}</strong>
                  <small>{t.docs.sourceLanguage}</small>
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </nav>
          </div>
        </div>
      </section>

      <Continue id={id} locale={locale} t={t} c={c} />
    </Accent>
  );
}

function ProductHero({
  id,
  locale,
  t,
  c,
}: {
  id: ProductId;
  locale: Locale;
  t: Copy;
  c: ProductPageCopy;
}) {
  const p = t.products[id],
    m = meta[id];
  const load = (i: number) => ({ '--load-i': i }) as Style;
  return (
    <section className="product-hero">
      <div className="product-hero-backdrop" aria-hidden="true">
        <div className="product-hero-grid" />
        <div
          className="product-hero-glow"
          data-parallax
          style={{ '--parallax': '36px' } as Style}
        />
      </div>
      <div className="container product-hero-inner">
        <div className="product-hero-copy" data-vt="hero">
          <a className="back-link" href={href(locale)}>
            <ArrowLeft size={14} aria-hidden="true" />
            {t.ui.back}
          </a>
          <div className="product-hero-meta hero-load" style={load(0)}>
            <p className="product-label product-heading">
              <Mark product={id} size={28} className="hero-mark" />
              JAFARI {name(id)}
            </p>
            <span className="release-pill">
              <span className="release-stage">{p.stage}</span>
              <span className="release-version mono">v{m.version}</span>
            </span>
          </div>
          <SplitText
            as="h1"
            lines={p.headline.split(/(?<=[.!?])\s+/)}
            lineClassName={[undefined, 'product-title-accent']}
            className="product-title"
            delay="calc(var(--kinetic-step) * 2)"
          />
          <p className="hero-lead product-lead hero-lift">{p.summary}</p>
          <p className="availability hero-load" style={load(4)}>
            {p.availability}
          </p>
          <div className="hero-actions hero-load" style={load(5)}>
            <a className="button" href="#get-started" data-magnetic>
              {t.ui.start}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a className="button secondary" href={m.repo} {...external} data-magnetic>
              <GitBranch size={16} aria-hidden="true" />
              {t.ui.openSource}
            </a>
          </div>
        </div>
        <HeroArt id={id} c={c} />
      </div>
    </section>
  );
}

/** The product mark on its construction grid: frame, guides, outline, fill, module. */
function HeroArt({ id, c }: { id: ProductId; c: ProductPageCopy }) {
  const mark = MARKS[id],
    b = mark.moduleBox;
  const lines = Array.from({ length: GRID / 2 - 1 }, (_, i) => (i + 1) * 2);
  return (
    <figure className="hero-art" aria-hidden="true">
      <svg viewBox="-3 -4 30 31" data-draw="load" data-loop>
        <g className="art-grid">
          {lines.map((v, i) => (
            <g key={v} style={{ '--i': i } as Style}>
              <line x1={v} y1={0} x2={v} y2={GRID} />
              <line x1={0} y1={v} x2={GRID} y2={v} />
            </g>
          ))}
        </g>
        <line className="art-guide" x1={0} y1={0} x2={GRID} y2={GRID} pathLength={1} />
        <line
          className="art-guide"
          x1={GRID}
          y1={0}
          x2={0}
          y2={GRID}
          pathLength={1}
          style={{ '--i': 1 } as Style}
        />
        <circle
          className="art-guide"
          cx={12}
          cy={12}
          r={10}
          pathLength={1}
          style={{ '--i': 2 } as Style}
        />
        <rect className="art-frame" x={0} y={0} width={GRID} height={GRID} pathLength={1} />
        <rect className="art-margin" x={2} y={2} width={20} height={20} />
        <g className="art-dimension">
          <line x1={0} y1={-1.8} x2={GRID} y2={-1.8} />
          <line x1={0} y1={-2.4} x2={0} y2={-1.2} />
          <line x1={GRID} y1={-2.4} x2={GRID} y2={-1.2} />
          <text x={12} y={-2.4} textAnchor="middle">
            {GRID}
          </text>
        </g>
        <path className="art-fill" d={mark.path} fillRule="evenodd" />
        <path className="art-path" d={mark.path} pathLength={1} style={{ '--i': 4 } as Style} />
        <rect
          className="art-ring"
          x={b.x - 1}
          y={b.y - 1}
          width={b.width + 2}
          height={b.height + 2}
          rx={1.6}
        />
        <path className="art-module" d={mark.module} />
      </svg>
      <figcaption className="art-legend mono">
        <span>
          <i className="legend-grid" />
          {c.construction.grid} {GRID}
        </span>
        <span>
          <i className="legend-stroke" />
          {c.construction.stroke} {STROKE}
        </span>
        <span>
          <i className="legend-module" />
          {c.construction.module} {MODULE}×{MODULE}
        </span>
      </figcaption>
    </figure>
  );
}

/** Sticky in-page navigation with the active section and a reading-progress hairline. */
function SectionNav({ labels, label }: { labels: Record<SectionId, string>; label: string }) {
  const active = useActiveSection(productSections);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = ref.current;
    if (!nav || nav.scrollWidth <= nav.clientWidth) return;
    const link = nav.querySelector<HTMLElement>('[aria-current]');
    nav.scrollTo({
      left: link ? link.offsetLeft - nav.offsetLeft - 16 : 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [active]);
  return (
    <div className="section-nav">
      <div className="section-nav-island">
        <nav className="section-nav-inner" aria-label={label} ref={ref}>
          {productSections.map((sid, i) => (
            <a key={sid} href={`#${sid}`} aria-current={active === sid ? 'location' : undefined}>
              <span className="mono" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              {labels[sid]}
            </a>
          ))}
        </nav>
        <span className="scroll-progress section-nav-progress" aria-hidden="true" />
      </div>
    </div>
  );
}

/** Section heading: eyebrow, kinetic h2 (rises when scrolled in), lead. */
function Heading({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: string }) {
  return (
    <div className="section-heading">
      {eyebrow && (
        <p className="eyebrow" data-reveal="fade">
          {eyebrow}
        </p>
      )}
      <SplitText as="h2" text={title} trigger="reveal" />
      {lead && (
        <p
          className="lead narrow"
          data-reveal
          style={{ '--reveal-delay': 'calc(var(--stagger) * 2)' } as Style}
        >
          {lead}
        </p>
      )}
    </div>
  );
}

function Fact({ value, label }: { value: number; label: string }) {
  const ref = useCountUp<HTMLElement>(value);
  return (
    <li>
      <strong ref={ref} className="fact-value">
        {String(value)}
      </strong>{' '}
      <span className="fact-label">{label}</span>
    </li>
  );
}

/** Steps on a rail; the rail fills as the list travels through the viewport. */
function Steps({ steps, label }: { steps: [string, string][]; label: string }) {
  const ref = useScrollProgress<HTMLOListElement>();
  return (
    <ol className="steps" ref={ref}>
      {steps.map(([title, body], i) => (
        <li key={title} data-reveal style={{ '--reveal-delay': 'var(--stagger)' } as Style}>
          <span className="step-node" aria-hidden="true" />
          <div className="step-body">
            <p className="step-kicker">
              <span className="sr-only">{label} </span>
              <span className="num-badge">{String(i + 1).padStart(2, '0')}</span>
            </p>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * Cross-document view transition: when a product card starts a navigation, its mark takes the
 * name of the hero mark (`product-mark`, see product.css), so it morphs into the next page's
 * hero mark. Names are restored when the page comes back from the back/forward cache.
 */
export function useMarkMorph() {
  useEffect(() => {
    const named: HTMLElement[] = [];
    const reset = () => {
      for (const el of named.splice(0)) el.style.viewTransitionName = '';
    };
    const onSwap = (event: Event) => {
      const e = event as Event & {
        viewTransition?: unknown;
        activation?: { entry?: { url?: string } } | null;
      };
      const url = e.activation?.entry?.url;
      if (!e.viewTransition || !url) return;
      const path = new URL(url, location.href).pathname;
      const card = [...document.querySelectorAll<HTMLAnchorElement>('.continue-card')].find(
        (a) => a.pathname === path,
      );
      const mark = card?.querySelector<HTMLElement>('.continue-mark');
      if (!mark) return;
      reset();
      for (const hero of document.querySelectorAll<HTMLElement>('.hero-mark')) {
        hero.style.viewTransitionName = 'none';
        named.push(hero);
      }
      mark.style.viewTransitionName = 'product-mark';
      named.push(mark);
    };
    addEventListener('pageswap', onSwap);
    addEventListener('pageshow', reset);
    return () => {
      removeEventListener('pageswap', onSwap);
      removeEventListener('pageshow', reset);
      reset();
    };
  }, []);
}

/** Next / other / previous product, each card in its own accent; the mark morphs on navigation. */
function Continue({
  id,
  locale,
  t,
  c,
}: {
  id: ProductId;
  locale: Locale;
  t: Copy;
  c: ProductPageCopy;
}) {
  const list = siblings(id);
  useMarkMorph();
  return (
    <section className="product-continue" style={{ '--next': `var(--${list[0]!.id})` } as Style}>
      <div className="container">
        <div className="section-heading continue-head">
          <p className="eyebrow" data-reveal="fade">
            {t.ui.allProducts}
          </p>
          <SplitText as="h2" text={c.continueTitle} trigger="reveal" />
        </div>
        <nav className="continue-grid" aria-label={t.ui.allProducts} data-reveal-stagger>
          {list.map(({ id: x, role }) => (
            <a
              key={x}
              href={href(locale, `products/${x}`)}
              data-product={x}
              data-role={role}
              className="continue-card"
              data-spotlight
            >
              <span className="continue-backdrop" aria-hidden="true" />
              {role === 'next' && (
                <svg
                  className="continue-ghost"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  data-reveal="draw"
                >
                  <path d={MARKS[x].path} pathLength={1} />
                  <path d={MARKS[x].module} pathLength={1} style={{ '--i': 3 } as Style} />
                </svg>
              )}
              <span className="continue-top">
                <Mark product={x} size={role === 'next' ? 44 : 32} className="continue-mark" />
                {role !== 'other' && (
                  <span className="continue-role">{role === 'next' ? c.next : c.previous}</span>
                )}
              </span>
              <span className="continue-name">JAFARI {name(x)}</span>
              <span className="continue-headline">{t.products[x].headline}</span>
              <span className="continue-foot">
                <span className="stage-pill">{t.products[x].stage}</span>
                <span className="mono continue-version">v{meta[x].version}</span>
                <span className="continue-arrow">
                  <span className="sr-only">{c.explore}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </span>
              </span>
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
