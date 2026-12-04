import { useEffect, useRef, type CSSProperties, type RefObject } from 'react';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import { MARKS } from '../../../../packages/icons/src/geometry';
import { meta, type Copy } from '../content';
import { href, ids, type Locale, type ProductId } from '../routing';
import { Mark } from '../Logo';
import { Section } from '../components';
import { external, org } from '../layout/Accent';
import {
  SplitText,
  hasFinePointer,
  prefersReducedMotion,
  useCountUp,
  useReducedMotion,
} from '../motion';
import { editorial } from '../copy/editorial';
import { engineering, type EngineeringCopy } from '../copy/engineering';
import { NewTab, PageHero, delay, name, pad, useScrollSpy } from './Editorial';

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Which product each recorded measurement belongs to, and where its source is. */
const evidence: { product: ProductId; source: string }[] = [
  { product: 'charts', source: meta.charts.repo + '/blob/main/benchmarks/size.json' },
  {
    product: 'terminal',
    source: meta.terminal.repo + '/blob/main/docs/testing/benchmarks/2026-11-30-phase3-ssh.md',
  },
  { product: 'nano', source: meta.nano.repo + '/blob/main/docs/REPORT.md' },
];

/*
 * One motif per layer, drawn on the face of the slab (viewBox 0 0 100 100):
 * a measured line (performance), typed cells (reliability), a focus ring (accessibility) and a
 * single prompt (simplicity). Strokes do not scale, so the drawing stays crisp at any size.
 */
function LayerFace({ index }: { index: number }) {
  if (index === 0)
    return (
      <>
        <path
          className="eng-face-grid"
          d="M14 30H86M14 50H86M14 70H86M30 14V86M50 14V86M70 14V86"
        />
        <path className="eng-face-line" d="M14 74L30 62L44 66L58 44L72 48L86 24" />
        <circle className="eng-face-dot" cx={58} cy={44} r={3.2} />
        <circle className="eng-face-dot" cx={86} cy={24} r={3.2} />
      </>
    );
  if (index === 1)
    return (
      <>
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={`${r}-${c}`}
              className={r === 1 && c === 1 ? 'eng-face-fill' : 'eng-face-cell'}
              x={16 + c * 24}
              y={16 + r * 24}
              width={20}
              height={20}
              rx={3}
            />
          )),
        )}
      </>
    );
  if (index === 2)
    return (
      <>
        <rect className="eng-face-cell" x={24} y={36} width={52} height={28} rx={6} />
        <rect className="eng-face-ring" x={17} y={29} width={66} height={42} rx={11} />
        <path className="eng-face-line" d="M36 50H64" />
      </>
    );
  return (
    <>
      <path className="eng-face-line" d="M20 36L32 46L20 56" />
      <path className="eng-face-grid" d="M40 46H70M20 70H62M20 80H48" />
      <rect className="eng-face-fill" x={74} y={39} width={8} height={14} rx={1.5} />
    </>
  );
}

/**
 * The page's principles as an exploded stack of four slabs in CSS 3D, annotated like a
 * technical drawing (leader lines, a dimension line, a figure caption). Decorative: hidden from
 * assistive technology, the principles themselves are in the text. `active` highlights one layer.
 *
 * variant "hero": the slabs assemble and separate on load (CSS only, starts at first paint),
 * the callouts draw themselves; "scene": static, follows the principle being read;
 * "closing": collapses into one assembled stack, the J on top, when it scrolls in.
 * The slabs are 3D (orthographic, so their corners are at known positions); the annotations are
 * a flat overlay placed at those positions, which keeps the text crisp. The pointer tilt turns
 * both together as one flattened drawing.
 */
