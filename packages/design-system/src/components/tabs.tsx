import * as TabsPrimitive from '@radix-ui/react-tabs';
import { createContext, useContext, type ComponentProps } from 'react';
import { cn } from '../lib/cn';

export type TabsVariant = 'underline' | 'segmented';

const VariantContext = createContext<TabsVariant>('underline');

export interface TabsProps extends ComponentProps<typeof TabsPrimitive.Root> {
  /** underline = page-level navigation between panels; segmented = compact, inside cards. */
  variant?: TabsVariant;
}

/**
 * Tabs (Radix): arrow keys move between tabs, Home/End jump, the active panel is
 * linked with aria-controls/aria-labelledby.
 */
export function Tabs({ variant = 'underline', className, ...props }: TabsProps) {
  return (
    <VariantContext value={variant}>
      <TabsPrimitive.Root
        data-variant={variant}
        className={cn('flex flex-col gap-4', className)}
        {...props}
      />
    </VariantContext>
  );
}

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  const variant = useContext(VariantContext);
  return (
    <TabsPrimitive.List
      className={cn(
        variant === 'underline'
          ? 'flex items-center gap-6 overflow-x-auto border-b border-border [scrollbar-width:none]'
          : 'inline-flex w-fit items-center gap-0.5 rounded-md border border-border bg-bg-subtle p-0.5',
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  const variant = useContext(VariantContext);
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap font-medium text-fg-secondary transition-jf',
        'hover:text-fg disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4',
        'focus-visible:outline-2 focus-visible:outline-accent',
        variant === 'underline'
          ? 'relative -mb-px h-10 border-b-2 border-transparent px-0.5 text-sm focus-visible:-outline-offset-2 data-[state=active]:border-accent data-[state=active]:text-fg'
          : 'h-7 rounded-sm border border-transparent px-3 text-sm focus-visible:outline-offset-1 data-[state=active]:border-border data-[state=active]:bg-surface data-[state=active]:text-fg data-[state=active]:shadow-sm light:data-[state=active]:border-border-strong',
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn(
        'min-w-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent',
        className,
      )}
      {...props}
    />
  );
}
