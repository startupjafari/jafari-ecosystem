import { useId, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowUpRight, Code2, Layers, ShieldCheck } from 'lucide-react';
import { MARKS } from '../../../../packages/icons/src/geometry';
import { meta, type Copy } from '../content';
import { home } from '../copy/home';
import { href, ids, type Locale, type ProductId } from '../routing';
import { Logo, Mark } from '../Logo';
import { MiniGraphic } from '../demos';
import { Accordion, Section } from '../components';
import { SplitText, useCountUp } from '../motion';

const name = (id: ProductId) => id[0]!.toUpperCase() + id.slice(1);
const vars = (v: Record<string, string | number>) => v as CSSProperties;

/*
 * Ecosystem map geometry, in SVG user units. Two compositions share one set of buttons:
 * "wide" (hub in the middle, products in the corners) and "compact" (≤ 700 px: hub on top,
 * products in a row below). Every route starts at the hub, so drawing and beams flow outwards.
 */
const WIDE = {
  hub: [280, 200],
  nodes: { charts: [92, 84], storage: [468, 84], nano: [92, 316], terminal: [468, 316] },
  routes: {
    charts: 'M280 188H222a16 16 0 0 1-16-16V100a16 16 0 0 0-16-16H92',
    storage: 'M280 188H338a16 16 0 0 0 16-16V100a16 16 0 0 1 16-16H468',
    nano: 'M280 212H222a16 16 0 0 0-16 16V300a16 16 0 0 1-16 16H92',
    terminal: 'M280 212H338a16 16 0 0 1 16 16V300a16 16 0 0 0 16 16H468',
  },
  ports: [
    [218, 188],
    [342, 188],
    [218, 212],
    [342, 212],
  ],
} as const;
const COMPACT = {
  hub: [180, 84],
  nodes: { charts: [45, 244], storage: [135, 244], nano: [225, 244], terminal: [315, 244] },
  routes: {
    charts: 'M156 84V156a16 16 0 0 1-16 16H61a16 16 0 0 0-16 16V244',
    storage: 'M172 84V180a16 16 0 0 1-16 16H151a16 16 0 0 0-16 16V244',
    nano: 'M188 84V180a16 16 0 0 0 16 16H209a16 16 0 0 1 16 16V244',
    terminal: 'M204 84V156a16 16 0 0 0 16 16H299a16 16 0 0 1 16 16V244',
  },
  ports: [
    [156, 132],
    [172, 132],
    [188, 132],
    [204, 132],
  ],
} as const;
type Layout = typeof WIDE | typeof COMPACT;
/** Construction marks in the corners of the wide map. */
const CROSSES: [number, number][] = [
  [20, 20],
  [540, 20],
  [20, 380],
  [540, 380],
];

/** Static routes, the construction rings and the one-shot highlight of the selected route. */
function MapLines({
  layout,
  kind,
  selected,
  flash,
}: {
  layout: Layout;
  kind: 'wide' | 'compact';
  selected: ProductId;
  flash: number;
}) {
  const [hx, hy] = layout.hub;
  const wide = kind === 'wide';
  return (
    <svg
      className={`eco-lines eco-${kind}`}
      viewBox={wide ? '0 0 560 400' : '0 0 360 300'}
      aria-hidden="true"
      focusable="false"
    >
      <g className="eco-guides">
        <circle cx={hx} cy={hy} r={wide ? 104 : 64} />
        <circle cx={hx} cy={hy} r={wide ? 148 : 80} className="eco-guide-dashed" />
        {(wide ? CROSSES : []).map(([x, y]) => (
          <path key={`${x}-${y}`} className="eco-cross" d={`M${x - 5} ${y}h10M${x} ${y - 5}v10`} />
        ))}
      </g>
      {ids.map((id, i) => (
        <g
          key={id}
          className={`eco-route eco-route-${id}`}
          data-product={id}
          data-active={selected === id || undefined}
          style={vars({ '--i': i })}
        >
          <path className="eco-glow" d={layout.routes[id]} />
          <path className="eco-line" d={layout.routes[id]} pathLength={1} />
        </g>
      ))}
      <path
        key={`${selected}-${flash}`}
        className="eco-flash"
        data-product={selected}
        data-initial={flash === 0 || undefined}
        d={layout.routes[selected]}
        pathLength={1}
      />
    </svg>
  );
}

