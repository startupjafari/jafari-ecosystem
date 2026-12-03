import { Fragment } from 'react';

/**
 * A file path that wraps only after its slashes, never inside a name. One span,
 * so it stays a single flex item inside an inline-flex link. The longest
 * segment (a dated benchmark file name) fits the narrowest column.
 */
export function PathText({ path, className }: { path: string; className?: string }) {
  const parts = path.split('/');
  return (
    <span className={className ? `min-w-0 ${className}` : 'min-w-0'}>
      {parts.map((part, i) => (
        <Fragment key={`${i}-${part}`}>
          {i > 0 ? <wbr /> : null}
          <span className="whitespace-nowrap">
            {part}
            {i < parts.length - 1 ? '/' : ''}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
