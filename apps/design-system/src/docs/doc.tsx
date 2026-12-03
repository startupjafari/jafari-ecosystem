import {
  Badge,
  CodeBlock,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from '@jafari/design-system';
import { createContext, useContext, type ReactNode } from 'react';
import { NAV } from './nav';
import { href, type PageId } from './route';

/** The page a DocSection belongs to (for its permalink). */
export const PageContext = createContext<PageId>('overview');

/** One documented topic: anchor, heading, lead text, examples, notes. */
export function DocSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}) {
  const page = useContext(PageContext);
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 border-t border-border py-14 first-of-type:border-t-0 first-of-type:pt-2 lg:scroll-mt-20"
    >
      <div className="mb-8 flex max-w-2xl flex-col gap-2">
        <h2 id={`${id}-title`} className="text-h3 text-fg">
          <a href={href(page, id)} className="rounded-xs hover:underline">
            {title}
          </a>
        </h2>
        {description ? <p className="text-fg-secondary">{description}</p> : null}
      </div>
      <div className="flex flex-col gap-8">{children}</div>
    </section>
  );
}

/** Live preview with optional code underneath. */
export function Example({
  title,
  description,
  code,
  language = 'tsx',
  children,
  className,
  previewClassName,
  stack = false,
}: {
  title?: ReactNode;
  description?: ReactNode;
  code?: string;
  language?: string;
  children: ReactNode;
  className?: string;
  previewClassName?: string;
  /** Column layout instead of a wrapping row. */
  stack?: boolean;
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-3', className)}>
      {title || description ? (
        <div className="flex flex-col gap-1">
          {title ? <h3 className="text-sm font-semibold text-fg">{title}</h3> : null}
          {description ? <p className="text-small text-fg-secondary">{description}</p> : null}
        </div>
      ) : null}
      <div className="min-w-0 overflow-hidden rounded-lg border border-border">
        <div
          className={cn(
            'min-w-0 bg-bg p-5 sm:p-8',
            stack ? 'flex flex-col gap-4' : 'flex flex-wrap items-center gap-3',
            previewClassName,
          )}
        >
          {children}
        </div>
        {code ? (
          <CodeBlock
            code={code}
            language={language}
            languageLabel=""
            className="rounded-none border-x-0 border-b-0"
          />
        ) : null}
      </div>
    </div>
  );
}

/** A forced visual state with its caption (hover, focus, …). */
export function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2">
      {children}
      <span className="eyebrow text-fg-tertiary">{label}</span>
    </div>
  );
}

export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: ReactNode;
}

export function PropsTable({ rows, label }: { rows: readonly PropRow[]; label: string }) {
  return (
    <>
      <ul
        aria-label={`${label} props`}
        className="divide-y divide-border rounded-lg border border-border sm:hidden"
      >
        {rows.map((row) => (
          <li key={row.name} className="flex flex-col gap-1.5 p-4">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 font-mono text-xs">
              <span className="font-medium text-fg">{row.name}</span>
              {row.default ? <span className="text-fg-tertiary">= {row.default}</span> : null}
            </div>
            <span className="font-mono text-xs text-fg-secondary">{row.type}</span>
            <p className="text-small text-fg-secondary">{row.description}</p>
          </li>
        ))}
      </ul>
      <Table label={`${label} props`} containerClassName="hidden sm:block">
        <TableHeader>
          <TableRow>
            <TableHead>Prop</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Default</TableHead>
            <TableHead>Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.name}>
              <TableCell className="whitespace-nowrap font-mono text-xs">{row.name}</TableCell>
              <TableCell className="font-mono text-xs text-fg-secondary">{row.type}</TableCell>
              <TableCell className="whitespace-nowrap font-mono text-xs">
                {row.default ?? '—'}
              </TableCell>
              <TableCell className="min-w-56">{row.description}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}

/** Accessibility notes for a component. */
export function A11y({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-bg-subtle p-5">
      <div className="mb-3 flex items-center gap-2">
        <Badge variant="accent" size="sm">
          Accessibility
        </Badge>
      </div>
      <ul className="flex list-disc flex-col gap-1.5 pl-5 text-small text-fg-secondary marker:text-fg-tertiary">
        {children}
      </ul>
    </div>
  );
}

/** Contrast ratio label with its WCAG level. */
export function Ratio({ value, large = false }: { value: number; large?: boolean }) {
  const level =
    value >= 7
      ? 'AAA'
      : value >= 4.5
        ? 'AA'
        : value >= 3
          ? large
            ? 'AA large'
            : 'UI 3:1'
          : 'decorative';
  const variant = value >= 4.5 ? 'success' : value >= 3 ? 'warning' : 'neutral';
  return (
    <Badge variant={variant} size="sm" mono title={`Contrast ${value.toFixed(2)}:1`}>
      {value.toFixed(2)} · {level}
    </Badge>
  );
}

/** Page title block; on small screens it also offers a section jump list. */
export function PageHeader({
  page,
  eyebrow,
  title,
  children,
}: {
  page: PageId;
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mb-10 flex flex-col gap-4 border-b border-border pb-10">
      <p className="eyebrow text-accent-text">{eyebrow}</p>
      <h1 className="text-h1 text-fg">{title}</h1>
      {children ? <div className="max-w-2xl text-lead text-fg-secondary">{children}</div> : null}
      <div className="mt-2 lg:hidden">
        <JumpTo page={page} />
      </div>
    </header>
  );
}

function JumpTo({ page }: { page: PageId }) {
  return (
    <Select
      aria-label="Jump to section"
      size="sm"
      defaultValue=""
      containerClassName="max-w-xs"
      onChange={(event) => {
        if (event.target.value) window.location.hash = href(page, event.target.value);
      }}
    >
      <option value="" disabled>
        Jump to section…
      </option>
      {NAV[page].map((group) => (
        <optgroup key={group.label} label={group.label}>
          {group.items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </optgroup>
      ))}
    </Select>
  );
}
