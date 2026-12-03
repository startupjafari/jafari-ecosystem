import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import {
  createContext,
  useContext,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cn } from '../lib/cn';

const HasProvider = createContext(false);

/**
 * Put one TooltipProvider near the root so tooltips share the open delay
 * (moving between triggers opens the next one instantly). Tooltip works
 * without it too (it then creates its own provider).
 */
export function TooltipProvider({
  delayDuration = 400,
  skipDelayDuration = 300,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <HasProvider value>
      <TooltipPrimitive.Provider
        delayDuration={delayDuration}
        skipDelayDuration={skipDelayDuration}
        {...props}
      />
    </HasProvider>
  );
}

export const TooltipRoot = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export function TooltipContent({
  className,
  sideOffset = 6,
  children,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          'z-(--jf-z-tooltip) max-w-64 rounded-sm border border-border-strong bg-surface-elevated px-2 py-1',
          'text-xs font-medium leading-snug text-fg shadow-md',
          'origin-(--radix-tooltip-content-transform-origin) data-[state=delayed-open]:animate-jf-pop-in data-[state=instant-open]:animate-jf-fade-in data-[state=closed]:animate-jf-pop-out motion-reduce:animate-none',
          className,
        )}
        {...props}
      >
        {children}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

export interface TooltipProps extends Pick<
  ComponentProps<typeof TooltipPrimitive.Root>,
  'open' | 'defaultOpen' | 'onOpenChange' | 'delayDuration' | 'disableHoverableContent'
> {
  /** Tooltip text. Supplementary only: never put essential information here. */
  content: ReactNode;
  /** The trigger: one focusable element (Button, IconButton, link). */
  children: ReactElement;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  className?: string;
}

/**
 * Hover/focus hint for a control (Radix Tooltip): opens on hover after a delay
 * and immediately on keyboard focus, closes on Escape, and is announced as the
 * trigger's description.
 */
export function Tooltip({
  content,
  children,
  side = 'top',
  align = 'center',
  className,
  ...rootProps
}: TooltipProps) {
  const hasProvider = useContext(HasProvider);
  const tooltip = (
    <TooltipPrimitive.Root {...rootProps}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipContent side={side} align={align} className={className}>
        {content}
      </TooltipContent>
    </TooltipPrimitive.Root>
  );
  return hasProvider ? tooltip : <TooltipProvider>{tooltip}</TooltipProvider>;
}
