import { useEffect, useState, type ReactNode } from 'react';
import { Check, Copy as CopyIcon, Plus } from 'lucide-react';
import type { Copy } from './content';
export function Code({ code, t }: { code: string; t: Copy }) {
  const [status, setStatus] = useState<'idle' | 'ok' | 'error'>('idle');
  useEffect(() => {
    if (status === 'idle') return;
    const id = setTimeout(() => setStatus('idle'), 3000);
    return () => clearTimeout(id);
  }, [status]);
  return (
    <div className="code-block">
      <div className="code-bar">
        <span className="mono">{t.ui.code}</span>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setStatus('ok');
            } catch {
              setStatus('error');
            }
          }}
        >
          {status === 'ok' ? <Check size={15} /> : <CopyIcon size={15} />}{' '}
          {status === 'ok' ? t.ui.copied : t.ui.copy}
        </button>
      </div>
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
      <span role="status" className={status === 'error' ? 'copy-error' : 'sr-only'}>
        {status === 'error' ? t.ui.copyFailed : status === 'ok' ? t.ui.copied : ''}
      </span>
    </div>
  );
}
export function Section({
  eyebrow,
  title,
  lead,
  children,
  id,
  className = '',
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} className={`section ${className}`}>
      <div className="container">
        <div className="section-heading">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2>{title}</h2>
          {lead && <p className="lead narrow">{lead}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
export function Accordion({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="accordion">
      <summary>
        {title}
        <Plus size={18} aria-hidden="true" />
      </summary>
      <div className="accordion-body">{children}</div>
    </details>
  );
}
export function RevealSetup() {
  useEffect(() => {
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    )
      return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('revealed');
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.08 },
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add('reveal-ready');
        observer.observe(el);
      }
    });
    return () => {
      observer.disconnect();
      document
        .querySelectorAll('.reveal-ready')
        .forEach((el) => el.classList.remove('reveal-ready'));
    };
  }, []);
  return null;
}
