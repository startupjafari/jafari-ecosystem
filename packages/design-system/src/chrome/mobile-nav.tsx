import * as Dialog from '@radix-ui/react-dialog';
import { JafariLogo, Menu, ProductMark, X } from '@jafari/icons';
import { productList, siteUrl, stageLabel, type SiteId } from '@jafari/shared-utils';
import { useEffect, useId, useState } from 'react';
import { buttonClasses } from '../components';
import { cn } from '../lib/cn';
import {
  ariaCurrent,
  HEADER_PAGES,
  plannedServices,
  serviceShortName,
  type ChromeCta,
} from './nav';
import { PlannedTag, StatusLabel } from './parts';
import { eyebrowClass, rowMetaClass } from './styles';
import { ThemeToggle } from './theme-toggle';

export interface MobileNavProps {
  site: SiteId;
  cta: ChromeCta;
  currentPath?: string;
  /** Classes for the menu button (e.g. `lg:hidden`). */
  className?: string;
}

/** Same breakpoint as Tailwind `lg`: above it the desktop header takes over. */
const DESKTOP_QUERY = '(min-width: 64rem)';

const rowLink =
  'flex items-center gap-3 rounded-lg px-3 transition-colors duration-150 ease-standard hover:bg-surface-hover ' +
  'focus-visible:outline-offset-0';

/**
 * Mobile navigation (< lg): a menu button that opens a full-height sheet
 * (Radix Dialog: focus trap, Esc, scroll lock, focus returns to the button).
 * Everything is one step away: products, pages, theme and the CTA — no nested
 * menus. The theme switch and CTA stay pinned at the bottom of the sheet.
 */
export function MobileNav({ site, cta, currentPath, className }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const productsHeadingId = useId();
  const pagesHeadingId = useId();
  const platformHeadingId = useId();
  const close = () => setOpen(false);

  // Rotating a tablet into desktop width closes the sheet.
  useEffect(() => {
    if (!open || typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia(DESKTOP_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className={cn(
            'inline-flex size-10 shrink-0 items-center justify-center rounded-md text-fg',
            'transition-colors duration-150 ease-standard hover:bg-surface-hover',
            className,
          )}
        >
          <Menu aria-hidden className="size-5" strokeWidth={2} />
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-(--jf-z-overlay) bg-black/40 data-[state=closed]:jf-fade-out data-[state=open]:jf-fade-in dark:bg-black/60" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            'fixed inset-y-0 right-0 z-(--jf-z-dialog) flex w-full flex-col bg-bg outline-none sm:max-w-sm sm:border-l sm:border-border sm:shadow-lg',
            'data-[state=closed]:jf-slide-out-right data-[state=open]:jf-slide-in-right',
          )}
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>

          <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border px-6">
            <a
              href={siteUrl('main', '/')}
              aria-label="JAFARI home"
              aria-current={ariaCurrent(site, currentPath, 'main', '/')}
              onClick={close}
              className="-mx-1 inline-flex h-10 items-center rounded-sm px-1 text-fg"
            >
              <JafariLogo height={22} aria-hidden />
            </a>
            <Dialog.Close
              aria-label="Close menu"
              className="-mr-2 inline-flex size-10 items-center justify-center rounded-md text-fg-secondary transition-colors duration-150 ease-standard hover:bg-surface-hover hover:text-fg"
            >
              <X aria-hidden className="size-5" strokeWidth={2} />
            </Dialog.Close>
          </div>

          <nav
            aria-label="Main"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-5"
          >
            <section aria-labelledby={productsHeadingId}>
              <h3 id={productsHeadingId} className={cn(eyebrowClass, 'px-3')}>
                Products
              </h3>
              <ul className="mt-2 space-y-0.5">
                {productList().map((product) => {
                  const current =
                    ariaCurrent(site, currentPath, product.id, '/') ??
                    (site === product.id ? 'true' : undefined);
                  return (
                    <li key={product.id}>
                      <a
                        href={siteUrl(product.id, '/')}
                        data-accent={product.id}
                        aria-current={current}
                        onClick={close}
                        className={cn(
                          rowLink,
                          'group/product min-h-14 py-2',
                          current && 'bg-surface-hover/60',
                        )}
                      >
                        <span
                          aria-hidden
                          className="flex size-9 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent"
                        >
                          <ProductMark product={product.id} size={20} aria-hidden />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="text-[15px] font-medium text-fg">{product.name}</span>
                          <span className={cn('text-xs', rowMetaClass(Boolean(current)))}>
                            {product.category}
                          </span>
                        </span>
                        <StatusLabel
                          status={product.status}
                          text={stageLabel(product.status.stage)}
                          className={cn('shrink-0', rowMetaClass(Boolean(current)))}
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-labelledby={pagesHeadingId} className="mt-6">
              <h3 id={pagesHeadingId} className={cn(eyebrowClass, 'px-3')}>
                Company
              </h3>
              <ul className="mt-2 space-y-0.5">
                {HEADER_PAGES.map((page) => {
                  const current = ariaCurrent(site, currentPath, 'main', page.path);
                  return (
                    <li key={page.path}>
                      <a
                        href={siteUrl('main', page.path)}
                        aria-current={current}
                        onClick={close}
                        className={cn(
                          rowLink,
                          'h-11 text-[15px] font-medium text-fg-secondary hover:text-fg',
                          current && 'bg-surface-hover/60 text-fg',
                        )}
                      >
                        {page.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-labelledby={platformHeadingId} className="mt-6 px-3">
              <h3 id={platformHeadingId} className={eyebrowClass}>
                Platform <span className="tracking-normal normal-case">(planned)</span>
              </h3>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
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
            </section>
          </nav>

          <div className="shrink-0 space-y-3 border-t border-border bg-bg px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <ThemeToggle showLabels />
            <a href={cta.href} onClick={close} className={buttonClasses('primary', 'lg', 'w-full')}>
              {cta.label}
            </a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
