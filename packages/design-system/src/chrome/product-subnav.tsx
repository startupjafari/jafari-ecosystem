import { prefersReducedMotion } from '@jafari/animations';
import { Github, ProductLockup, ProductMark } from '@jafari/icons';
import { PRODUCTS, siteUrl, type ProductId } from '@jafari/shared-utils';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../lib/cn';
import { ariaCurrent, DEFAULT_SUBNAV_ITEMS, type ChromeLink } from './nav';
import { NewTabHint } from './parts';
import { stickyBarClass, stickyBarScrolledClass } from './styles';
import { useScrolled } from './use-scrolled';

export interface ProductSubnavProps {
  product: ProductId;
  /** Section links. Default: Features, Examples, Documentation (`/#features` …). */
  items?: readonly ChromeLink[];
  /** GitHub URL. Default: the product's repository from the registry. */
  github?: string;
  currentPath?: string;
  className?: string;
}

/** Fragment id of a same-site section link ("/#features" → "features"). */
function sectionId(href: string): string | null {
  const hash = href.indexOf('#');
  if (hash < 0) return null;
  const path = href.slice(0, hash);
  if (path !== '' && path !== '/') return null;
  return href.slice(hash + 1) || null;
}

/**
 * Highlights the section currently under the sticky bars. Runs only in an
 * effect (SSR-safe); sections that are not on this page are ignored.
 */
function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join('|');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const targets = key
      .split('|')
      .filter(Boolean)
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    if (targets.length === 0) return;

    const styles = getComputedStyle(document.documentElement);
    const offset =
      (Number.parseFloat(styles.getPropertyValue('--jf-header-height')) || 64) +
      (Number.parseFloat(styles.getPropertyValue('--jf-subnav-height')) || 48);
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        // The last section in the band is the one being read: after jumping to
        // a section, the tail of the previous one may still peek in above it.
        let current: string | null = null;
        for (const target of targets) if (visible.has(target)) current = target.id;
        setActive(current);
      },
      // A reading band from just under the sticky bars to 45% down the viewport.
      { rootMargin: `-${offset + 1}px 0px -55% 0px`, threshold: 0 },
    );
    for (const target of targets) observer.observe(target);
    return () => observer.disconnect();
  }, [key]);

  return active;
}

/**
 * Product sub-navigation (product sites only): sticky under the header, 48px.
 * Product lockup, section links with an active-section highlight, GitHub.
 * The link row scrolls horizontally on small screens instead of overflowing.
 */
export function ProductSubnav({
  product,
  items = DEFAULT_SUBNAV_ITEMS,
  github,
  currentPath,
  className,
}: ProductSubnavProps) {
  const info = PRODUCTS[product];
  const scrolled = useScrolled();
  const listRef = useRef<HTMLUListElement>(null);
  const ids = items.map((item) => sectionId(item.href)).filter((id): id is string => id !== null);
  const active = useActiveSection(ids);
  const repository = github ?? info.repository;

  // Keep the active link visible inside the horizontally scrolling row.
  useEffect(() => {
    const list = listRef.current;
    if (!active || !list || list.scrollWidth <= list.clientWidth) return;
    const link = list.querySelector<HTMLElement>(`[data-section="${CSS.escape(active)}"]`);
    if (!link) return;
    const left = link.offsetLeft - list.offsetLeft;
    const right = left + link.offsetWidth;
    if (left >= list.scrollLeft && right <= list.scrollLeft + list.clientWidth) return;
    list.scrollTo({
      left: Math.max(0, left - 16),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [active]);

  return (
    <nav
      aria-label={`${info.name} sections`}
      data-accent={product}
      className={cn(
        'sticky top-16 z-(--jf-z-sticky) h-12',
        stickyBarClass,
        scrolled && stickyBarScrolledClass,
        className,
      )}
    >
      <div className="mx-auto flex h-full w-full max-w-content items-center gap-2 px-6 sm:gap-3">
        <a
          href={siteUrl(product, '/')}
          aria-label={info.name}
          aria-current={ariaCurrent(product, currentPath, product, '/')}
          className="-ml-1 inline-flex h-10 shrink-0 items-center rounded-md px-1 text-fg"
        >
          {/* Full lockup from sm; mark + name on the narrowest screens. */}
          <span aria-hidden className="hidden sm:inline-flex">
            <ProductLockup product={product} height={20} aria-hidden />
          </span>
          <span
            aria-hidden
            className="inline-flex items-center gap-2 text-sm font-semibold sm:hidden"
          >
            <ProductMark product={product} size={20} aria-hidden />
            {info.shortName}
          </span>
        </a>

        <span aria-hidden className="h-5 w-px shrink-0 bg-border" />

        <ul
          ref={listRef}
          className={cn(
            'flex h-full min-w-0 flex-1 items-center overflow-x-auto overscroll-x-contain',
            '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
            'max-sm:[mask-image:linear-gradient(to_right,black_calc(100%-1.25rem),transparent)]',
          )}
        >
          {items.map((item) => {
            const id = sectionId(item.href);
            const isActive = id !== null && id === active;
            const page =
              id === null ? ariaCurrent(product, currentPath, product, item.href) : undefined;
            const current = isActive ? 'true' : page;
            return (
              <li key={item.href} className="h-full shrink-0">
                <a
                  href={item.href}
                  data-section={id ?? undefined}
                  aria-current={current}
                  className={cn(
                    'relative inline-flex h-full items-center px-2.5 text-sm whitespace-nowrap text-fg-secondary',
                    'transition-colors duration-150 ease-standard hover:text-fg focus-visible:outline-offset-[-2px]',
                    'after:pointer-events-none after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-accent',
                    'after:origin-center after:scale-x-0 after:transition-transform after:duration-200 after:ease-standard',
                    current && 'text-fg after:scale-x-100',
                  )}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        <a
          href={repository}
          target="_blank"
          rel="noopener noreferrer"
          className="-mr-2 inline-flex h-10 shrink-0 items-center gap-2 rounded-md px-2.5 text-sm text-fg-secondary transition-colors duration-150 ease-standard hover:bg-surface-hover hover:text-fg"
        >
          <Github aria-hidden className="size-4" />
          <span className="max-sm:sr-only">GitHub</span>
          <NewTabHint />
        </a>
      </div>
    </nav>
  );
}
