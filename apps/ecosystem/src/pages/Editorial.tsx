import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, Code2, ExternalLink, Globe2 } from 'lucide-react';
import { MARKS } from '../../../../packages/icons/src/geometry';
import { copy, meta, type Copy } from '../content';
import { href, ids, locales, type Locale, type ProductId } from '../routing';
import { Mark } from '../Logo';
import { Code, Section } from '../components';
import { external, org } from '../layout/Accent';
import { SplitText, useReducedMotion } from '../motion';
import { editorial, type EditorialCopy } from '../copy/editorial';

const name = (id: ProductId) => id[0]!.toUpperCase() + id.slice(1);
const pad = (n: number) => String(n).padStart(2, '0');
const delay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as CSSProperties;

/** The editorial strings for the locale of `t` (App passes only `t` to some pages). */
function copyFor(t: Copy, locale?: Locale): EditorialCopy {
  return editorial[locale ?? locales.find((l) => copy[l] === t) ?? 'en'];
}

/** Hint for assistive technology after a link that opens in a new tab. */
function NewTab({ c }: { c: EditorialCopy }) {
  return <span className="sr-only"> {c.newTab}</span>;
}

/**
 * Scroll-spy: the index of the last element (by id) whose top has passed a horizontal line at
 * `line` × viewport height, or -1 above the first one. `null` until it runs on the client (and
 * while `enabled` is false), so the server HTML has no active item.
 * No scroll listener: an IntersectionObserver with a 1 % band around the line fires whenever an
 * element crosses it, and only then are the element tops read.
 */
export function useScrollSpy(
  elementIds: readonly string[],
  { line = 0.3, enabled = true }: { line?: number; enabled?: boolean } = {},
): number | null {
  const [active, setActive] = useState<number | null>(null);
  const key = elementIds.join(' ');
  useEffect(() => {
    if (!enabled || !('IntersectionObserver' in window)) return;
    const els = key
      .split(' ')
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const update = () => {
      const y = innerHeight * line;
      let index = -1;
      els.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= y + 1) index = i;
      });
      setActive(index);
    };
    const top = Math.round(line * 100);
    const io = new IntersectionObserver(update, {
      rootMargin: `-${top}% 0px -${Math.max(0, 99 - top)}% 0px`,
    });
    els.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      setActive(null);
    };
  }, [key, line, enabled]);
  return enabled ? active : null;
}

/** The J as a construction drawing: a few grid lines, the path drawn on load, the module. */
function HeroArt() {
  const m = MARKS.jafari;
  const box = m.moduleBox;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  return (
    <div
      className="page-hero-art"
      aria-hidden="true"
      data-parallax
      style={{ '--parallax': '18px' } as CSSProperties}
    >
      <svg viewBox="-2 -2 28 28" data-draw="load">
        <g className="page-hero-guides">
          <path d="M-2 2H26M-2 22H26M2 -2V26M22 -2V26" pathLength={1} />
          <path
            d={`M-2 ${cy}H26M${cx} -2V26`}
            pathLength={1}
            style={{ '--i': 1 } as CSSProperties}
          />
        </g>
        <path
          className="page-hero-path"
          d={m.path}
          pathLength={1}
          style={{ '--i': 2 } as CSSProperties}
        />
        <path className="page-hero-module" d={m.module} />
      </svg>
    </div>
  );
}

/**
 * Shared hero of the editorial pages: eyebrow with the module motif, a kinetic `h1` (the only
 * load-triggered headline on the page), a lead that is painted at once (LCP) and optional extras.
 */
