import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface FeatureCardProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** 16–20px icon (lucide or @jafari/icons); tinted with the accent. */
  icon?: ReactNode;
  title: ReactNode;
  /** Body text (or pass children). */
  description?: ReactNode;
  /** Makes the whole card a single link (the title is the link text). */
  href?: string;
  linkLabel?: string;
  /** Link leaves the JAFARI sites: new tab + rel="noopener noreferrer". */
  external?: boolean;
  headingLevel?: 'h2' | 'h3' | 'h4';
}

export function FeatureCard({
  icon,
  title,
  description,
  href,
  linkLabel = 'Learn more',
  external = false,
  headingLevel: Heading = 'h3',
  className,
  children,
  ...props
}: FeatureCardProps) {
  const body = children ?? description;
  return (
    <div
      className={cn(
        'group/feature relative flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-edge sm:p-6 light:shadow-sm',
        href &&
          'transition-jf hover:border-border-strong hover:bg-surface-hover/40 light:hover:shadow-md ' +
            'has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-accent',
        className,
      )}
      {...props}
    >
      {icon ? (
        <div
          aria-hidden="true"
          className="mb-1 flex size-9 items-center justify-center rounded-md border border-border bg-bg-subtle text-accent-text [&_svg]:size-[18px]"
        >
          {icon}
        </div>
      ) : null}
      <Heading className="text-base font-semibold tracking-[-0.01em] text-fg">
        {href ? (
          <a
            href={href}
            className="outline-none after:absolute after:inset-0 after:rounded-lg after:content-['']"
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {title}
            {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
          </a>
        ) : (
          title
        )}
      </Heading>
      {body ? <div className="text-small text-fg-secondary">{body}</div> : null}
      {href ? (
        <span
          aria-hidden="true"
          className="mt-auto inline-flex items-center gap-1 pt-1 text-small font-medium text-accent-text"
        >
          {linkLabel}
          {external ? (
            <ArrowUpRight className="size-4 transition-transform duration-(--jf-duration-fast) group-hover/feature:-translate-y-px group-hover/feature:translate-x-px" />
          ) : (
            <ArrowRight className="size-4 transition-transform duration-(--jf-duration-fast) group-hover/feature:translate-x-0.5" />
          )}
        </span>
      ) : null}
    </div>
  );
}
