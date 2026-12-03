import { CopyButton, cn } from '@jafari/design-system';

export interface InstallCommandProps {
  command: string;
  className?: string;
}

/** A shell command on one line with a copy button. Long commands scroll inside the field. */
export function InstallCommand({ command, className }: InstallCommandProps) {
  return (
    <div
      className={cn(
        'flex h-11 min-w-0 items-center gap-3 rounded-md border border-border-strong bg-bg-subtle pr-1.5 pl-4 font-mono text-sm shadow-edge light:bg-surface',
        className,
      )}
    >
      <span aria-hidden="true" className="select-none text-fg-tertiary">
        $
      </span>
      {/* Focusable so the command can be scrolled with the keyboard on narrow screens. */}
      <code
        tabIndex={0}
        className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-xs text-fg [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {command}
      </code>
      <CopyButton value={command} label="Copy install command" size="md" />
    </div>
  );
}
