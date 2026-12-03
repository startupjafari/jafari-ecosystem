import { ChevronDown, ProductMark } from '@jafari/icons';
import { productList, siteUrl, type Product, type SiteId } from '@jafari/shared-utils';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { cn } from '../lib/cn';
import { ariaCurrent, plannedServices, serviceShortName } from './nav';
import { PlannedTag, StatusLabel } from './parts';
import { navItemClass, navItemCurrentClass, rowMetaClass } from './styles';

export interface ProductsMenuProps {
  site: SiteId;
  currentPath?: string;
  className?: string;
}

function panelLinks(panel: HTMLElement | null): HTMLAnchorElement[] {
  return panel ? Array.from(panel.querySelectorAll<HTMLAnchorElement>('a[href]')) : [];
}

/**
 * Desktop "Products" disclosure: a button (aria-expanded/aria-controls) that
 * shows a panel of plain links — the navigation-disclosure pattern, not an
 * ARIA menu. Enter/Space toggle, ArrowDown opens and focuses the first
 * product, arrows/Home/End move between products, Esc closes and returns
 * focus, clicking or tabbing outside closes.
 */
export function ProductsMenu({ site, currentPath, className }: ProductsMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusFirstOnOpen = useRef(false);
  const panelId = useId();
  const platformLabelId = useId();
  const onProductSite = site !== 'main';

  useEffect(() => {
    if (!open) return;
    if (focusFirstOnOpen.current) {
      focusFirstOnOpen.current = false;
      panelLinks(panelRef.current)[0]?.focus();
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setOpen(false);
      const active = document.activeElement;
      if (!active || active === document.body || rootRef.current?.contains(active)) {
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget;
    if (open && next instanceof Node && !event.currentTarget.contains(next)) setOpen(false);
  };

  const onTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    if (open) panelLinks(panelRef.current)[0]?.focus();
    else {
      focusFirstOnOpen.current = true;
      setOpen(true);
    }
  };

  const onPanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const links = panelLinks(panelRef.current);
    if (links.length === 0) return;
    const index = links.indexOf(document.activeElement as HTMLAnchorElement);
    let next: number | null = null;
    if (event.key === 'ArrowDown') next = index < 0 ? 0 : (index + 1) % links.length;
    else if (event.key === 'ArrowUp') next = index <= 0 ? links.length - 1 : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = links.length - 1;
    if (next === null) return;
    event.preventDefault();
    links[next]?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={cn('relative flex h-full items-center', className)}
      onBlur={onBlur}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={onTriggerKeyDown}
        className={cn(
          navItemClass,
          'group',
          open && 'bg-surface-hover text-fg',
          onProductSite && navItemCurrentClass,
        )}
      >
        Products
        <ChevronDown
          aria-hidden
          className="size-3.5 opacity-70 transition-transform duration-150 ease-standard group-aria-expanded:rotate-180"
          strokeWidth={2}
        />
      </button>

      <div
        ref={panelRef}
        id={panelId}
        hidden={!open}
        onKeyDown={onPanelKeyDown}
        className={cn(
          'absolute top-full -left-2 z-(--jf-z-overlay) mt-2 w-[44rem] max-w-[calc(100vw-3rem)] origin-top-left',
          'rounded-xl border border-border bg-surface-elevated p-2 shadow-lg [box-shadow:var(--jf-shadow-lg),var(--jf-edge-highlight)]',
          'jf-scale-in',
        )}
      >
        <ul className="grid grid-cols-2 gap-1">
          {productList().map((product) => (
            <li key={product.id}>
              <ProductPanelLink
                product={product}
                current={
                  ariaCurrent(site, currentPath, product.id, '/') ??
                  (site === product.id ? 'true' : undefined)
                }
                onNavigate={() => setOpen(false)}
              />
            </li>
          ))}
        </ul>
        <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border px-3 pt-3 pb-2">
          <p
            id={platformLabelId}
            className="text-xs font-medium tracking-wide text-fg-tertiary uppercase"
          >
            Platform <span className="normal-case tracking-normal">(planned)</span>
          </p>
          <ul
            aria-labelledby={platformLabelId}
            className="flex flex-wrap items-center gap-x-4 gap-y-2"
          >
            {plannedServices().map((service) => (
              <li
                key={service.id}
                className="inline-flex items-center gap-1.5 text-sm text-fg-secondary"
              >
                {serviceShortName(service)}
                <PlannedTag />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function ProductPanelLink({
  product,
  current,
  onNavigate,
}: {
  product: Product;
  current: 'page' | 'true' | undefined;
  onNavigate: () => void;
}) {
  return (
    <a
      href={siteUrl(product.id, '/')}
      data-accent={product.id}
      aria-current={current}
      onClick={onNavigate}
      className={cn(
        'group/product flex h-full gap-3 rounded-lg p-3 transition-colors duration-150 ease-standard',
        'hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-offset-0',
        current && 'bg-surface-hover/60',
      )}
    >
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent"
      >
        <ProductMark product={product.id} size={22} aria-hidden />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-semibold text-fg">{product.name}</span>
        <span className={cn('text-xs', rowMetaClass(Boolean(current)))}>{product.category}</span>
        <span className="mt-1.5 text-sm text-fg-secondary">{product.tagline}</span>
        <StatusLabel
          status={product.status}
          className={cn('mt-2.5', rowMetaClass(Boolean(current)))}
        />
      </span>
    </a>
  );
}
