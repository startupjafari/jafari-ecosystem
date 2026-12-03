import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Container, type ContainerSize } from './container';

export type SectionSpacing = 'none' | 'sm' | 'md' | 'lg';
export type SectionTone = 'default' | 'subtle' | 'glow';
export type SectionHeading = 'h1' | 'h2' | 'h3';

export interface SectionProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** Anchor id; the heading gets `${id}-title` and labels the section. */
  id?: string;
  eyebrow?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** Heading level of the title (default h2). Exactly one h1 per page. */
  as?: SectionHeading;
  /** Visual size of the title; defaults to the heading level (h1 → display for heroes is opt-in). */
  titleSize?: 'display' | 'h1' | 'h2' | 'h3';
  align?: 'start' | 'center';
  /** Vertical rhythm (fluid): sm 48→80px, md 64→112px, lg 80→144px. */
  spacing?: SectionSpacing;
  tone?: SectionTone;
  container?: ContainerSize | 'none';
  /** Buttons/links under the description. */
  actions?: ReactNode;
  headerClassName?: string;
}

const spacingClass: Record<SectionSpacing, string> = {
  none: '',
  sm: 'section-y-sm',
  md: 'section-y-md',
  lg: 'section-y-lg',
};

const toneClass: Record<SectionTone, string> = {
  default: '',
  subtle: 'border-y border-border bg-bg-subtle',
  glow: 'gradient-accent-glow',
};

const titleClass = {
  display: 'text-display',
  h1: 'text-h1',
  h2: 'text-h2',
  h3: 'text-h3',
} as const;

/** Page section with an optional eyebrow / title / description header. */
export function Section({
  id,
  eyebrow,
  title,
  description,
  as: Heading = 'h2',
  titleSize,
  align = 'start',
  spacing = 'md',
  tone = 'default',
  container = 'content',
  actions,
  className,
  headerClassName,
  children,
  ...props
}: SectionProps) {
  const autoId = useId();
  const headingId = id ? `${id}-title` : `${autoId}-title`;
  const centered = align === 'center';
  const hasHeader = Boolean(eyebrow || title || description || actions);

  const header = hasHeader ? (
    <header
      className={cn(
        'mb-10 flex max-w-3xl flex-col gap-3 sm:mb-12',
        centered && 'mx-auto items-center text-center',
        headerClassName,
      )}
    >
      {eyebrow ? <p className="eyebrow text-accent-text">{eyebrow}</p> : null}
      {title ? (
        <Heading id={headingId} className={cn(titleClass[titleSize ?? Heading], 'text-fg')}>
          {title}
        </Heading>
      ) : null}
      {description ? (
        <p className={cn('max-w-2xl text-lead text-fg-secondary', centered && 'mx-auto')}>
          {description}
        </p>
      ) : null}
      {actions ? (
        <div className={cn('mt-3 flex flex-wrap items-center gap-3', centered && 'justify-center')}>
          {actions}
        </div>
      ) : null}
    </header>
  ) : null;

  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={cn('relative', spacingClass[spacing], toneClass[tone], className)}
      {...props}
    >
      {container === 'none' ? (
        <>
          {header}
          {children}
        </>
      ) : (
        <Container size={container}>
          {header}
          {children}
        </Container>
      )}
    </section>
  );
}
