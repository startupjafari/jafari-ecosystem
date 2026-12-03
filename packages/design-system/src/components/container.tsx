import type { ComponentProps, ElementType } from 'react';
import { cn } from '../lib/cn';

export type ContainerSize = 'content' | 'wide' | 'prose' | 'full';

export interface ContainerProps extends ComponentProps<'div'> {
  /** content = 1200px (default), wide = 1360px, prose = 68ch, full = no max width. */
  size?: ContainerSize;
  as?: ElementType;
}

const sizes: Record<ContainerSize, string> = {
  content: 'max-w-content',
  wide: 'max-w-wide',
  prose: 'max-w-[calc(var(--jf-prose)_+_2_*_var(--jf-gutter))]',
  full: 'max-w-none',
};

/** Centred page column with the responsive gutter (20px → 32px). */
export function containerClasses(size: ContainerSize = 'content', className?: string) {
  return cn('mx-auto w-full px-gutter', sizes[size], className);
}

export function Container({
  size = 'content',
  as: Comp = 'div',
  className,
  ...props
}: ContainerProps) {
  return <Comp className={containerClasses(size, className)} {...props} />;
}
