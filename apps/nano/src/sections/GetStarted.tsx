import { Button, Callout, CodeBlock, Section, TextLink } from '@jafari/design-system';
import { ArrowUpRight, Github } from '@jafari/icons';
import { REPO, repoFile } from '../content/facts';

interface Step {
  title: string;
  body: string;
  code: string;
  filename: string;
}

const STEPS: readonly Step[] = [
  {
    title: 'Build the engine',
    body: 'Rust 1.100 is installed for you through rust-toolchain.toml.',
    filename: 'build',
    code: `git clone https://github.com/startupjafari/jafari-nano
cd jafari-nano
cargo build --release -p jafari-nano
export PATH="$PWD/target/release:$PATH"`,
  },
  {
    title: 'Add the llama.cpp runtime',
    body: 'The official CPU build b12859, pinned. Nano starts it as a supervised child process; it is never downloaded automatically.',
    filename: 'runtime',
    code: `mkdir -p ~/.local/share/jafari-nano/runtimes && cd ~/.local/share/jafari-nano/runtimes
curl -LO https://github.com/ggml-org/llama.cpp/releases/download/b12859/llama-b12859-bin-ubuntu-x64.tar.gz
mkdir llama-b12859 && tar -xzf llama-b12859-bin-ubuntu-x64.tar.gz -C llama-b12859`,
  },
  {
    title: 'Register a model',
    body: 'Any GGUF file you already have. Qwen3.5-0.8B Q4_K_M is the draft choice for the smallest device classes.',
    filename: 'model',
    code: `jafari-nano models add ~/Downloads/Qwen3.5-0.8B-Q4_K_M.gguf --tier small`,
  },
  {
    title: 'Check the machine, then run',
    body: 'doctor reports SIMD, cgroup limits, the device class and the runtime it found.',
    filename: 'run',
    code: `jafari-nano doctor
jafari-nano run "What is 17% of 2450?"   # exact answer, no model
jafari-nano serve                        # HTTP API on 127.0.0.1:8690`,
  },
];

export function GetStarted() {
  return (
    <Section
      id="get-started"
      eyebrow="Installation"
      title="Build from source on Linux x86_64"
      description="There is no release, installer or Docker image yet. The verified path is a source build on Linux x86_64 with the CPU build of llama.cpp."
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <ol className="flex min-w-0 flex-col lg:col-span-8">
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative flex gap-4 pb-10 last:pb-0 sm:gap-6">
              {i < STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-9 bottom-1 left-[0.9375rem] w-px bg-border-strong"
                />
              ) : null}
              <span
                aria-hidden="true"
                className="relative flex size-8 shrink-0 items-center justify-center rounded-sm border border-accent/60 bg-accent-soft font-mono text-xs font-medium text-accent-soft-text"
              >
                {i + 1}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-3 pt-1">
                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-semibold text-fg">
                    <span className="sr-only">Step {i + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="text-small text-fg-secondary">{step.body}</p>
                </div>
                <CodeBlock code={step.code} language="bash" filename={step.filename} />
              </div>
            </li>
          ))}
        </ol>

        <aside
          aria-label="Before you start"
          className="flex flex-col gap-4 lg:sticky lg:top-32 lg:col-span-4 lg:self-start"
        >
          <Callout variant="warning" title="Not production-ready">
            Suitable for an internal pilot on Linux x86_64 CPU: a local engine, or a headless worker
            behind the HTTP API. GPU, Windows and macOS are not verified.
          </Callout>
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-5 shadow-edge light:shadow-sm">
            <h3 className="text-base font-semibold text-fg">Running it as a service</h3>
            <p className="text-small text-fg-secondary">
              <TextLink href={repoFile('packaging/systemd/jafari-nano.service')} external>
                packaging/systemd/jafari-nano.service
              </TextLink>{' '}
              is a hardened systemd user unit.{' '}
              <TextLink href={repoFile('examples/headless/setup.sh')} external>
                examples/headless/setup.sh
              </TextLink>{' '}
              sets it up with an API key for a headless server.
            </p>
          </div>
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-edge light:shadow-sm">
            <h3 className="text-base font-semibold text-fg">The source</h3>
            <p className="text-small text-fg-secondary">
              Source-available, licence to be decided: you can read the code, but no licence grants
              use or redistribution yet.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button asChild>
                <a href={REPO} target="_blank" rel="noopener noreferrer">
                  <Github aria-hidden="true" />
                  View on GitHub
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Button>
              <Button asChild variant="secondary">
                <a href={repoFile('README.md')} target="_blank" rel="noopener noreferrer">
                  README
                  <ArrowUpRight aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </Section>
  );
}
