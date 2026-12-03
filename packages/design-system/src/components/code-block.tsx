import { FileCode2 } from 'lucide-react';
import { useMemo, type ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { highlightLines, normalizeLanguage } from '../lib/highlight';
import { CopyButton } from './copy-button';

export interface CodeBlockProps extends Omit<ComponentProps<'div'>, 'children'> {
  code: string;
  /** ts, tsx, js, jsx, json, bash/sh, shell/console, rust, python, http, toml, text. */
  language?: string;
  /** Shown in the header, e.g. "vite.config.ts". */
  filename?: string;
  /** Label override for the language badge (defaults to the language name). */
  languageLabel?: string;
  showLineNumbers?: boolean;
  /** 1-based line numbers to emphasise. */
  highlightLines?: readonly number[];
  /** Copy button (default true). */
  copyable?: boolean;
  /** Wrap long lines instead of scrolling horizontally. */
  wrap?: boolean;
  /** Trim one leading/trailing newline from template literals (default true). */
  trim?: boolean;
  preClassName?: string;
}

/**
 * Code sample with deterministic highlighting (identical on server and client),
 * optional filename/language header, line numbers and a copy button.
 */
export function CodeBlock({
  code,
  language,
  filename,
  languageLabel,
  showLineNumbers = false,
  highlightLines: emphasised,
  copyable = true,
  wrap = false,
  trim = true,
  className,
  preClassName,
  ...props
}: CodeBlockProps) {
  const source = trim ? code.replace(/^\n/, '').replace(/\n\s*$/, '') : code;
  const lang = normalizeLanguage(language);
  const lines = useMemo(() => highlightLines(source, lang), [source, lang]);
  const marked = new Set(emphasised ?? []);
  const label = languageLabel ?? (language && lang !== 'text' ? language : undefined);
  const hasHeader = Boolean(filename || label);
  const gutterWidth = `${String(lines.length).length + 1}ch`;

  const copy = copyable ? (
    <CopyButton value={source} label="Copy code" copiedLabel="Copied" />
  ) : null;

  return (
    <div
      data-language={lang}
      className={cn(
        'group/code relative min-w-0 overflow-hidden rounded-lg border border-border bg-code-bg',
        className,
      )}
      {...props}
    >
      {hasHeader ? (
        <div className="flex h-10 items-center justify-between gap-3 border-b border-border pl-4 pr-1.5">
          <div className="flex min-w-0 items-center gap-2 font-mono text-xs text-fg-secondary">
            {filename ? (
              <>
                <FileCode2 aria-hidden="true" className="size-3.5 shrink-0 text-fg-tertiary" />
                <span className="truncate">{filename}</span>
              </>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {label ? <span className="eyebrow px-1.5 text-fg-tertiary">{label}</span> : null}
            {copy}
          </div>
        </div>
      ) : null}
      <pre
        tabIndex={0}
        className={cn(
          'jf-code overflow-x-auto py-4 font-mono text-code',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
          wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre',
          !hasHeader && copyable && 'pr-10',
          preClassName,
        )}
      >
        <code className={cn('block', wrap ? 'w-full' : 'w-max min-w-full')}>
          {lines.map((tokens, index) => {
            const n = index + 1;
            return (
              <span
                key={n}
                data-line={n}
                className={cn(
                  'block px-4',
                  marked.has(n) && 'bg-accent-soft shadow-[inset_2px_0_0_var(--jf-accent)]',
                )}
              >
                {showLineNumbers ? (
                  <span
                    aria-hidden="true"
                    className="mr-4 inline-block select-none text-right text-fg-tertiary"
                    style={{ width: gutterWidth }}
                  >
                    {n}
                  </span>
                ) : null}
                {tokens.length === 0
                  ? ' '
                  : tokens.map((token, i) =>
                      token.type ? (
                        <span key={i} className={`tok-${token.type}`}>
                          {token.value}
                        </span>
                      ) : (
                        token.value
                      ),
                    )}
              </span>
            );
          })}
        </code>
      </pre>
      {!hasHeader && copy ? (
        <div className="absolute right-1.5 top-1.5 rounded-sm bg-code-bg">{copy}</div>
      ) : null}
    </div>
  );
}
