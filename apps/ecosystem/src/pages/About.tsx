import { useEffect, useRef, type CSSProperties, type RefObject } from 'react';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import { MARKS, type MarkId } from '../../../../packages/icons/src/geometry';
import { meta, type Copy } from '../content';
import { href, ids, type Locale, type ProductId } from '../routing';
import { Mark } from '../Logo';
import { MiniGraphic } from '../demos';
import { Section } from '../components';
import { external, org } from '../layout/Accent';
import { SplitText, hasFinePointer, prefersReducedMotion, useInView } from '../motion';
import { editorial } from '../copy/editorial';
import { about } from '../copy/about';
import { NewTab, PageHero, delay, name, pad } from './Editorial';

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/* ---- Hero: the family assembles --------------------------------------------------------------
 * One square stage of 640 × 640 user units. The JAFARI monogram sits in the middle, the four
 * product marks lock into a 2 × 2 formation around it. Every mark is drawn at the same ratio of
 * its tile, so the modules of the four product marks land on one rectangle: the construction
 * lines run through them ("one DNA") and the idle light orbits along that rectangle.
 */
const STAGE = 640;
const TILE = 144;
const HUB = 176;
/** Share of a tile taken by the mark's 24-unit box. */
const MARK = 0.64;
const SPOT: Record<MarkId, readonly [number, number]> = {
  jafari: [320, 320],
  charts: [140, 140],
  storage: [500, 140],
  nano: [140, 500],
  terminal: [500, 500],
};
/** Direction each product flies in from (−1…1 per axis), outwards from the hub. */
const FROM: Record<ProductId, readonly [number, number]> = {
  charts: [-1, -1],
  storage: [1, -1],
  nano: [-1, 1],
  terminal: [1, 1],
};
const tileSize = (id: MarkId) => (id === 'jafari' ? HUB : TILE);
/** Centre of a mark's module in stage units. */
function moduleCentre(id: MarkId): [number, number] {
  const [cx, cy] = SPOT[id];
  const size = tileSize(id) * MARK;
  const scale = size / 24;
  const b = MARKS[id].moduleBox;
  return [
    cx - size / 2 + (b.x + b.width / 2) * scale,
    cy - size / 2 + (b.y + b.height / 2) * scale,
  ];
}
const MODULES = Object.fromEntries(
  (['jafari', ...ids] as MarkId[]).map((id) => [id, moduleCentre(id)]),
) as Record<MarkId, [number, number]>;
const r1 = (n: number) => Math.round(n * 10) / 10;
const pt = ([x, y]: readonly [number, number]) => `${r1(x)} ${r1(y)}`;
/** The rectangle through the four product modules (closed, clockwise from Charts). */
const DNA = `M${pt(MODULES.charts)} L${pt(MODULES.storage)} L${pt(MODULES.terminal)} L${pt(MODULES.nano)} Z`;
/** Routes from the hub to each product: out of the hub's top or bottom, then along the row. */
const ROUTES: Record<ProductId, string> = {
  charts: 'M300 232V172a32 32 0 0 0-32-32H212',
  storage: 'M340 232V172a32 32 0 0 1 32-32H428',
  nano: 'M300 408V468a32 32 0 0 1-32 32H212',
  terminal: 'M340 408V468a32 32 0 0 0 32 32H428',
};
/** Secondary routes out of the hub's sides into the column below/above each product. */
const SIDE_ROUTES = [
  'M232 300H172a32 32 0 0 1-32-32V212',
  'M408 300H468a32 32 0 0 0 32-32V212',
  'M232 340H172a32 32 0 0 0-32 32V428',
  'M408 340H468a32 32 0 0 1 32 32V428',
];
const pct = (n: number) => `${r1((n / STAGE) * 100)}%`;

