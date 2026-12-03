import type { ComponentProps, ElementType } from 'react';
import { cn } from '../lib/cn';

export type GridCols = 1 | 2 | 3 | 4;
export type GridGap = 'sm' | 'md' | 'lg';

export interface GridProps extends ComponentProps<'div'> {
  /** Columns at the widest breakpoint; collapses to 2 on tablets and 1 on phones. */
  cols?: GridCols;
  gap?: GridGap;
  as?: ElementType;
}

const colsClass: Record<GridCols, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

const gapClass: Record<GridGap, string> = {
  sm: 'gap-3',
  md: 'gap-4 lg:gap-5',
  lg: 'gap-6 lg:gap-8',
};

/** Responsive card grid. */
export function Grid({ cols = 3, gap = 'md', as: Comp = 'div', className, ...props }: GridProps) {
  return <Comp className={cn('grid', colsClass[cols], gapClass[gap], className)} {...props} />;
}
