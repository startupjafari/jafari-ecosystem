import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { MARKS } from '../../../../packages/icons/src/geometry';
import { type Copy } from '../content';
import { type Locale, type ProductId } from '../routing';
import { external, org } from '../layout/Accent';
import { SplitText } from '../motion';
import { editorial, type EditorialCopy } from '../copy/editorial';

export const name = (id: ProductId) => id[0]!.toUpperCase() + id.slice(1);
export const pad = (n: number) => String(n).padStart(2, '0');
export const delay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as CSSProperties;

/** Hint for assistive technology after a link that opens in a new tab. */
export function NewTab({ c }: { c: EditorialCopy }) {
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
  art,
  children,
}: {
  /** Page-specific hero visual; the shared J construction drawing when omitted. */
  art?: ReactNode;
  eyebrow: string;
  title: string;
  lead: string;
  meta?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section className={`page-hero ${className}`.trim()}>
      {art ?? <HeroArt />}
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

export function Legal({ kind, t, locale }: { kind: 'privacy' | 'terms'; t: Copy; locale: Locale }) {
  const c = editorial[locale];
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
