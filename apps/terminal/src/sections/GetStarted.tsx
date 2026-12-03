import { Button, CodeBlock, InlineCode, Section } from '@jafari/design-system';
import { BookOpen, Github } from '@jafari/icons';
import type { ReactNode } from 'react';
import { REPO, repoFile } from '../content/facts';
import { ReleaseBadge } from '../components/ReleaseBadge';

const STEPS: readonly { title: string; body: ReactNode; code?: string; language?: string }[] = [
  {
    title: 'Install the toolchain',
    body: (
      <>
        Rust 1.100 (pinned in <InlineCode>rust-toolchain.toml</InlineCode>), Node 24 and pnpm 12. On
        Debian or Ubuntu, the packages Tauri 2 needs, WebKitGTK 4.1 included. On Windows: Visual
        Studio Build Tools (C++) and WebView2. On macOS: Xcode Command Line Tools.
      </>
    ),
    code: `sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file \\
  libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev`,
    language: 'bash',
  },
  {
    title: 'Clone and run the desktop app',
    body: 'Development mode starts Vite and the Tauri shell together.',
    code: `git clone ${REPO}.git
cd jafari-terminal
source ~/.nvm/nvm.sh && nvm use   # Node 24 from .nvmrc
pnpm install
pnpm dev                          # desktop app in development mode`,
    language: 'bash',
  },
  {
    title: 'Try the CLI and the tests',
    body: 'The CLI runs on the same core and database as the desktop app.',
    code: `cargo run -p jafari-terminal-cli -- --help
cargo test --workspace && pnpm -r test`,
    language: 'bash',
  },
  {
    title: 'Build installers for your OS',
    body: (
      <>
        Packages land in <InlineCode>target/release/bundle</InlineCode>. They are unsigned.
      </>
    ),
    code: 'scripts/build-release.sh',
    language: 'bash',
  },
];

export function GetStarted() {
  return (
    <Section
      id="get-started"
      eyebrow="Get started"
      title={
        <>
          Build it from source
          <span
            aria-hidden="true"
            className="ml-2 inline-block h-[0.82em] w-[0.42em] translate-y-[0.06em] bg-accent"
          />
        </>
      }
      description="Version 0.1.0 is not published, so there is nothing to download yet. The source is on GitHub, with the same commands the project uses."
      className="border-t border-border"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        <ol className="flex min-w-0 flex-col gap-10 lg:col-span-8">
          {STEPS.map((step, i) => (
            <li key={step.title} className="grid min-w-0 grid-cols-[2rem_minmax(0,1fr)] gap-x-4">
              <span
                aria-hidden="true"
                className="flex size-8 items-center justify-center rounded-md border border-border bg-bg-subtle font-mono text-xs text-fg-secondary"
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="pt-1 text-base font-semibold text-fg">{step.title}</h3>
                <p className="mt-1.5 text-small text-fg-secondary">{step.body}</p>
              </div>
              {step.code ? (
                // Full width on phones; aligned with the text from sm up.
                <CodeBlock
                  code={step.code}
                  language={step.language}
                  className="col-span-2 mt-4 min-w-0 sm:col-span-1 sm:col-start-2"
                />
              ) : null}
            </li>
          ))}
        </ol>

        <aside aria-labelledby="status-title" className="lg:col-span-4">
          <div className="rounded-lg border border-border bg-surface p-6 shadow-edge light:shadow-sm lg:sticky lg:top-32">
            <div className="flex flex-col items-start gap-2.5">
              <h3 id="status-title" className="text-base font-semibold text-fg">
                Where things stand
              </h3>
              <ReleaseBadge />
            </div>
            <ul className="mt-5 flex flex-col text-small text-fg-secondary">
              <li className="border-t border-border py-3">
                <span className="text-fg">Not published.</span> No tag, no GitHub release, no
                downloads.
              </li>
              <li className="border-t border-border py-3">
                <span className="text-fg">Unsigned builds.</span> Windows and macOS are built in CI
                only. No auto-update.
              </li>
              <li className="border-t border-border py-3">
                <span className="text-fg">Licence not chosen.</span> Source-available, all rights
                reserved: you can read the code, not use, copy or redistribute it, until a licence
                is chosen.
              </li>
            </ul>
            <div className="mt-5 flex flex-col gap-2">
              <Button asChild>
                <a href={REPO} target="_blank" rel="noopener noreferrer">
                  <Github aria-hidden="true" />
                  View on GitHub
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Button>
              <Button asChild variant="secondary">
                <a
                  href={repoFile('docs/development/TOOLCHAIN.md')}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <BookOpen aria-hidden="true" />
                  Toolchain notes
                  <span className="sr-only"> (opens in a new tab, in Russian)</span>
                </a>
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </Section>
  );
}