export function PageHero({
  eyebrow,
  title,
  lead,
  meta: metaLine,
  className = '',
  children,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  meta?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section className={`page-hero ${className}`.trim()}>
      <HeroArt />
      <div className="container page-hero-inner">
        <div className="page-hero-copy" data-vt="hero">
          <p className="eyebrow page-hero-eyebrow">
            <span className="page-hero-motif" aria-hidden="true">
              <i />
              <b />
            </span>
            {eyebrow}
          </p>
          <SplitText as="h1" text={title} />
          <p className="hero-lead page-hero-lead">{lead}</p>
          {metaLine && <p className="page-hero-meta mono">{metaLine}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

/** A small path-and-module drawing for the large bento cell; draws itself when revealed. */
function ModuleDiagram() {
  return (
    <svg className="about-diagram" viewBox="0 0 240 120" aria-hidden="true" data-reveal="draw">
      <path d="M8 96H72V40H136V72H200" pathLength={1} />
      {(['charts', 'storage', 'nano', 'terminal'] as const).map((id, i) => {
        const [x, y] = (
          [
            [72, 96],
            [72, 40],
            [136, 72],
            [200, 72],
          ] as const
        )[i]!;
        return (
          <rect
            key={id}
            className="about-diagram-module"
            data-product={id}
            x={x - 7}
            y={y - 7}
            width={14}
            height={14}
            rx={3}
            style={{ '--i': i } as CSSProperties}
          />
        );
      })}
    </svg>
  );
}

export function About({ locale, t }: { locale: Locale; t: Copy }) {
  const c = copyFor(t, locale);
  return (
    <div className="editorial about-page">
      <PageHero eyebrow={t.nav.about} title={t.about.title} lead={t.about.lead} />

      <Section eyebrow={c.about.storyEyebrow} title={t.about.authorTitle} className="about-story">
        <div className="about-story-grid">
          <aside className="about-author" data-reveal="scale" data-spotlight>
            <div className="about-monogram" aria-hidden="true">
              <span>MJ</span>
              <i />
            </div>
            <p className="about-author-name">{t.about.author}</p>
            <p className="about-author-role mono">{c.about.role}</p>
            <a className="text-link" href={org} {...external}>
              github.com/startupjafari
              <ArrowUpRight size={15} aria-hidden="true" />
              <NewTab c={c} />
            </a>
          </aside>
          <div className="about-story-body">
            <p className="about-statement" data-reveal>
              {t.about.body}
            </p>
            <p className="about-manifesto" data-reveal="mask" style={delay(80)}>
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
            <li key={title} className="bento-cell" data-spotlight>
              <span className="bento-index mono" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <h3>{title}</h3>
              <p>{body}</p>
              {i === 0 && <ModuleDiagram />}
            </li>
          ))}
        </ul>
      </Section>

      <Section eyebrow={c.about.familyEyebrow} title={t.about.facts} className="about-family">
        <div className="ecosystem-hairline" aria-hidden="true" />
        <ul className="family-grid" data-reveal-stagger>
          {ids.map((id) => (
            <li key={id}>
              <a
                className="family-card"
                href={href(locale, `products/${id}`)}
                data-product={id}
                data-spotlight
              >
                <span className="family-top">
                  <span className="family-mark">
                    <Mark product={id} size={30} />
                  </span>
                  <ArrowRight className="family-arrow" size={18} aria-hidden="true" />
                </span>
                <h3>JAFARI {name(id)}</h3>
                <span className="family-category mono">{t.products[id].category}</span>
                <span className="family-summary">{t.products[id].summary}</span>
                <span className="family-meta">
                  <span className="stage-pill">{t.products[id].stage}</span>
                  <span className="mono">v{meta[id].version}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        eyebrow={c.about.contactEyebrow}
        title={t.about.contact}
        lead={t.about.contactBody}
        className="about-contact"
      >
        <ul className="closing-products about-issues" data-reveal-stagger>
          {ids.map((id) => (
            <li key={id}>
              <a href={meta[id].repo + '/issues'} data-product={id} data-spotlight {...external}>
                <Mark product={id} size={22} />
                {name(id)}
                <ExternalLink size={13} aria-hidden="true" />
                <NewTab c={c} />
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

/** Which product each recorded measurement belongs to, and where its source is. */
const evidence: { product: ProductId; source: string }[] = [
  { product: 'charts', source: meta.charts.repo + '/blob/main/benchmarks/size.json' },
  {
    product: 'terminal',
    source: meta.terminal.repo + '/blob/main/docs/testing/benchmarks/2026-11-30-phase3-ssh.md',
  },
  { product: 'nano', source: meta.nano.repo + '/blob/main/docs/REPORT.md' },
];

export function Engineering({ t, locale }: { t: Copy; locale?: Locale }) {
  const c = copyFor(t, locale);
  const reduced = useReducedMotion();
  const stepIds = t.engineering.principles.map((_, i) => `principle-${i + 1}`);
  // The step crossing the middle of the viewport is the current one; the rail fills up to it.
  const active = useScrollSpy(stepIds, { line: 0.55, enabled: !reduced });
  return (
    <div className="editorial engineering-page">
      <PageHero eyebrow={t.nav.engineering} title={t.engineering.title} lead={t.engineering.lead} />

      <Section
        eyebrow={c.engineering.principlesEyebrow}
        title={t.home.principleTitle}
        className="eng-principles"
      >
        <div className="eng-track" data-spy={active === null ? undefined : ''}>
          <ol className="eng-steps">
            {t.engineering.principles.map(([title, body], i) => (
              <li
                key={title}
                id={stepIds[i]}
                className="eng-step"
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
                  <span className="mono">{pad(i + 1)}</span>
                </span>
                <div className="eng-step-body" data-reveal>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section
        eyebrow={c.engineering.evidenceEyebrow}
        title={t.engineering.evidence}
        lead={t.engineering.evidenceLead}
        className="eng-evidence"
      >
        <ul className="evidence-grid" data-reveal-stagger>
          {t.engineering.benchmarks.map(([value, label, note], i) => {
            const e = evidence[i]!;
            return (
              <li key={value} className="evidence-card" data-product={e.product} data-spotlight>
                <span className="evidence-product">
                  <Mark product={e.product} size={20} />
                  {name(e.product)}
                </span>
                <strong className="evidence-value">{value}</strong>
                <h3>{label}</h3>
                <p className="evidence-note">
                  <span className="mono">{c.engineering.conditions}</span>
                  {note}
                </p>
                <a className="text-link" href={e.source} {...external}>
                  {t.ui.openSource}
                  <ArrowUpRight size={14} aria-hidden="true" />
                  <NewTab c={c} />
                </a>
              </li>
            );
          })}
        </ul>
      </Section>
    </div>
  );
}

export function Docs({ locale, t }: { locale: Locale; t: Copy }) {
  const c = copyFor(t, locale);
  return (
    <div className="editorial docs-page">
      <PageHero eyebrow={t.nav.docs} title={t.docs.title} lead={t.docs.lead}>
        <nav className="docs-jump" aria-label={c.docs.jump}>
          {ids.map((id) => (
            <a key={id} href={`#docs-${id}`} data-product={id}>
              <Mark product={id} size={18} />
              {name(id)}
            </a>
          ))}
        </nav>
      </PageHero>

      <Section eyebrow={c.docs.eyebrow} title={t.docs.choose} className="docs-hub">
        <p className="docs-note" data-reveal>
          <Globe2 size={18} aria-hidden="true" />
          <span>{t.docs.sourceLanguage}</span>
        </p>
        <div className="docs-grid">
          {ids.map((id) => {
            const note = c.docs.notes[id];
            const upstream: [string, string][] = [
              [t.docs.first, meta[id].repo + '#readme'],
              [t.docs.api, meta[id].docs],
              [t.docs.troubleshoot, meta[id].repo + '/issues'],
            ];
            return (
              <article
                key={id}
                id={`docs-${id}`}
                className="docs-card"
                data-product={id}
                data-spotlight
                data-reveal
              >
                <header className="docs-card-head">
                  <span className="docs-card-mark">
                    <Mark product={id} size={26} />
                  </span>
                  <h3>JAFARI {name(id)}</h3>
                  <span className="docs-card-release">
                    <span className="stage-pill">{t.products[id].stage}</span>
                    <span className="mono">v{meta[id].version}</span>
                  </span>
                </header>
                <p className="docs-card-summary">{t.products[id].summary}</p>
                {note && <p className="docs-card-note">{note}</p>}
                <div className="docs-quick">
                  <p className="docs-quick-label mono">{c.docs.quickStart}</p>
                  <Code code={meta[id].command} t={t} />
                </div>
                <ul className="docs-links">
                  <li>
                    <a href={href(locale, `products/${id}`) + '#get-started'}>
                      <Code2 size={17} aria-hidden="true" />
                      <span>
                        {t.docs.install}
                        <small>{c.docs.overview}</small>
                      </span>
                      <ArrowRight className="docs-link-icon" size={16} aria-hidden="true" />
                    </a>
                  </li>
                  {upstream.map(([label, url]) => (
                    <li key={label}>
                      <a href={url} {...external}>
                        <ExternalLink size={16} aria-hidden="true" />
                        <span>
                          {label}
                          <small>{t.docs.external}</small>
                        </span>
                        <ArrowUpRight className="docs-link-icon" size={16} aria-hidden="true" />
                        <NewTab c={c} />
                      </a>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

export function Legal({
  kind,
  t,
  locale,
}: {
  kind: 'privacy' | 'terms';
  t: Copy;
  locale?: Locale;
}) {
  const c = copyFor(t, locale);
  const sections = t.legal[kind];
  const sectionIds = sections.map((_, i) => `${kind}-${i + 1}`);
  const active = useScrollSpy(sectionIds, { line: 0.3 });
  return (
    <div className="editorial legal-page">
      <PageHero
        className="page-hero-compact"
        eyebrow={kind === 'privacy' ? t.ui.privacy : t.ui.terms}
        title={kind === 'privacy' ? t.legal.privacyTitle : t.legal.termsTitle}
        lead={kind === 'privacy' ? t.legal.privacyLead : t.legal.termsLead}
        meta={t.ui.updated}
      />
      <div className="legal-progress scroll-progress" aria-hidden="true" />
      <div className="container legal-layout">
        <nav className="legal-toc" aria-labelledby={`${kind}-toc`}>
          <p className="legal-toc-title mono" id={`${kind}-toc`}>
            {c.onThisPage}
          </p>
          <ol>
            {sections.map(([title], i) => (
              <li key={title}>
                <a href={`#${sectionIds[i]}`} aria-current={active === i ? 'location' : undefined}>
                  <span className="mono" aria-hidden="true">
                    {pad(i + 1)}
                  </span>
                  <span>{title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="legal-article">
          {sections.map(([title, body], i) => (
            <section key={title} id={sectionIds[i]} className="legal-section">
              <h2>
                <span className="legal-number mono" aria-hidden="true">
                  {pad(i + 1)}
                </span>
                {title}
              </h2>
              <p>{body}</p>
            </section>
          ))}
          <a
            className="text-link legal-support"
            href={`${org}/jafari-ecosystem/issues`}
            {...external}
          >
            {t.ui.support}
            <ArrowUpRight size={15} aria-hidden="true" />
            <NewTab c={c} />
          </a>
        </article>
      </div>
    </div>
  );
}
