import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Check, Copy as CopyIcon, Plus } from 'lucide-react';
import type { Copy } from './content';
import { SplitText } from './motion';

/** A command with a copy button. The button morphs between "copy" and "copied". */
export function Code({ code, t }: { code: string; t: Copy }) {
  const [status, setStatus] = useState<'idle' | 'ok' | 'error'>('idle');
  useEffect(() => {
    if (status === 'idle') return;
    const id = setTimeout(() => setStatus('idle'), 3000);
    return () => clearTimeout(id);
  }, [status]);
  return (
    <div className="code-block" data-spotlight>
      <div className="code-bar">
        <span className="code-label mono">
          <span className="code-dot" aria-hidden="true" />
          {t.ui.code}
        </span>
        <button
          className="code-copy"
          data-state={status}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setStatus('ok');
            } catch {
              setStatus('error');
            }
          }}
        >
          <span className="code-copy-icon" key={status === 'ok' ? 'ok' : 'copy'} aria-hidden="true">
            {status === 'ok' ? <Check size={14} /> : <CopyIcon size={14} />}
          </span>
          {status === 'ok' ? t.ui.copied : t.ui.copy}
        </button>
      </div>
      <pre tabIndex={0}>
        <code data-lines={code.includes('\n') || undefined}>
          {code.split('\n').map((line, i, all) => (
            <span className="code-line" key={i}>
              {line}
              {i < all.length - 1 && '\n'}
            </span>
          ))}
        </code>
      </pre>
      <span role="status" className={status === 'error' ? 'copy-error' : 'sr-only'}>
        {status === 'error' ? t.ui.copyFailed : status === 'ok' ? t.ui.copied : ''}
      </span>
    </div>
  );
}

/**
 * A page section with the shared heading: eyebrow, kinetic title (words rise on reveal), lead.
 * `className` adds area classes; `headingClassName` styles the heading block.
 */
export function Section({
  eyebrow,
  title,
  lead,
  children,
  id,
  className = '',
  headingClassName = '',
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: ReactNode;
  id?: string;
  className?: string;
  headingClassName?: string;
}) {
  return (
    <section id={id} className={`section ${className}`.trim()}>
      <div className="container">
        <div className={`section-heading ${headingClassName}`.trim()}>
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
              style={{ '--reveal-delay': '140ms' } as CSSProperties}
            >
              {lead}
            </p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

/** Disclosure built on <details>; the body opens with a height animation where supported. */
export function Accordion({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="accordion">
      <summary>
        {title}
        <span className="accordion-icon" aria-hidden="true">
          <Plus size={16} />
        </span>
      </summary>
      <div className="accordion-body">{children}</div>
    </details>
  );
}
