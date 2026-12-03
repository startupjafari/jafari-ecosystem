import { TextLink } from '@jafari/design-system';
import { ProductMark } from '@jafari/icons';
import { PRODUCTS } from '@jafari/shared-utils';
import type { Evidence, Statement } from '../data/engineering';
import { repoFile, repoName } from '../data/links';
import { PathText } from './PathText';

/**
 * Measured figures, each with what was measured, its conditions and a link to
 * the file in the product repository it comes from, so it can be checked.
 */
export function EvidenceList({ items }: { items: readonly Evidence[] }) {
  return (
    <ul className="border-b border-border">
      {items.map((item) => (
        <li
          key={`${item.product}-${item.figure}`}
          className="grid gap-x-6 gap-y-2 border-t border-border py-5 sm:grid-cols-[11rem_minmax(0,1fr)]"
        >
          <div>
            <p className="font-mono text-[15px] leading-snug font-medium text-fg tnum">
              {item.figure}
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-caption text-fg-tertiary">
              <ProductMark product={item.product} size={12} />
              {PRODUCTS[item.product].name}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-small text-fg-secondary">{item.what}</p>
            <p className="mt-1.5 text-caption text-fg-tertiary">{item.caveat}</p>
            <p className="mt-1 text-caption">
              <TextLink
                href={repoFile(item.product, item.source)}
                external
                variant="subtle"
                className="font-mono text-[11.5px] font-normal"
              >
                <PathText path={`${repoName(item.product)}/${item.source}`} />
              </TextLink>
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Product statements: what a product does, or deliberately does not do. */
export function StatementList({ items }: { items: readonly Statement[] }) {
  return (
    <ul className="border-b border-border">
      {items.map((item) => (
        <li
          key={`${item.product}-${item.text.slice(0, 24)}`}
          className="grid gap-x-6 gap-y-2 border-t border-border py-5 sm:grid-cols-[11rem_minmax(0,1fr)]"
        >
          <p className="flex min-h-[1lh] items-center gap-2 self-start text-small font-medium text-fg">
            <ProductMark product={item.product} size={16} />
            {PRODUCTS[item.product].shortName}
          </p>
          <p className="text-small text-fg-secondary">{item.text}</p>
        </li>
      ))}
    </ul>
  );
}
