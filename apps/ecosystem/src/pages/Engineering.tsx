import { ArrowUpRight } from 'lucide-react';
import { meta, type Copy } from '../content';
import { type Locale, type ProductId } from '../routing';
import { Mark } from '../Logo';
import { Section } from '../components';
import { external } from '../layout/Accent';
import { useReducedMotion } from '../motion';
import { editorial } from '../copy/editorial';
import { NewTab, PageHero, name, pad, useScrollSpy } from './Editorial';

/** Which product each recorded measurement belongs to, and where its source is. */
const evidence: { product: ProductId; source: string }[] = [
  { product: 'charts', source: meta.charts.repo + '/blob/main/benchmarks/size.json' },
  {
    product: 'terminal',
    source: meta.terminal.repo + '/blob/main/docs/testing/benchmarks/2026-11-30-phase3-ssh.md',
  },
  { product: 'nano', source: meta.nano.repo + '/blob/main/docs/REPORT.md' },
];

export function Engineering({ locale, t }: { locale: Locale; t: Copy }) {
  const c = editorial[locale];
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
