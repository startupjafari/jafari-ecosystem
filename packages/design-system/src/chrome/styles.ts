/** Class recipes shared by the chrome components. */

/** Top-level header navigation item (link or the Products trigger). */
export const navItemClass =
  'relative inline-flex h-9 items-center gap-1 rounded-md px-3 text-sm font-medium text-fg-secondary ' +
  'transition-colors duration-150 ease-standard hover:bg-surface-hover hover:text-fg';

/**
 * Current page/site marker: brighter text and a 2px accent bar sitting on the
 * header's bottom hairline.
 */
export const navItemCurrentClass =
  'text-fg after:pointer-events-none after:absolute after:inset-x-3 after:-bottom-[14px] after:h-0.5 after:rounded-full after:bg-accent';

/** Section heading inside menus and the footer. */
export const eyebrowClass = 'text-xs font-medium tracking-wide text-fg-tertiary uppercase';

/** Header translucency once the page has scrolled (no heavy glass). */
export const stickyBarClass =
  'border-b border-border bg-bg transition-[background-color,box-shadow] duration-200 ease-standard';
export const stickyBarScrolledClass =
  'bg-bg/85 shadow-sm backdrop-blur-md supports-[backdrop-filter]:bg-bg/75';

/**
 * Meta text (category, status) inside a product row. Tertiary text only meets
 * AA on bg/surface, so it lifts to the secondary colour whenever the row is
 * tinted (current, hover, keyboard focus).
 */
export function rowMetaClass(tinted: boolean): string {
  return tinted
    ? 'text-fg-secondary'
    : 'text-fg-tertiary group-hover/product:text-fg-secondary group-focus-visible/product:text-fg-secondary';
}
