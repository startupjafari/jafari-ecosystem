import {
  CodeBlock,
  InlineCode,
  Section,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TextLink,
} from '@jafari/design-system';
import { CircleX, KeyRound, Lock, SlidersHorizontal, type Icon } from '@jafari/icons';
import { useId, type ReactNode } from 'react';
import { repoFile, repoTree } from '../content/facts';

const OPENAI_ENDPOINTS = [
  { method: 'POST', path: '/v1/chat/completions', note: 'SSE streaming' },
  { method: 'POST', path: '/v1/completions', note: '' },
  { method: 'GET', path: '/v1/models', note: '' },
  { method: 'POST', path: '/v1/embeddings', note: 'static embedder' },
] as const;

const NATIVE = [
  'system',
  'hardware',
  'models',
  'runtimes',
  'stats',
  'router/stats',
  'benchmark',
  'knowledge',
  'cache',
  'memory',
  'jobs',
  'requests/{id}/cancel',
] as const;

const ADMIN = ['keys', 'logs', 'config', 'optimize'] as const;

const CURL = `curl -s localhost:8690/v1/chat/completions \\
  -H 'content-type: application/json' \\
  -d '{
    "model": "auto",
    "messages": [{
      "role": "user",
      "content": "What is 19*13? Answer with the number only."
    }]
  }'
# → "247", nano.provenance.route = "algorithmic", no model was loaded`;

const TYPESCRIPT = `// sdk/typescript in the repository. Zero dependencies, Node ≥ 20.
// Not published to npm.
import { NanoClient } from '@jafari/nano-client';

const prompt = 'Hello';
const client = new NanoClient('http://127.0.0.1:8690', {
  apiKey: process.env.JAFARI_NANO_API_KEY,
});
for await (const chunk of client.chatStream({
  model: 'auto',
  messages: [{ role: 'user', content: prompt }],
  max_tokens: 256,
}))
  process.stdout.write(chunk.choices[0]?.delta?.content ?? '');`;

const PYTHON = `# sdk/python/jafari_nano.py in the repository. Stdlib only, Python 3.9+.
# Not on PyPI.
from jafari_nano import NanoClient

c = NanoClient("http://127.0.0.1:8690")  # api_key="jnk_..." when auth is on
request = {"model": "auto", "messages": [{"role": "user", "content": "Hello"}]}
for chunk in c.chat_stream(request):
    print(chunk["choices"][0]["delta"].get("content", ""), end="", flush=True)`;

function Method({ method }: { method: 'GET' | 'POST' }) {
  return (
    <span className="inline-flex h-5 w-11 shrink-0 items-center justify-center rounded-xs border border-border-strong font-mono text-[10px] font-medium text-fg-secondary">
      {method}
    </span>
  );
}

const RULES: readonly { icon: Icon; title: string; body: ReactNode }[] = [
  {
    icon: Lock,
    title: 'Loopback by default',
    body: (
      <>
        The daemon listens on <InlineCode>127.0.0.1:8690</InlineCode> and needs no key there. Any
        other address requires both <InlineCode>allow_external = true</InlineCode> and{' '}
        <InlineCode>require_auth = true</InlineCode>.
      </>
    ),
  },
  {
    icon: KeyRound,
    title: 'API keys',
    body: (
      <>
        <InlineCode>Authorization: Bearer jnk_&lt;id&gt;_&lt;secret&gt;</InlineCode>. Keys are
        stored as salted SHA-256, the secret is shown once, tenants are isolated and admin keys are
        separate.
      </>
    ),
  },
  {
    icon: SlidersHorizontal,
    title: 'Limits',
    body: '120 requests per minute, 16 concurrent requests, 1 MiB bodies and a 300 s timeout by default.',
  },
  {
    icon: CircleX,
    title: 'Honest refusals',
    body: (
      <>
        <InlineCode>n &gt; 1</InlineCode>, tools and functions, logprobs and non-text content are
        refused as <InlineCode>unsupported</InlineCode>. Sampling parameters are accepted but
        ignored, and the response lists them in <InlineCode>X-Nano-Ignored-Params</InlineCode>.
      </>
    ),
  },
];