function LayerStack({
  c,
  variant,
  active,
}: {
  c: EngineeringCopy;
  variant: 'hero' | 'scene' | 'closing';
  active?: number | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useTilt(ref, variant === 'hero');
  const highlighted = active === null || active === undefined || active < 0 ? undefined : active;
  return (
    <div
      ref={ref}
      className={`eng-stack eng-stack-${variant}`}
      aria-hidden="true"
      data-active={highlighted}
    >
      <div className="eng-stack-tilt">
        <div className="eng-stage">
          <span className="eng-ground" />
          {ids.map((id, i) => (
            <div
              key={id}
              className="eng-layer"
              data-product={id}
              data-current={highlighted === i || undefined}
              style={vars({ '--i': i })}
            >
              <div className="eng-slab">
                {variant === 'closing' && i === 0 ? (
                  <svg viewBox="-6 -6 36 36" focusable="false">
                    <path className="eng-face-mark" d={MARKS.jafari.path} fillRule="evenodd" />
                    <path className="eng-face-fill" d={MARKS.jafari.module} />
                  </svg>
                ) : (
                  <svg viewBox="0 0 100 100" focusable="false">
                    <LayerFace index={i} />
                  </svg>
                )}
              </div>
            </div>
          ))}
        </div>
        {variant !== 'closing' && (
          <div className="eng-notes" data-loop>
            {ids.map((id, i) => (
              <span
                key={id}
                className="eng-note"
                data-product={id}
                data-current={highlighted === i || undefined}
                style={vars({ '--i': i })}
              >
                <i className="eng-ext" />
                <i className="eng-callout-line" />
                <b className="eng-callout-dot" />
                <span className="eng-callout-text">
                  <span className="eng-callout-num">{pad(i + 1)}</span>
                  <span className="eng-callout-name">{c.layers[i]}</span>
                </span>
              </span>
            ))}
            <span className="eng-dimension">
              <i />
              <span className="eng-dimension-label">{c.dimension}</span>
            </span>
          </div>
        )}
      </div>
      {variant === 'hero' && <span className="eng-figure">{c.figure}</span>}
    </div>
  );
}

/**
 * Pointer-driven perspective tilt of a decorative visual: writes --tx / --ty (−1…1) for the
 * pointer position across the closest `.page-hero`. One rAF per move, fine pointers only,
 * nothing under reduced motion. The CSS transition smooths the motion.
 */
function useTilt(ref: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = ref.current;
    const scope = el?.closest<HTMLElement>('.page-hero');
    if (!enabled || !el || !scope || !hasFinePointer() || prefersReducedMotion()) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = 0;
      el.style.setProperty('--tx', x.toFixed(3));
      el.style.setProperty('--ty', y.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const r = scope.getBoundingClientRect();
      x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      x = 0;
      y = 0;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    scope.addEventListener('pointermove', onMove, { passive: true });
    scope.addEventListener('pointerleave', onLeave);
    return () => {
      scope.removeEventListener('pointermove', onMove);
      scope.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
    };
  }, [ref, enabled]);
}

/**
 * A recorded value. When it starts with a number (e.g. "37,6 КБ", "214 ms"), the number counts
 * up once when scrolled in; the server HTML and reduced motion show the final value.
 */
function EvidenceValue({ value }: { value: string }) {
  const match = /^(\d+)(?:([.,])(\d+))?(.*)$/.exec(value);
  const number = match ? Number(`${match[1]}.${match[3] ?? 0}`) : 0;
  const decimals = match?.[3]?.length ?? 0;
  const separator = match?.[2] ?? '.';
  const width = value.length - (match?.[4]?.length ?? 0);
  const ref = useCountUp<HTMLSpanElement>(number, {
    duration: 1100,
    // Padded to the final width (tabular figures), so the unit never moves while counting.
    format: (n) => n.toFixed(decimals).replace('.', separator).padStart(width, '0'),
  });
  if (!match) return <strong className="eng-ev-value">{value}</strong>;
  const text = `${match[1]}${match[2] ?? ''}${match[3] ?? ''}`;
  return (
    <strong className="eng-ev-value">
      <span ref={ref}>{text}</span>
      <span className="eng-ev-unit">{match[4]}</span>
    </strong>
  );
}

