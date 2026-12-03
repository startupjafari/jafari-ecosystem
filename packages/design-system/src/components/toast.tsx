import * as ToastPrimitive from '@radix-ui/react-toast';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { useSyncExternalStore, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export type ToastVariant = 'default' | 'success' | 'info' | 'warning' | 'danger';

export interface ToastAction {
  label: string;
  /** Describes how to do the action without the toast (Radix requirement for screen readers). */
  altText: string;
  onClick: () => void;
}

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
  /** ms before auto-dismiss; Infinity keeps it until closed. Defaults to the Toaster duration. */
  duration?: number;
  action?: ToastAction;
  /** Reuse an id to replace an existing toast instead of stacking a new one. */
  id?: string;
}

export interface ToastItem extends ToastOptions {
  id: string;
  open: boolean;
}

/* ------------------------------------------------ store (client-only use) -- */
const MAX_TOASTS = 3;
const REMOVE_DELAY = 1000;
const EMPTY: readonly ToastItem[] = [];

let items: readonly ToastItem[] = EMPTY;
let counter = 0;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => items;
const getServerSnapshot = () => EMPTY;

/** Show a toast; returns its id. Call from event handlers or effects, never during render. */
export function toast(options: ToastOptions | string): string {
  const opts: ToastOptions = typeof options === 'string' ? { title: options } : options;
  counter += 1;
  const id = opts.id ?? `toast-${counter}`;
  const open = items.filter((t) => t.open && t.id !== id);
  items = [...open.slice(-(MAX_TOASTS - 1)), { ...opts, id, open: true }];
  emit();
  return id;
}

/** Close one toast, or every toast when no id is given. */
export function dismissToast(id?: string): void {
  items = items.map((t) => (id === undefined || t.id === id ? { ...t, open: false } : t));
  emit();
  // Drop closed toasts once their exit animation is over.
  setTimeout(() => {
    const next = items.filter((t) => t.open);
    if (next.length !== items.length) {
      items = next;
      emit();
    }
  }, REMOVE_DELAY);
}

toast.success = (title: ReactNode, options: Omit<ToastOptions, 'title' | 'variant'> = {}) =>
  toast({ ...options, title, variant: 'success' });
toast.info = (title: ReactNode, options: Omit<ToastOptions, 'title' | 'variant'> = {}) =>
  toast({ ...options, title, variant: 'info' });
toast.warning = (title: ReactNode, options: Omit<ToastOptions, 'title' | 'variant'> = {}) =>
  toast({ ...options, title, variant: 'warning' });
toast.error = (title: ReactNode, options: Omit<ToastOptions, 'title' | 'variant'> = {}) =>
  toast({ ...options, title, variant: 'danger' });
toast.dismiss = dismissToast;

/** Current toasts plus the imperative API, for components. */
export function useToast() {
  const toasts = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return { toasts, toast, dismiss: dismissToast };
}

/* ---------------------------------------------------------------- render -- */
const variantIcon: Record<ToastVariant, ReactNode> = {
  default: null,
  success: <CircleCheck className="text-success-text" />,
  info: <Info className="text-info-text" />,
  warning: <TriangleAlert className="text-warning-text" />,
  danger: <CircleAlert className="text-danger-text" />,
};

function ToastCard({ item }: { item: ToastItem }) {
  const icon = variantIcon[item.variant ?? 'default'];
  return (
    <ToastPrimitive.Root
      open={item.open}
      onOpenChange={(open) => {
        if (!open) dismissToast(item.id);
      }}
      duration={item.duration}
      type={item.variant === 'danger' ? 'foreground' : 'background'}
      data-variant={item.variant ?? 'default'}
      className={cn(
        'group/toast pointer-events-auto relative flex w-full items-start gap-3 rounded-lg border border-border-strong bg-surface-elevated p-4 pr-10 text-fg shadow-[var(--jf-edge-highlight),var(--jf-shadow-lg)]',
        'data-[state=open]:animate-jf-toast-in data-[state=closed]:animate-jf-toast-out motion-reduce:animate-none',
        'data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-transform',
        'data-[swipe=end]:animate-jf-toast-swipe-out',
      )}
    >
      {icon ? (
        <span aria-hidden="true" className="mt-px flex shrink-0 [&_svg]:size-4">
          {icon}
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <ToastPrimitive.Title className="text-sm font-medium text-fg">
          {item.title}
        </ToastPrimitive.Title>
        {item.description ? (
          <ToastPrimitive.Description className="text-small text-fg-secondary">
            {item.description}
          </ToastPrimitive.Description>
        ) : null}
        {item.action ? (
          <ToastPrimitive.Action
            altText={item.action.altText}
            onClick={item.action.onClick}
            className="mt-2 inline-flex h-7 w-fit items-center rounded-sm border border-border-strong bg-surface px-2.5 text-xs font-medium text-fg transition-jf hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {item.action.label}
          </ToastPrimitive.Action>
        ) : null}
      </div>
      <ToastPrimitive.Close
        aria-label="Dismiss notification"
        className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-sm text-fg-tertiary transition-jf hover:bg-surface-hover hover:text-fg focus-visible:outline-2 focus-visible:outline-accent"
      >
        <X aria-hidden="true" className="size-3.5" />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}

export interface ToasterProps {
  /** Default auto-dismiss time in ms. */
  duration?: number;
  /** Label of the notifications region (screen readers; F8 focuses it). */
  label?: string;
  className?: string;
}

/**
 * Renders the toasts. Mount once per app (near the root); then call `toast()`
 * from anywhere. Toasts pause on hover/focus, can be swiped away, and are
 * announced politely (danger toasts assertively).
 */
export function Toaster({ duration = 5000, label = 'Notifications', className }: ToasterProps) {
  const { toasts } = useToast();
  return (
    <ToastPrimitive.Provider duration={duration} label={label} swipeDirection="right">
      {toasts.map((item) => (
        <ToastCard key={item.id} item={item} />
      ))}
      <ToastPrimitive.Viewport
        className={cn(
          'pointer-events-none fixed bottom-0 right-0 z-(--jf-z-toast) m-0 flex max-h-dvh w-full list-none flex-col gap-2 p-4 outline-none sm:max-w-[420px] sm:p-6',
          className,
        )}
      />
    </ToastPrimitive.Provider>
  );
}