export function Api() {
  const codeLabel = useId();
  return (
    <Section
      id="api"
      tone="subtle"
      eyebrow="HTTP API"
      title="OpenAI-compatible, loopback by default"
      description="jafari-nano serve starts one daemon on http://127.0.0.1:8690. OpenAI-compatible clients can talk to it, and every answer reports the route that produced it."
    >
      <div className="flex flex-col gap-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-8 lg:col-span-5">
            <div className="flex flex-col gap-3">
              <h3 className="text-base font-semibold text-fg">OpenAI-compatible</h3>
              <ul className="flex flex-col divide-y divide-border border-y border-border">
                {OPENAI_ENDPOINTS.map((e) => (
                  <li key={e.path} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                    <Method method={e.method} />
                    <code className="flex-1 basis-auto font-mono text-xs whitespace-nowrap text-fg">
                      {e.path}
                    </code>
                    {e.note ? (
                      <span className="ml-auto text-caption whitespace-nowrap text-fg-tertiary">
                        {e.note}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
              <p className="text-small text-fg-secondary">
                <InlineCode>model: &quot;auto&quot;</InlineCode> lets the router choose. The{' '}
                <InlineCode>nano</InlineCode> extension adds <InlineCode>mode</InlineCode>,{' '}
                <InlineCode>collections</InlineCode>, <InlineCode>session_id</InlineCode> and{' '}
                <InlineCode>force_route</InlineCode>; answers carry{' '}
                <InlineCode>nano.provenance</InlineCode> and <InlineCode>nano.stats</InlineCode>,
                including <InlineCode>cpu_ms</InlineCode>.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="text-base font-semibold text-fg">
                Native <code className="font-mono text-[0.9em]">/api/v1</code>
              </h3>
              <ul className="flex flex-wrap gap-1.5" aria-label="Native endpoints">
                {NATIVE.map((name) => (
                  <li key={name}>
                    <code className="inline-flex h-6 items-center rounded-xs border border-border bg-surface px-1.5 font-mono text-[11px] text-fg">
                      {name}
                    </code>
                  </li>
                ))}
              </ul>
              <p className="text-small text-fg-secondary">
                Admin keys only:{' '}
                {ADMIN.map((a, i) => (
                  <span key={a}>
                    <InlineCode>{a}</InlineCode>
                    {i < ADMIN.length - 1 ? ', ' : ''}
                  </span>
                ))}
                . Service: <InlineCode>/health</InlineCode>, <InlineCode>/ready</InlineCode>,{' '}
                <InlineCode>/metrics</InlineCode>. The OpenAPI 3.1 document is served at{' '}
                <InlineCode>GET /openapi.json</InlineCode>.
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-3 lg:col-span-7">
            <Tabs defaultValue="curl" variant="segmented" className="gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 id={codeLabel} className="text-base font-semibold text-fg">
                  Call it
                </h3>
                <TabsList aria-labelledby={codeLabel}>
                  <TabsTrigger value="curl">curl</TabsTrigger>
                  <TabsTrigger value="ts">TypeScript</TabsTrigger>
                  <TabsTrigger value="py">Python</TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="curl">
                <CodeBlock code={CURL} language="bash" filename="chat completion" />
              </TabsContent>
              <TabsContent value="ts">
                <CodeBlock code={TYPESCRIPT} language="ts" filename="stream.ts" />
              </TabsContent>
              <TabsContent value="py">
                <CodeBlock code={PYTHON} language="python" filename="stream.py" />
              </TabsContent>
            </Tabs>
            <p className="text-caption text-fg-tertiary">
              The SDKs live in the repository and are not published to npm or PyPI: TypeScript in{' '}
              <TextLink href={repoTree('sdk/typescript')} external variant="subtle">
                sdk/typescript
              </TextLink>
              , Python in{' '}
              <TextLink href={repoFile('sdk/python/jafari_nano.py')} external variant="subtle">
                sdk/python
              </TextLink>
              , Rust in <code className="font-mono">nano-client</code>. Streams use the OpenAI chunk
              format and end with <code className="font-mono">data: [DONE]</code>; closing the
              connection cancels the generation.
            </p>
          </div>
        </div>

        <ul className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {RULES.map((rule) => (
            <li key={rule.title} className="flex flex-col gap-2 border-t border-border pt-5">
              <rule.icon aria-hidden="true" className="size-5 text-accent-text" />
              <h3 className="text-base font-semibold text-fg">{rule.title}</h3>
              <p className="text-small text-fg-secondary">{rule.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