export function Engineering({ locale, t }: { locale: Locale; t: Copy }) {
  const c = editorial[locale];
  const e = engineering[locale];
  const reduced = useReducedMotion();
  const principles = t.engineering.principles;
  const stepIds = principles.map((_, i) => `principle-${i + 1}`);
  // The step crossing 55 % of the viewport is the current one; the rail and the stack follow it.
  const active = useScrollSpy(stepIds, { line: 0.55, enabled: !reduced });
  const n = principles.length;
  // The coloured rail reaches the current marker (all of it in the static page).
  const fill = active === null ? 1 : Math.max(0, Math.min(n - 1, active)) / (n - 1);
  return (
    <div className="editorial engineering-page">
      <PageHero
        className="eng-hero"
        eyebrow={t.nav.engineering}
        title={t.engineering.title}
        lead={t.engineering.lead}
        art={
          <div className="eng-hero-art">
            <LayerStack c={e} variant="hero" />
          </div>
        }
      />

      <Section
        eyebrow={c.engineering.principlesEyebrow}
        title={t.home.principleTitle}
        className="eng-scene"
        headingClassName="eng-scene-heading"
      >
        <div className="eng-scene-grid">
          <div className="eng-scene-sticky">
            <LayerStack c={e} variant="scene" active={active} />
          </div>
          <div
            className="eng-track"
            data-spy={active === null ? undefined : ''}
            style={vars({ '--fill': fill.toFixed(3) })}
          >
            <span className="eng-rail" aria-hidden="true">
              <i className="eng-rail-fill" />
              <i className="eng-rail-comet" />
            </span>
            <ol className="eng-steps">
              {principles.map(([title, body], i) => (
                <li
                  key={title}
                  id={stepIds[i]}
                  className="eng-step"
                  data-product={ids[i % ids.length]}
                  data-state={
                    active === null
                      ? undefined
                      : i === active
                        ? 'active'
                        : i < active
                          ? 'done'
                          : 'next'
                  }
                >
                  <span className="eng-marker" aria-hidden="true">
                    <span className="num-badge">{pad(i + 1)}</span>
                  </span>
                  <div className="eng-step-body">
                    <h3 data-reveal="mask" style={delay(80)}>
                      {title}
                    </h3>
                    <p className="eng-step-text" data-reveal="mask" style={delay(180)}>
                      {body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      <Section
        eyebrow={c.engineering.evidenceEyebrow}
        title={t.engineering.evidence}
        lead={t.engineering.evidenceLead}
        className="eng-evidence"
      >
        <ul className="eng-ev-grid" data-reveal-stagger>
          {t.engineering.benchmarks.map(([value, label, note], i) => {
            const ev = evidence[i]!;
            return (
              <li key={value} className="eng-ev-card" data-product={ev.product} data-spotlight>
                <span className="eng-ev-glow" aria-hidden="true" />
                <span className="eng-ev-product">
                  <Mark product={ev.product} size={20} />
                  {name(ev.product)}
                </span>
                <EvidenceValue value={value} />
                <h3>{label}</h3>
                <p className="eng-ev-note">
                  <span className="eng-ev-conditions">{e.conditions}</span>
                  {note}
                </p>
                <a className="text-link" href={ev.source} {...external}>
                  {t.ui.openSource}
                  <ArrowUpRight size={14} aria-hidden="true" />
                  <NewTab c={c} />
                </a>
              </li>
            );
          })}
        </ul>
      </Section>

      <section className="eng-closing">
        <div className="container">
          <div className="eng-closing-panel" data-reveal="scale">
            <div className="ecosystem-hairline eng-closing-hairline" aria-hidden="true" />
            <div className="eng-closing-art" data-reveal="fade" style={delay(120)}>
              <LayerStack c={e} variant="closing" />
            </div>
            <div className="eng-closing-copy">
              <p className="eyebrow" data-reveal="fade">
                {e.closingEyebrow}
              </p>
              <SplitText as="h2" text={e.closingTitle} trigger="reveal" />
              <p className="lead" data-reveal style={delay(160)}>
                {e.closingLead}
              </p>
              <div className="eng-closing-actions" data-reveal style={delay(240)}>
                <a className="button" href={href(locale, 'docs')}>
                  <BookOpen size={16} aria-hidden="true" />
                  {t.nav.docs}
                </a>
                <a className="button secondary" href={org} {...external}>
                  GitHub
                  <ArrowUpRight size={16} aria-hidden="true" />
                  <NewTab c={c} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
