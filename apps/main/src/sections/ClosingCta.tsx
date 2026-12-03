import { buttonClasses, Container } from '@jafari/design-system';
import { ArrowRight, Github, ProductMark } from '@jafari/icons';
import { productList, siteUrl } from '@jafari/shared-utils';
import { EXTERNAL, GITHUB_ORG_URL } from '../data/links';

/** Closing band: go to a product, or to the source. */
export function ClosingCta() {
  return (
    <section aria-labelledby="closing-title" className="pb-20 sm:pb-28">
      <Container>
        <div className="relative overflow-hidden rounded-xl border border-border bg-surface shadow-edge light:shadow-sm">
          <div aria-hidden="true" className="site-grid site-grid-fade-band absolute inset-0" />
          <div className="relative grid gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-14">
            <div className="lg:col-span-6">
              <h2 id="closing-title" className="text-h2 text-fg">
                Start with a product.
              </h2>
              <p className="mt-4 max-w-md text-lead text-fg-secondary">
                Each one has its own site, its own documentation and its source on GitHub.
              </p>
              <a
                href={GITHUB_ORG_URL}
                {...EXTERNAL}
                className={buttonClasses('secondary', 'lg', 'mt-8')}
              >
                <Github aria-hidden="true" />
                GitHub organisation
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
            <ul className="grid gap-2 sm:grid-cols-2 lg:col-span-6">
              {productList().map((product) => (
                <li key={product.id} data-accent={product.id}>
                  <a
                    href={siteUrl(product.id, '/')}
                    className="group/link flex min-h-14 items-center gap-3 rounded-md border border-border bg-bg/60 px-4 py-3 transition-jf hover:border-border-strong hover:bg-surface-hover/60"
                  >
                    <ProductMark product={product.id} size={20} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-fg">{product.shortName}</span>
                      <span className="block truncate font-mono text-[12px] text-fg-tertiary">
                        {product.domain}
                      </span>
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 shrink-0 text-fg-tertiary transition-transform duration-(--jf-duration-fast) group-hover/link:translate-x-0.5 group-hover/link:text-accent-text"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
