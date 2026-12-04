import type { CSSProperties, ElementType, ReactNode } from 'react';

/**
 * Kinetic headline: each word rises out of its own mask.
 *
 *   <SplitText as="h1" text={t.home.headline[0]} />                  animates on load
 *   <SplitText as="h2" text={title} trigger="reveal" />              animates when scrolled into view
 *   <SplitText as="h1" lines={[a, b]} lineClassName={['', 'muted']} /> several lines, own styles
 *
 * Accessibility: the full text is in the heading once, as a visually hidden span; the animated
 * words are `aria-hidden`. Splitting is on ordinary spaces only, so words (Cyrillic, Kazakh,
 * hyphenated, joined by no-break spaces) never break apart, and line wrapping stays natural.
 * The hero (`trigger="load"`) is painted from the first frame and only moves with transform;
 * without JavaScript and under reduced motion the words simply stand still.
 */
export interface SplitTextProps {
  as?: ElementType;
  text?: string;
  lines?: string[];
  lineClassName?: (string | undefined)[];
  trigger?: 'load' | 'reveal';
  /** Delay before the first word, e.g. '120ms'. */
  delay?: string;
  /** Delay between words, e.g. '40ms' (default --kinetic-step). */
  step?: string;
  className?: string;
  id?: string;
  children?: ReactNode;
}

export function SplitText({
  as: Tag = 'span',
  text,
  lines,
  lineClassName = [],
  trigger = 'load',
  delay,
  step,
  className = '',
  id,
  children,
}: SplitTextProps) {
  const all = lines ?? [text ?? ''];
  let i = 0;
  const style = {
    ...(delay ? { '--reveal-delay': delay } : {}),
    ...(step ? { '--kinetic-step': step } : {}),
  } as CSSProperties;
  return (
    <Tag
      id={id}
      className={`kinetic ${className}`.trim()}
      data-kinetic={trigger}
      data-reveal={trigger === 'reveal' ? 'words' : undefined}
      style={style}
    >
      <span className="sr-only">{all.join(' ')}</span>
      <span aria-hidden="true" className="kinetic-visual">
        {all.map((line, l) => (
          <span className={`kinetic-line ${lineClassName[l] ?? ''}`.trim()} key={l}>
            {line.split(/( +)/).map((part, p) =>
              /^ +$/.test(part) || !part ? (
                part
              ) : (
                <span className="kinetic-word" key={p}>
                  <span style={{ '--i': i++ } as CSSProperties}>{part}</span>
                </span>
              ),
            )}
          </span>
        ))}
      </span>
      {children}
    </Tag>
  );
}
