import { Button, Container } from '@jafari/design-system';
import { ArrowRight, ProductMark } from '@jafari/icons';
import { productList, siteUrl } from '@jafari/shared-utils';

const PAGES = [
  { href: '/engineering', label: 'Engineering', text: 'Values and the evidence behind them.' },
  { href: '/docs', label: 'Documentation', text: 'Where each product is documented.' },
  { href: '/about', label: 'About', text: 'What JAFARI is and where the work happens.' },
] as const;

/** A path that arrives where its module should be, and finds an empty square. */
function MissingModule() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="h-auto w-full max-w-[12rem]">
      <defs>
        <pattern id="jf-404-cell" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" strokeWidth="1" className="stroke-border" />
        </pattern>
        <radialGradient id="jf-404-fade" cx="50%" cy="50%" r="50%">
          <stop offset="0.4" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="jf-404-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
          <rect width="200" height="200" fill="url(#jf-404-fade)" />
        </mask>
      </defs>
      <rect width="200" height="200" fill="url(#jf-404-cell)" mask="url(#jf-404-mask)" />
      <path
        d="M20 160H80V100H120"
        fill="none"
        strokeWidth="4"
        strokeLinejoin="miter"
        className="stroke-fg-secondary"
      />
      <rect x="16" y="156" width="8" height="8" rx="1.5" className="fill-fg-secondary" />
      <rect
        x="131"
        y="81"
        width="38"
        height="38"
        rx="6"
        fill="none"
        strokeWidth="2"
        strokeDasharray="5 5"
        className="stroke-accent"
      />
    </svg>
  );
}

export function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-title" className="border-b border-border">
      <Container className="grid gap-12 py-16 sm:py-24 lg:grid-cols-12 lg:gap-8 lg:py-28">
        <div className="lg:col-span-7">
          <p className="eyebrow text-fg-tertiary">Error 404</p>
          <h1 id="not-found-title" className="mt-4 text-h1 text-fg">
            Page not found
          </h1>
          <p className="mt-5 max-w-xl text-lead text-fg-secondary">
            There is nothing at this address on jafari.tech. The link may be out of date, or the
            address may have a typo.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" data-cta="primary">
              <a href="/">Back to home</a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href="/#products">See the products</a>
            </Button>
          </div>
        </div>
        <div className="hidden items-center justify-center lg:col-span-4 lg:col-start-9 lg:flex">
          <MissingModule />
        </div>

        <nav aria-labelledby="not-found-products" className="lg:col-span-7">
          <h2 id="not-found-products" className="eyebrow text-fg-tertiary">
            Products
          </h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {productList().map((product) => (
              <li key={product.id} data-accent={product.id}>
                <a
                  href={siteUrl(product.id, '/')}
                  className="group/link flex h-full items-start gap-3 rounded-lg border border-border bg-surface p-4 transition-jf hover:border-border-strong"
                >
                  <ProductMark product={product.id} size={20} className="mt-0.5 shrink-0" />
                  <span className="min-w-0">
                    <span className="block font-medium text-fg">{product.name}</span>
                    <span className="mt-0.5 block text-small text-fg-secondary">
                      {product.tagline}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="not-found-pages" className="lg:col-span-4 lg:col-start-9">
          <h2 id="not-found-pages" className="eyebrow text-fg-tertiary">
            Pages
          </h2>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {PAGES.map((page) => (
              <li key={page.href}>
                <a
                  href={page.href}
                  className="group/page flex items-center justify-between gap-4 py-3.5"
                >
                  <span>
                    <span className="block font-medium text-fg">{page.label}</span>
                    <span className="block text-small text-fg-secondary">{page.text}</span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-fg-tertiary transition-transform duration-(--jf-duration-fast) group-hover/page:translate-x-0.5 group-hover/page:text-fg"
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </section>
  );
}
