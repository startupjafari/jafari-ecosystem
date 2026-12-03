import { cn } from '@jafari/design-system';
import type { ReactNode } from 'react';

export interface TranscriptProps {
  /** The command, without the `$ ` prompt. */
  command: string;
  /** Optional comment line printed above the command (e.g. a translation). */
  comment?: string;
  /** Output lines exactly as the CLI prints them. */
  output: readonly string[];
  /** How to colour the output. */
  format?: 'doctor' | 'explain' | 'plain';
  /** Accessible name of the scroll region. */
  label: string;
  className?: string;
}

const STATUS_TONE: Record<string, string> = {
  '[ ok ]': 'text-success-text',
  '[info]': 'text-info-text',
  '[warn]': 'text-warning-text',
  '[FAIL]': 'text-danger-text',
};

function doctorLine(line: string): ReactNode {
  const tag = line.slice(0, 6);
  const tone = STATUS_TONE[tag];
  if (!tone) return <span className="text-fg">{line}</span>;
  const id = line.slice(6, 24);
  const rest = line.slice(24);
  return (
    <>
      <span className={tone}>{tag}</span>
      <span className="text-fg">{id}</span>
      <span className="text-fg-secondary">{rest}</span>
    </>
  );
}

function explainLine(line: string): ReactNode {
  const match = /^(\s*[a-z]+:)(\s+)(.*)$/.exec(line);
  if (!match) return <span className="text-fg">{line}</span>;
  return (
    <>
      <span className="text-fg-tertiary">{match[1]}</span>
      {match[2]}
      <span className="text-fg-secondary">{match[3]}</span>
    </>
  );
}

/**
 * A recorded CLI transcript in monospace: prompt, command, output. Long lines
 * scroll inside the block (it is a focusable, labelled region), never the page.
 * The text is real output; nothing here runs anything.
 */
export function Transcript({
  command,
  comment,
  output,
  format = 'plain',
  label,
  className,
}: TranscriptProps) {
  const render = format === 'doctor' ? doctorLine : format === 'explain' ? explainLine : null;
  return (
    <pre
      tabIndex={0}
      role="region"
      aria-label={label}
      className={cn(
        'nano-term overflow-x-auto px-4 py-4 font-mono text-code whitespace-pre sm:px-5',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
        className,
      )}
    >
      <code className="block w-max min-w-full">
        {comment ? <span className="block text-fg-tertiary"># {comment}</span> : null}
        <span className="block">
          <span className="select-none text-accent-text">$ </span>
          <span className="text-fg">{command}</span>
        </span>
        {output.map((line, i) => (
          <span key={i} className="block">
            {line === '' ? (
              ' '
            ) : render ? (
              render(line)
            ) : (
              <span className="text-fg-secondary">{line}</span>
            )}
          </span>
        ))}
      </code>
    </pre>
  );
}
