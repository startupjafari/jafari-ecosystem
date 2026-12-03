import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

export type TextLinkVariant = 'accent' | 'subtle' | 'inherit';

export interface TextLinkProps extends ComponentProps<'a'> {
  href: string;
  /**
   * Link leaves the JAFARI site family (GitHub, npm, …): opens in a new tab with
   * rel="noopener noreferrer", shows ↗ and tells screen readers it opens a new tab.
   * Links between jafari.tech sites are *not* external.
   */
  external?: boolean;
  /** Show a → arrow after internal links (call-to-action style). */
  arrow?: boolean;
  variant?: TextLinkVariant;
  /** Underline: on hover (default) or always (inside running text). */
  underline?: 'hover' | 'always';
  /** Screen-reader hint for external links. */
  newTabLabel?: string;
}

const variants: Record<TextLinkVariant, string> = {
  accent: 'text-accent-text',
  subtle: 'text-fg-secondary hover:text-fg',
  inherit: 'text-inherit',
};

export function TextLink({
  external = false,
  arrow = false,
  variant = 'accent',
  underline = 'hover',
  newTabLabel = '(opens in a new tab)',
  className,
  children,
  target,
  rel,
  ...props
}: TextLinkProps) {
  const resolvedTarget = target ?? (external ? '_blank' : undefined);
  const relParts = new Set((rel ?? '').split(/\s+/).filter(Boolean));
  if (external || resolvedTarget === '_blank') {
    relParts.add('noopener');
    relParts.add('noreferrer');
  }
  const resolvedRel = relParts.size ? [...relParts].join(' ') : undefined;
  return (
    <a
      className={cn(
        'group/link inline-flex items-center gap-1 rounded-xs font-medium transition-jf',
        'underline-offset-4 decoration-1',
        underline === 'always'
          ? 'underline decoration-current/40 hover:decoration-current'
          : 'no-underline hover:underline',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        variants[variant],
        className,
      )}
      target={resolvedTarget}
      rel={resolvedRel}
      {...props}
    >
      {children}
      {external ? (
        <ArrowUpRight
          aria-hidden="true"
          className="size-[1em] shrink-0 opacity-70 transition-transform duration-(--jf-duration-fast) group-hover/link:-translate-y-px group-hover/link:translate-x-px group-hover/link:opacity-100"
        />
      ) : arrow ? (
        <ArrowRight
          aria-hidden="true"
          className="size-[1em] shrink-0 transition-transform duration-(--jf-duration-fast) group-hover/link:translate-x-0.5"
        />
      ) : null}
      {resolvedTarget === '_blank' ? <span className="sr-only"> {newTabLabel}</span> : null}
    </a>
  );
}
