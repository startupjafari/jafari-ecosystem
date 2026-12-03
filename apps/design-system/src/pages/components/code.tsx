import {
  Badge,
  CodeBlock,
  IconButton,
  InlineCode,
  Kbd,
  StatusBadge,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  WindowFrame,
} from '@jafari/design-system';
import { RefreshCw, Search } from '@jafari/icons';
import { A11y, DocSection, Example, PropsTable } from '../../docs/doc';

const TSX = `import { LineChart } from '@startupjafari/charts';

export function Revenue({ data }: { data: Point[] }) {
  // Accessible by default: keyboard tooltips, data table fallback.
  return <LineChart data={data} x="month" y="value" height={280} />;
}`;

const SAMPLES: { id: string; label: string; language: string; filename?: string; code: string }[] =
  [
    {
      id: 'shell',
      label: 'Shell',
      language: 'console',
      code: `$ docker run -p 9000:9000 ghcr.io/startupjafari/jafari-storage:0.2.0
listening on 0.0.0.0:9000
$ aws --endpoint-url http://localhost:9000 s3 mb s3://photos
make_bucket: photos`,
    },
    {
      id: 'rust',
      label: 'Rust',
      language: 'rust',
      filename: 'src/main.rs',
      code: `use std::time::Duration;

#[derive(Debug)]
struct Route<'a> { name: &'a str, cost: u32 }

fn main() {
    let r = Route { name: "algorithm", cost: 1 };
    println!("{:?} in {:?}", r, Duration::from_millis(3));
}`,
    },
    {
      id: 'python',
      label: 'Python',
      language: 'python',
      code: `import boto3

s3 = boto3.client("s3", endpoint_url="http://localhost:9000")
for bucket in s3.list_buckets()["Buckets"]:
    print(bucket["Name"])  # photos`,
    },
    {
      id: 'http',
      label: 'HTTP',
      language: 'http',
      code: `GET /photos?list-type=2 HTTP/1.1
Host: localhost:9000
Authorization: AWS4-HMAC-SHA256 Credential=…

HTTP/1.1 200 OK
Content-Type: application/json

{"keyCount": 2, "isTruncated": false}`,
    },
    {
      id: 'toml',
      label: 'TOML',
      language: 'toml',
      filename: 'jafari-terminal.toml',
      code: `# Workspace
[workspace]
name = "production"
default_shell = "zsh"

[[hosts]]
alias = "db-1"
port = 22
forward = { local = 5432, remote = 5432 }`,
    },
    {
      id: 'json',
      label: 'JSON',
      language: 'json',
      filename: 'package.json',
      code: `{
  "name": "@startupjafari/charts",
  "version": "0.1.0",
  "license": "MIT",
  "sideEffects": false
}`,
    },
  ];