function Tile({ id, i }: { id: MarkId; i: number }) {
  const [cx, cy] = SPOT[id];
  const size = tileSize(id);
  const m = MARKS[id];
  const product = id === 'jafari' ? undefined : id;
  const [fx, fy] = product ? FROM[product] : [0, 0];
  return (
    <div
      className={`fm-tile fm-tile-${id}`}
      data-product={product}
      style={vars({
        left: pct(cx - size / 2),
        top: pct(cy - size / 2),
        width: pct(size),
        '--i': i,
        '--fx': fx,
        '--fy': fy,
      })}
    >
      <div className="fm-tile-body">
        <svg viewBox="0 0 24 24" focusable="false">
          <path className="fm-mark-path" d={m.path} fillRule="evenodd" />
          <path className="fm-mark-module" d={m.module} />
        </svg>
      </div>
    </div>
  );
}

/** The hero visual: decorative, pointer parallax on fine pointers, static under reduced motion. */
function FamilyFormation() {
  const ref = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: false, rootMargin: '0px' });
  useEffect(() => {
    const el = stage.current;
    if (!el || !visible || !hasFinePointer() || prefersReducedMotion()) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      raf = 0;
      el.style.setProperty('--px', x.toFixed(3));
      el.style.setProperty('--py', y.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      x = (e.clientX / innerWidth) * 2 - 1;
      y = (e.clientY / innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    addEventListener('pointermove', onMove, { passive: true });
    return () => {
      removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [visible]);
  const marks: MarkId[] = ['jafari', ...ids];
  return (
    <div className="about-formation" aria-hidden="true" ref={ref}>
      <div className="fm-stage" ref={stage}>
        <div className="fm-aura" />
        <svg className="fm-back" viewBox={`0 0 ${STAGE} ${STAGE}`} focusable="false">
          <g className="fm-grid">
            {Array.from({ length: 15 }, (_, k) => 40 + k * 40).map((v) => (
              <path key={v} d={`M${v} 0V${STAGE}M0 ${v}H${STAGE}`} />
            ))}
          </g>
          <circle className="fm-ring" cx={320} cy={320} r={236} pathLength={1} />
          <circle className="fm-ring fm-ring-dashed" cx={320} cy={320} r={300} />
          {[
            [40, 40],
            [600, 40],
            [40, 600],
            [600, 600],
          ].map(([x, y]) => (
            <path
              key={`${x}${y}`}
              className="fm-cross"
              d={`M${x! - 7} ${y}h14M${x} ${y! - 7}v14`}
            />
          ))}
          {SIDE_ROUTES.map((d, i) => (
            <path
              key={d}
              className="fm-route fm-route-side"
              d={d}
              pathLength={1}
              style={vars({ '--i': i })}
            />
          ))}
          {ids.map((id, i) => (
            <path
              key={id}
              className="fm-route"
              data-product={id}
              d={ROUTES[id]}
              pathLength={1}
              style={vars({ '--i': i })}
            />
          ))}
        </svg>
        <div className="fm-glows" data-loop>
          {marks.map((id, i) => {
            const [cx, cy] = SPOT[id];
            return (
              <i
                key={id}
                data-product={id === 'jafari' ? undefined : id}
                style={vars({ left: pct(cx), top: pct(cy), '--i': i })}
              />
            );
          })}
        </div>
        {marks.map((id, i) => (
          <Tile key={id} id={id} i={i} />
        ))}
        <svg className="fm-front" viewBox={`0 0 ${STAGE} ${STAGE}`} focusable="false">
          <path
            className="fm-guide"
            d={`M8 ${r1(MODULES.charts[1])}H632M8 ${r1(MODULES.nano[1])}H632M${r1(MODULES.nano[0])} 8V632M${r1(MODULES.storage[0])} 8V632`}
            pathLength={1}
          />
          <path className="fm-dna" d={DNA} pathLength={1} />
          {ids.map((id, i) => {
            const [x, y] = MODULES[id];
            return (
              <rect
                key={id}
                className="fm-module-ring"
                data-product={id}
                x={r1(x - 11)}
                y={r1(y - 11)}
                width={22}
                height={22}
                rx={4}
                style={vars({ '--i': i })}
              />
            );
          })}
        </svg>
        <svg className="fm-loop" viewBox={`0 0 ${STAGE} ${STAGE}`} focusable="false" data-loop>
          <path className="fm-orbit fm-orbit-soft" d={DNA} pathLength={100} />
          <path className="fm-orbit" d={DNA} pathLength={100} />
          {ids.map((id, i) => (
            <path
              key={id}
              className="beam fm-beam"
              data-product={id}
              d={ROUTES[id]}
              pathLength={100}
              style={vars({ '--i': i })}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

/* ---- Story: the statement lights up word by word while it is read ---------------------------- */
function Statement({ text }: { text: string }) {
  const words = text.split(' ');
  const n = words.length;
  return (
    <p className="about-statement">
      {words.map((w, i) => {
        // Each word lights over its own slice of the paragraph's scroll range (see about.css).
        const start = 6 + (i / n) * 46;
        return (
          <span
            key={i}
            className="about-word"
            style={vars({ '--a': `${r1(start)}%`, '--b': `${r1(start + 9)}%` })}
          >
            {w}
            {i < n - 1 ? ' ' : ''}
          </span>
        );
      })}
    </p>
  );
}

/* ---- Principles: one small drawing per card ---------------------------------------------------- */
function PrincipleArt({ i, caption }: { i: number; caption: string }) {
  if (i === 0) {
    // Control stays with you: work circulates inside one machine and never leaves its boundary.
    const loop =
      'M214 110H286a22 22 0 0 1 22 22v36a22 22 0 0 1-22 22H214a22 22 0 0 1-22-22v-36a22 22 0 0 1 22-22Z';
    return (
      <svg
        className="pr-art pr-art-local"
        viewBox="0 0 360 280"
        focusable="false"
        data-reveal="draw"
      >
        <rect className="pr-frame pr-frame-outer" x={8} y={8} width={344} height={264} rx={30} />
        <rect className="pr-frame" x={32} y={30} width={296} height={220} rx={18} pathLength={1} />
        <path className="pr-axis" d="M32 62H328" />
        {[0, 1, 2].map((k) => (
          <circle key={k} className="pr-dot" cx={52 + k * 14} cy={46} r={3.5} />
        ))}
        {[0, 1, 2].map((k) => (
          <g key={k} className="pr-object" style={vars({ '--i': k })}>
            <rect className="pr-block" x={56} y={88 + k * 40} width={88} height={26} rx={7} />
            <rect
              className="pr-block-module"
              x={64}
              y={96 + k * 40}
              width={10}
              height={10}
              rx={2}
            />
            <path className="pr-axis" d={`M82 ${101 + k * 40}H132`} />
            <path
              className="pr-line"
              d={`M144 ${101 + k * 40}H192`}
              pathLength={1}
              style={vars({ '--i': 2 + k })}
            />
          </g>
        ))}
        <path className="pr-line" d={loop} pathLength={1} style={vars({ '--i': 4 })} />
        <path className="beam pr-beam" d={loop} pathLength={100} />
        <rect className="pr-module" x={238} y={138} width={24} height={24} rx={5} />
        <path className="pr-axis" d="M56 226H144M214 226H308" />
      </svg>
    );
  }
  if (i === 1)
    // Proof before promises: a measured series, a confidence band and a check.
    return (
      <svg className="pr-art" viewBox="0 0 360 220" focusable="false" data-reveal="draw">
        {[52, 100, 148].map((y) => (
          <path key={y} className="pr-axis" d={`M28 ${y}H332`} />
        ))}
        <path
          className="pr-band"
          d="M28 150 C90 140 120 96 180 98 S280 60 332 50 V86 C280 96 230 130 180 132 S90 170 28 176 Z"
        />
        <path
          className="pr-line"
          d="M28 162 C90 154 120 114 180 114 S280 76 332 68"
          pathLength={1}
        />
        {[
          [28, 162],
          [104, 140],
          [180, 114],
          [256, 92],
          [332, 68],
        ].map(([x, y], k) => (
          <rect
            key={k}
            className="pr-point"
            x={x! - 4}
            y={y! - 4}
            width={8}
            height={8}
            rx={2}
            style={vars({ '--i': k })}
          />
        ))}
        <path className="pr-scan" d="M0 20V200" />
        <path
          className="pr-check"
          d="M262 168l14 14 30-32"
          pathLength={1}
          style={vars({ '--i': 4 })}
        />
      </svg>
    );
  // One thoughtful system: four marks on one grid, their modules on one line.
  return (
    <svg
      className="pr-art pr-art-system"
      viewBox="0 0 360 220"
      focusable="false"
      data-reveal="draw"
    >
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
        <path key={k} className="pr-axis" d={`M${20 + k * 40} 24V196`} />
      ))}
      <path className="pr-line" d="M12 59.25H348" pathLength={1} />
      {ids.map((id, k) => (
        <g
          key={id}
          data-product={id}
          transform={`translate(${28 + k * 80} 48) scale(3)`}
          className="pr-mark"
          style={vars({ '--i': k })}
        >
          <path d={MARKS[id].path} fillRule="evenodd" />
          <path className="pr-mark-module" d={MARKS[id].module} />
        </g>
      ))}
      <path className="beam pr-beam" d="M12 59.25H348" pathLength={100} />
      <text className="pr-caption" x={20} y={214}>
        {caption}
      </text>
    </svg>
  );
}

/* ---- Product family: a sticky band that moves sideways as the page scrolls --------------------- */
function useBandFocus(scroller: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    // When a card gets keyboard focus in band mode, scroll the page to where that card is shown.
    const onFocus = (e: FocusEvent) => {
      const track = el.querySelector<HTMLElement>('.family-track');
      if (!track || getComputedStyle(track).animationName === 'none') return;
      const cards = [...track.querySelectorAll<HTMLElement>('.family-card')];
      const k = cards.findIndex((c) => c.contains(e.target as Node));
      if (k < 0) return;
      const top = el.getBoundingClientRect().top + scrollY;
      const travel = el.offsetHeight - innerHeight;
      scrollTo({ top: top + (travel * k) / Math.max(1, cards.length - 1), behavior: 'instant' });
    };
    el.addEventListener('focusin', onFocus);
    return () => el.removeEventListener('focusin', onFocus);
  }, [scroller]);
}

function Family({ locale, t }: { locale: Locale; t: Copy }) {
  const c = editorial[locale];
  const a = about[locale];
  const scroller = useRef<HTMLDivElement>(null);
  useBandFocus(scroller);
  return (
    <section className="section about-family" aria-labelledby="about-family-title">
      <div className="family-scroller" ref={scroller}>
        <div className="family-sticky">
          <div className="family-glows" aria-hidden="true">
            {ids.map((id, i) => (
              <i key={id} data-product={id} style={vars({ '--i': i })} />
            ))}
          </div>
          <div className="container family-head">
            <div className="section-heading">
              <p className="eyebrow" data-reveal="fade">
                {c.about.familyEyebrow}
              </p>
              <SplitText as="h2" text={t.about.facts} trigger="reveal" id="about-family-title" />
            </div>
            <ol className="family-progress" aria-hidden="true">
              {ids.map((id, i) => (
                <li key={id} data-product={id} style={vars({ '--i': i })}>
                  <Mark product={id} size={16} />
                  <span>{name(id)}</span>
                </li>
              ))}
            </ol>
          </div>
          <ul className="family-track" aria-label={a.familyList} data-reveal-stagger>
            {ids.map((id, i) => (
              <li key={id} data-product={id} style={vars({ '--i': i })}>
                <a className="family-card" href={href(locale, `products/${id}`)} data-spotlight>
                  <span className="family-card-glow" aria-hidden="true" />
                  <span className="family-card-top">
                    <span className="family-mark" aria-hidden="true">
                      <Mark product={id} size={34} />
                    </span>
                    <span className="num-badge" aria-hidden="true">
                      {pad(i + 1)}
                    </span>
                  </span>
                  <span className="family-visual" aria-hidden="true">
                    <MiniGraphic product={id} />
                  </span>
                  <span className="family-card-body">
                    <span className="family-name">JAFARI {name(id)}</span>
                    <span className="family-category">{t.products[id].category}</span>
                    <span className="family-summary">{t.products[id].summary}</span>
                  </span>
                  <span className="family-card-foot">
                    <span className="family-meta">
                      <span className="stage-pill">{t.products[id].stage}</span>
                      <span className="mono">
                        v{meta[id].version} · {meta[id].tech}
                      </span>
                    </span>
                    <span className="family-link">
                      {a.productLink}
                      <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div className="family-rail" aria-hidden="true">
            <i />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---- Contact: the closing moment --------------------------------------------------------------- */
function Contact({ locale, t }: { locale: Locale; t: Copy }) {
  const c = editorial[locale];
  const a = about[locale];
  return (
    <section className="section about-contact">
      <div className="container">
        <div className="contact-panel" data-reveal="scale">
          <div className="contact-glows" aria-hidden="true">
            {ids.map((id) => (
              <i key={id} data-product={id} />
            ))}
          </div>
          <div className="contact-copy">
            <p className="eyebrow" data-reveal="fade">
              {c.about.contactEyebrow}
            </p>
            <SplitText as="h2" text={t.about.contact} trigger="reveal" />
            <p className="lead" data-reveal style={delay(140)}>
              {t.about.contactBody}
            </p>
          </div>
          <ul className="contact-links" data-reveal-stagger style={delay(220)}>
            {ids.map((id) => (
              <li key={id}>
                <a href={meta[id].repo + '/issues'} data-product={id} data-spotlight {...external}>
                  <span className="contact-mark" aria-hidden="true">
                    <Mark product={id} size={24} />
                  </span>
                  <span className="contact-link-text">
                    <strong>JAFARI {name(id)}</strong>
                    <small className="mono">
                      {meta[id].repo.replace('https://github.com/', '')}
                    </small>
                  </span>
                  <span className="contact-cta">
                    {a.openIssue}
                    <ExternalLink size={14} aria-hidden="true" />
                  </span>
                  <NewTab c={c} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function About({ locale, t }: { locale: Locale; t: Copy }) {
  const c = editorial[locale];
  const a = about[locale];
  return (
    <div className="editorial about-page">
      <PageHero
        className="about-hero"
        eyebrow={t.nav.about}
        title={t.about.title}
        lead={t.about.lead}
        art={<FamilyFormation />}
      />

      <Section eyebrow={c.about.storyEyebrow} title={t.about.authorTitle} className="about-story">
        <div className="about-story-grid">
          <aside className="about-author" data-reveal="scale" data-spotlight>
            <span className="about-author-glow" aria-hidden="true" />
            <div className="about-author-head">
              <div className="about-monogram" aria-hidden="true">
                <span>MJ</span>
                <i />
              </div>
              <div>
                <p className="about-author-name">{t.about.author}</p>
                <p className="about-author-role">{c.about.role}</p>
              </div>
            </div>
            <ul className="about-author-stats">
              {t.home.stats.slice(0, 2).map(([n, label]) => (
                <li key={label}>
                  <strong className="mono">{n}</strong>
                  <span>{label}</span>
                </li>
              ))}
            </ul>
            <div className="about-author-marks" aria-hidden="true">
              {ids.map((id) => (
                <span key={id} data-product={id}>
                  <Mark product={id} size={18} />
                </span>
              ))}
            </div>
            <a className="text-link" href={org} {...external}>
              github.com/startupjafari
              <ArrowUpRight size={15} aria-hidden="true" />
              <NewTab c={c} />
            </a>
          </aside>
          <div className="about-story-body">
            <Statement text={t.about.body} />
            <p className="about-manifesto" data-reveal="mask">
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
            <li key={title} className="about-principle" data-spotlight>
              <div className="pr-stage" aria-hidden="true" data-loop>
                <PrincipleArt i={i} caption={a.gridCaption} />
              </div>
              <div className="pr-copy">
                <span className="num-badge" aria-hidden="true">
                  {pad(i + 1)}
                </span>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Family locale={locale} t={t} />
      <Contact locale={locale} t={t} />
    </div>
  );
}