/** Looping data beams and port pulses; paused while off-screen (data-loop). */
function MapBeams({
  layout,
  kind,
  selected,
}: {
  layout: Layout;
  kind: 'wide' | 'compact';
  selected: ProductId;
}) {
  return (
    <svg
      className={`eco-beams eco-${kind}`}
      viewBox={kind === 'wide' ? '0 0 560 400' : '0 0 360 300'}
      aria-hidden="true"
      focusable="false"
      data-loop
    >
      {ids.map((id, i) => (
        <g
          key={id}
          className="eco-beam"
          data-product={id}
          data-active={selected === id || undefined}
          style={vars({ '--i': i })}
        >
          <path className="beam" d={layout.routes[id]} pathLength={100} />
          <path className="beam beam-trail" d={layout.routes[id]} pathLength={100} />
        </g>
      ))}
      {layout.ports.map(([x, y], i) => (
        <circle
          key={i}
          className="pulse eco-port"
          data-product={ids[i]}
          cx={x}
          cy={y}
          r={2.2}
          style={vars({ '--i': i })}
        />
      ))}
    </svg>
  );
}

/**
 * The ecosystem as a living system: the J hub constructs itself, routes draw out to the four
 * products and carry data beams in each product's colour. The products are toggle buttons
 * (aria-pressed); the card below shows the selected one. All four cards are rendered in one
 * grid cell, so the card never changes height and can cross-fade between products.
 */