export function CodeBlockDocs() {
  return (
    <DocSection
      id="code-block"
      title="CodeBlock"
      description="Filename/language header, copy button with feedback, horizontal scroll, optional line numbers and highlighted lines. The highlighter is about 350 lines, dependency-free and deterministic, so SSR and hydration match."
    >
      <Example
        stack
        previewClassName="p-0 sm:p-0 bg-transparent"
        code={`<CodeBlock
  filename="Revenue.tsx"
  language="tsx"
  showLineNumbers
  highlightLines={[4, 5]}
  code={source}
/>`}
      >
        <CodeBlock
          filename="Revenue.tsx"
          language="tsx"
          code={TSX}
          showLineNumbers
          highlightLines={[4, 5]}
          className="rounded-none border-0"
        />
      </Example>
      <Tabs defaultValue="shell" variant="segmented">
        <TabsList aria-label="Language samples" className="max-w-full overflow-x-auto">
          {SAMPLES.map((s) => (
            <TabsTrigger key={s.id} value={s.id}>
              {s.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {SAMPLES.map((s) => (
          <TabsContent key={s.id} value={s.id}>
            <CodeBlock code={s.code} language={s.language} filename={s.filename} />
          </TabsContent>
        ))}
      </Tabs>
      <PropsTable
        label="CodeBlock"
        rows={[
          {
            name: 'code',
            type: 'string',
            default: 'required',
            description: 'Source; one leading/trailing newline is trimmed.',
          },
          {
            name: 'language',
            type: 'string',
            description:
              'ts, tsx, js, jsx, json, bash/sh, shell/console, rust, python, http, toml; others render as plain text.',
          },
          { name: 'filename', type: 'string', description: 'Header label.' },
          {
            name: 'showLineNumbers',
            type: 'boolean',
            default: 'false',
            description: 'Numbers are aria-hidden and not selectable or copied.',
          },
          { name: 'highlightLines', type: 'number[]', description: '1-based lines to emphasise.' },
          {
            name: 'copyable / wrap',
            type: 'boolean',
            default: 'true / false',
            description: 'Copy button; wrap instead of scroll.',
          },
        ]}
      />
      <A11y>
        <li>The &lt;pre&gt; is focusable (tabindex=0) so keyboard users can scroll long lines.</li>
        <li>
          Copy announces “Copied to clipboard”; syntax colours meet 4.5:1 on the code background.
        </li>
      </A11y>
    </DocSection>
  );
}

export function InlineCodeDocs() {
  return (
    <DocSection
      id="inline-code"
      title="InlineCode & Kbd"
      description="Code in running text and keyboard keys."
    >
      <Example>
        <p className="text-fg-secondary">
          Set <InlineCode>data-accent=&quot;nano&quot;</InlineCode> on any element. Open the command
          palette with <Kbd>⌘</Kbd> <Kbd>K</Kbd> or <Kbd>Ctrl</Kbd> <Kbd>K</Kbd>.
        </p>
      </Example>
    </DocSection>
  );
}

export function WindowFrameDocs() {
  return (
    <DocSection
      id="window-frame"
      title="WindowFrame"
      description="App-window frame for interface previews of Storage, Nano and Terminal. label adds the standard demo label; theme forces dark or light inside the frame; accent forces a product accent."
    >
      <Example
        stack
        previewClassName="bg-bg-subtle"
        code={`<WindowFrame
  title="jafari-storage · console"
  label
  accent="storage"
  toolbar={<IconButton aria-label="Refresh" size="sm"><RefreshCw /></IconButton>}
  statusBar={<span>3 buckets · sample data</span>}
  caption="Interface preview built from the documented console. Sample data."
>
  …
</WindowFrame>`}
      >
        <WindowFrame
          title="jafari-storage · console"
          label
          accent="storage"
          toolbar={
            <>
              <IconButton aria-label="Search" size="sm">
                <Search />
              </IconButton>
              <IconButton aria-label="Refresh" size="sm">
                <RefreshCw />
              </IconButton>
            </>
          }
          statusBar={
            <>
              <span className="text-success-text">● healthy</span>
              <span>3 buckets</span>
              <span className="ml-auto">sample data</span>
            </>
          }
          caption="Interface preview built from the documented console. Sample data; nothing connects to a server."
        >
          <div className="grid gap-0 sm:grid-cols-[11rem_1fr]">
            <nav
              aria-label="Console sections (preview)"
              className="hidden flex-col gap-1 border-r border-border p-3 sm:flex"
            >
              {['Buckets', 'Access keys', 'Cluster', 'Settings'].map((item, i) => (
                <span
                  key={item}
                  className={
                    i === 0
                      ? 'rounded-sm bg-accent-soft px-2 py-1.5 text-sm font-medium text-accent-soft-text'
                      : 'rounded-sm px-2 py-1.5 text-sm text-fg-secondary'
                  }
                >
                  {item}
                </span>
              ))}
            </nav>
            <div className="flex flex-col gap-2 p-4">
              {[
                ['photos', '1,204 objects', '2.1 GB'],
                ['backups', '38 objects', '14.8 GB'],
                ['logs', '9,331 objects', '640 MB'],
              ].map(([name, count, size]) => (
                <div
                  key={name}
                  className="flex items-center gap-3 rounded-md border border-border bg-surface px-3 py-2.5 text-sm"
                >
                  <span className="font-medium text-fg">{name}</span>
                  <Badge size="sm" variant="neutral" className="hidden sm:inline-flex">
                    versioned
                  </Badge>
                  <span className="ml-auto tnum text-fg-secondary">{count}</span>
                  <span className="w-16 text-right font-mono text-xs tnum text-fg-tertiary">
                    {size}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </WindowFrame>
        <div className="grid gap-4 md:grid-cols-2">
          <WindowFrame title="nano — ask" theme="dark" accent="nano" label="Sample transcript">
            <pre className="jf-code overflow-x-auto p-4 font-mono text-code">
              <span className="tok-prompt">$ </span>
              <span className="tok-function">jafari-nano</span> ask{' '}
              <span className="tok-string">&quot;2 + 2&quot;</span>
              {'\n'}4{'\n'}
              <span className="tok-comment"># path: algorithm · 0.2 ms</span>
            </pre>
          </WindowFrame>
          <WindowFrame
            title="terminal — workspace"
            theme="light"
            accent="terminal"
            controls="none"
            toolbar={<StatusBadge stage="pre-release" size="sm" />}
          >
            <div className="flex flex-col gap-2 p-4 text-sm">
              <span className="font-medium text-fg">Forced light theme inside any page</span>
              <span className="text-fg-secondary">
                Tokens, accent and text colour re-resolve for the subtree.
              </span>
              <span className="text-accent-text">accent-text in light</span>
            </div>
          </WindowFrame>
        </div>
      </Example>
      <PropsTable
        label="WindowFrame"
        rows={[
          {
            name: 'title',
            type: 'ReactNode',
            default: 'required',
            description: 'Title bar text; names the figure.',
          },
          {
            name: 'label',
            type: 'ReactNode | true',
            description: 'Demo label in the title bar (true = standard text).',
          },
          {
            name: 'theme',
            type: "'inherit' | 'dark' | 'light'",
            default: "'inherit'",
            description: 'Force a theme for the frame.',
          },
          { name: 'accent', type: 'AccentId', description: 'Force a product accent.' },
          {
            name: 'toolbar / statusBar / caption',
            type: 'ReactNode',
            description: 'Title bar actions, footer, visible caption.',
          },
          {
            name: 'controls',
            type: "'dots' | 'none'",
            default: "'dots'",
            description: 'Window controls (neutral).',
          },
        ]}
      />
      <A11y>
        <li>A &lt;figure&gt; named by the title; caption is a &lt;figcaption&gt;.</li>
        <li>
          Controls inside previews must be inert or clearly labelled as a preview — no fake uploads
          or connections.
        </li>
      </A11y>
    </DocSection>
  );
}
