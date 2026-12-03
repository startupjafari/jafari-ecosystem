import { ArrowRight, ProductMark } from '@jafari/icons';
import { siteUrl, type Product } from '@jafari/shared-utils';
import { PRODUCT_FACTS } from '../data/products';
import { ProductPlate } from './ProductPlate';
import { StageBadge } from './StageBadge';

/**
 * One product in the ecosystem overview. The card sets `data-accent` to the
 * product, so its mark, figure highlight, link and focus ring use that accent
 * and nothing else on the page does. The whole card is one link (stretched from
 * the product name) to the product's own site.
 */
export function ProductCard({ product }: { product: Product }) {
  const facts = PRODUCT_FACTS[product.id];
  const titleId = `product-${product.id}-title`;
  return (
    <article
      data-accent={product.id}
      aria-labelledby={titleId}
      className="group/card relative flex h-full flex-col rounded-xl border border-border bg-surface p-2 shadow-edge transition-jf hover:border-border-strong light:shadow-sm light:hover:shadow-md has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-accent"
    >
      <ProductPlate product={product.id} />
      <div className="flex flex-1 flex-col px-3 pt-5 pb-3 sm:px-4 sm:pt-6 sm:pb-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <h3 id={titleId} className="flex items-center gap-2.5 text-h4 text-fg">
            <ProductMark product={product.id} size={22} />
            <a
              href={siteUrl(product.id, '/')}
              className="outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"
            >
              {product.name}
            </a>
          </h3>
          <StageBadge status={product.status} />
        </div>
        <p className="mt-4 eyebrow text-fg-tertiary">{product.category}</p>
        <p className="mt-2 text-body font-medium text-fg">{product.tagline}</p>
        <p className="mt-2 text-small text-fg-secondary">{product.summary}</p>

        <dl className="mt-6 grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 border-t border-border pt-4 text-small">
          <dt className="text-fg-tertiary">Platform</dt>
          <dd className="text-fg-secondary">{product.platform}</dd>
          <dt className="text-fg-tertiary">Licence</dt>
          <dd className="text-fg-secondary">{facts.licence}</dd>
        </dl>

        <p
          aria-hidden="true"
          className="mt-auto inline-flex items-center gap-1.5 pt-5 text-small font-medium text-accent-text"
        >
          <span className="font-mono text-[13px]">{product.domain}</span>
          <ArrowRight className="size-4 transition-transform duration-(--jf-duration-fast) group-hover/card:translate-x-0.5" />
        </p>
      </div>
    </article>
  );
}
