import type { CSSProperties } from 'react';
import { Badge } from '@jafari/design-system';
import { JafariMark, ProductMark } from '@jafari/icons';
import { PLATFORM_SERVICES, productList, stageLabel } from '@jafari/shared-utils';
import { repoName } from '../data/links';

/**
 * The JAFARI ecosystem as it is today:
 *   JAFARI (brand + what is shared now)
 *     → four independent products (own repository, own release cycle)
 *       ⇢ shared infrastructure that is only planned (dashed, never linked).
 * There is deliberately no line between two products: no integration between
 * products ships today. Connectors are CSS (styles.css, .arch-*); the lists
 * carry the meaning for assistive technology.
 */
export function ArchitectureDiagram() {
  const products = productList();
  return (
    <div className="arch">
      <div className="arch-root w-full rounded-lg border border-border-strong bg-surface p-5 shadow-edge light:shadow-sm lg:max-w-xl">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-bg-subtle text-fg">
            <JafariMark size={22} />
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-fg">JAFARI</p>
            <p className="text-small text-fg-secondary">
              The brand and what the products share today
            </p>
          </div>
        </div>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Shared today">
          {['One brand', 'One design system', 'This web platform'].map((item) => (
            <li key={item}>
              <Badge variant="neutral" className="gap-1.5">
                <span aria-hidden="true" className="size-1.5 rounded-[1px] bg-fg-secondary" />
                {item}
              </Badge>
            </li>
          ))}
        </ul>
      </div>

      <h3 className="sr-only">Products: four independent repositories and release cycles</h3>
      <ul className="arch-list" data-products="" style={{ '--arch-cols': 4 } as CSSProperties}>
        {products.map((product) => (
          <li key={product.id}>
            <div className="arch-node flex flex-col rounded-lg border border-border bg-surface p-4 shadow-edge light:shadow-sm sm:max-lg:flex-row sm:max-lg:items-center sm:max-lg:gap-6">
              <div className="flex items-center gap-2.5 sm:max-lg:w-32 sm:max-lg:shrink-0">
                <ProductMark product={product.id} size={20} />
                <p className="font-medium text-fg">{product.shortName}</p>
              </div>
              <p className="mt-2 font-mono text-[12px] text-fg-secondary sm:max-lg:mt-0 sm:max-lg:flex-1">
                {repoName(product.id)}
              </p>
              <p className="mt-3 flex items-center gap-2 text-caption text-fg-tertiary sm:max-lg:mt-0 lg:mt-auto lg:pt-3">
                <span>{stageLabel(product.status.stage)}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tnum">v{product.status.version}</span>
              </p>
            </div>
          </li>
        ))}
      </ul>

      <h3 className="mt-8 mb-3 flex items-center gap-2 text-small font-medium text-fg-secondary lg:sr-only">
        Shared infrastructure
        <Badge variant="outline" size="sm">
          Planned
        </Badge>
      </h3>
      <ul className="arch-list" data-planned="" style={{ '--arch-cols': 3 } as CSSProperties}>
        {PLATFORM_SERVICES.map((service) => (
          <li key={service.id}>
            <div className="arch-node flex flex-col rounded-lg border border-dashed border-border-strong p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-fg-secondary">{service.name}</p>
                <Badge variant="outline" size="sm">
                  Planned
                </Badge>
              </div>
              <p className="mt-2 text-small text-fg-tertiary">{service.purpose}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