export function EcosystemVisual({ locale, t }: { locale: Locale; t: Copy }) {
  const h = home[locale];
  const [state, setState] = useState<{ id: ProductId; n: number }>({ id: 'charts', n: 0 });
  const selected = state.id;
  const detailId = useId();
  const jafari = MARKS.jafari;
  return (
    <div className="ecosystem-visual" data-product={selected}>
      <div className="eco-map">
        <div className="eco-map-grid" aria-hidden="true" />
        <MapLines layout={WIDE} kind="wide" selected={selected} flash={state.n} />
        <MapLines layout={COMPACT} kind="compact" selected={selected} flash={state.n} />
        <MapBeams layout={WIDE} kind="wide" selected={selected} />
        <MapBeams layout={COMPACT} kind="compact" selected={selected} />
        <div
          className="eco-hub"
          aria-hidden="true"
          style={vars({
            '--x': WIDE.hub[0],
            '--y': WIDE.hub[1],
            '--cx': COMPACT.hub[0],
            '--cy': COMPACT.hub[1],
          })}
        >
          <svg viewBox="0 0 24 24" focusable="false">
            <path className="eco-hub-fill" d={jafari.path} fillRule="evenodd" />
            <path className="eco-hub-outline" d={jafari.path} pathLength={1} />
            <path className="eco-hub-module" d={jafari.module} />
          </svg>
        </div>
        <p className="eco-caption mono" aria-hidden="true">
          <span className="eco-caption-dot" />
          {h.mapCaption}
        </p>
        <div className="eco-nodes" role="group" aria-label={t.home.select}>
          {ids.map((id, i) => (
            <button
              key={id}
              type="button"
              data-product={id}
              className={`eco-node eco-node-${id}`}
              aria-pressed={selected === id}
              aria-controls={detailId}
              onClick={() => setState((s) => (s.id === id ? s : { id, n: s.n + 1 }))}
              style={vars({
                '--i': i,
                '--x': WIDE.nodes[id][0],
                '--y': WIDE.nodes[id][1],
                '--cx': COMPACT.nodes[id][0],
                '--cy': COMPACT.nodes[id][1],
              })}
            >
              <span className="eco-node-tile" data-spotlight="vars">
                <Mark product={id} size={34} />
              </span>
              <span className="eco-node-label">{name(id)}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="eco-hint mono" aria-hidden="true">
        <span className="eco-hint-mark" />
        {t.home.select}
      </p>
      <div className="eco-detail" id={detailId} role="region" aria-label={h.previewLabel}>
        {ids.map((id) => {
          const active = selected === id;
          return (
            <div
              key={id}
              className="eco-panel"
              data-product={id}
              data-active={active || undefined}
              inert={!active}
              aria-hidden={!active || undefined}
            >
              <div className="eco-panel-copy">
                <div className="eco-panel-head">
                  <span className="product-label">
                    <Mark product={id} size={20} />
                    JAFARI {name(id)}
                  </span>
                  <span className="stage-pill">{t.products[id].stage}</span>
                </div>
                <p className="eco-panel-summary">{t.products[id].summary}</p>
                <div className="eco-panel-foot">
                  <a className="text-link" href={href(locale, `products/${id}`)}>
                    {t.home.detail}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                  <span className="mono eco-panel-meta">
                    v{meta[id].version} · {meta[id].tech}
                  </span>
                </div>
              </div>
              <div className="eco-panel-visual" aria-hidden="true">
                <MiniGraphic product={id} />
              </div>
            </div>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {state.n ? h.announce.replace('{product}', `JAFARI ${name(selected)}`) : ''}
      </p>
    </div>
  );
}

/** Bento of product cards: spotlight hairlines, accent glow, subtle tilt, staggered reveal. */
export function ProductCards({ locale, t }: { locale: Locale; t: Copy }) {
  return (
    <div className="home-bento" data-reveal-stagger>
      {ids.map((id) => (
        <article
          key={id}
          data-product={id}
          className={`bento-card bento-${id}`}
          data-spotlight
          data-tilt
        >
          <span className="bento-glow" aria-hidden="true" />
          <a href={href(locale, `products/${id}`)} className="bento-link">
            <div className="bento-top">
              <span className="product-label">
                <Mark product={id} size={28} />
                <span>JAFARI {name(id)}</span>
              </span>
              <span className="bento-open" aria-hidden="true">
                <ArrowUpRight size={20} />
              </span>
            </div>
            <div className="bento-visual" aria-hidden="true">
              <MiniGraphic product={id} />
            </div>
            <div className="bento-copy">
              <p className="eyebrow">{t.products[id].category}</p>
              <h3>{t.products[id].headline}</h3>
              <p className="bento-summary">{t.products[id].summary}</p>
              <div className="bento-meta">
                <span className="stage-pill">{t.products[id].stage}</span>
                <span className="mono">
                  v{meta[id].version} · {meta[id].tech}
                </span>
              </div>
            </div>
          </a>
        </article>
      ))}
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const width = value.length;
  const ref = useCountUp<HTMLElement>(Number(value), {
    format: (n) => String(Math.round(n)).padStart(width, '0'),
  });
  return (
    <li>
      <strong className="mono" ref={ref}>
        {value}
      </strong>
      <span>{label}</span>
    </li>
  );
}

export function Home({ locale, t }: { locale: Locale; t: Copy }) {
  const h = home[locale];
  return (
    <>
      <section className="home-hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-heading" data-vt="hero">
              <p className="eyebrow hero-eyebrow">
                <span className="tiny-square" />
                {t.home.eyebrow}
              </p>
              <SplitText
                as="h1"
                lines={t.home.headline}
                lineClassName={[undefined, 'hero-accent']}
              />
            </div>
            <p className="hero-lead">{t.home.lead}</p>
            <div className="hero-actions">
              <a className="button" href="#products" data-magnetic>
                {t.home.explore}
                <ArrowDown size={16} aria-hidden="true" />
              </a>
              <a className="button secondary" href={href(locale, 'engineering')} data-magnetic>
                {t.nav.engineering}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div className="hero-proof">
              <span className="proof-marks">
                {ids.map((id, i) => (
                  <span key={id} data-product={id} style={vars({ '--i': i })}>
                    <Mark product={id} size={20} />
                  </span>
                ))}
              </span>
              <span className="proof-text">{t.home.manifesto}</span>
            </div>
          </div>
          <EcosystemVisual locale={locale} t={t} />
        </div>
      </section>
      <div className="home-stats">
        <div className="ecosystem-hairline" aria-hidden="true" />
        <ul className="container stats-row" aria-label={h.statsLabel} data-reveal-stagger>
          {t.home.stats.map(([n, label]) => (
            <Stat key={label} value={n} label={label} />
          ))}
        </ul>
      </div>
      <Section
        id="products"
        className="home-products"
        eyebrow="JAFARI ECOSYSTEM"
        title={t.home.productTitle}
        lead={t.home.productLead}
      >
        <ProductCards locale={locale} t={t} />
      </Section>
      <Section className="home-principles" title={t.home.principleTitle}>
        <ol className="principle-list" data-reveal-stagger>
          {t.home.principles.map(([title, body], i) => (
            <li key={title}>
              <span className="principle-head">
                <span className="principle-icon" aria-hidden="true">
                  {i === 0 ? <ShieldCheck /> : i === 1 ? <Code2 /> : <Layers />}
                </span>
                <span className="principle-index mono" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </span>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
        <a className="text-link principle-link" href={href(locale, 'engineering')}>
          {t.nav.engineering}
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </Section>
      <Section
        className="home-architecture"
        title={t.home.architecture}
        lead={t.home.architectureLead}
      >
        <div className="arch-tree" data-reveal="fade">
          <div className="arch-root">
            <Logo size={30} />
            <span>{t.nav.products}</span>
          </div>
          <ul className="arch-products">
            {ids.map((id, i) => (
              <li key={id} data-product={id} style={vars({ '--i': i })}>
                <a href={href(locale, `products/${id}`)} data-spotlight>
                  <Mark product={id} size={28} />
                  <strong>{name(id)}</strong>
                  <span className="stage-pill">{t.products[id].stage}</span>
                </a>
              </li>
            ))}
          </ul>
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
        <div className="container about-grid">
          <div>
            <p className="eyebrow about-eyebrow" data-reveal="fade">
              JAFARI
            </p>
            <SplitText as="h2" text={t.home.aboutTitle} trigger="reveal" />
          </div>
          <div data-reveal style={vars({ '--reveal-delay': '160ms' })}>
            <p className="lead">{t.home.aboutLead}</p>
            <a href={href(locale, 'about')} className="text-link">
              {t.nav.about}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
      <Closing locale={locale} t={t} />
    </>
  );
}

/** The closing moment: the J draws itself behind a kinetic question and four starting points. */
export function Closing({ locale, t }: { locale: Locale; t: Copy }) {
  const jafari = MARKS.jafari;
  return (
    <section className="home-closing">
      <div className="container">
        <div className="closing-panel" data-reveal="scale">
          <div className="closing-art" aria-hidden="true">
            <div className="closing-parallax" data-parallax>
              <svg viewBox="0 0 24 24" data-reveal="draw" focusable="false">
                <path className="closing-fill" d={jafari.path} fillRule="evenodd" />
                <path className="closing-outline" d={jafari.path} pathLength={1} />
                <path
                  className="closing-module"
                  d={jafari.module}
                  pathLength={1}
                  style={vars({ '--i': 6 })}
                />
              </svg>
            </div>
          </div>
          <div className="closing-content">
            <p className="eyebrow closing-eyebrow" data-reveal="fade">
              JAFARI ECOSYSTEM
            </p>
            <SplitText as="h2" text={t.home.closing} trigger="reveal" />
            <p className="lead" data-reveal style={vars({ '--reveal-delay': '140ms' })}>
              {t.home.closingLead}
            </p>
          </div>
          <nav
            className="closing-starts"
            aria-label={t.ui.allProducts}
            data-reveal-stagger
            style={vars({ '--reveal-delay': '220ms' })}
          >
            {ids.map((id) => (
              <a key={id} href={href(locale, `products/${id}`)} data-product={id} data-spotlight>
                <Mark product={id} size={26} />
                <span className="closing-start-text">
                  <strong>JAFARI {name(id)}</strong>
                  <small>{t.products[id].category}</small>
                </span>
                <ArrowUpRight size={18} aria-hidden="true" className="closing-start-arrow" />
              </a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
