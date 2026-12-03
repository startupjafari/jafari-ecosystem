import {
  Badge,
  CodeBlock,
  InlineCode,
  Section,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@jafari/design-system';

/** Brief §4 and §8: tested models, the draft shortlist per device class, decode on the test machine. */
const TESTED = [
  {
    model: 'Qwen3.5-0.8B',
    quant: 'Q4_K_M',
    shortlist: 'Fast · classes A, B, C',
    decode: '33.5 t/s, 2 threads',
  },
  {
    model: 'Qwen3.5-2B',
    quant: 'Q4_K_M',
    shortlist: 'Standard · classes B, C',
    decode: '14.8 t/s',
  },
  { model: 'Qwen3.5-4B', quant: 'Q4_K_M', shortlist: 'Deep · class C', decode: '≈ 7 t/s' },
  { model: 'Qwen3-0.6B', quant: '', shortlist: 'not on the shortlist', decode: '' },
  { model: 'SmolLM2-135M', quant: '', shortlist: 'not on the shortlist', decode: '' },
] as const;

// Placeholders are upper-case words: the shell highlighter reads < > and | as operators.
const MODEL_COMMANDS = `# --tier small, standard or deep
# --mode copy, hardlink, move or in-place
jafari-nano models add FILE.gguf --tier small --sha256 HASH
jafari-nano models list
jafari-nano models inspect ID          # licence, fit for this machine
jafari-nano models load ID             # into the running daemon
jafari-nano models unload ID
jafari-nano models remove ID
jafari-nano models accept-license ID
jafari-nano runtimes list
jafari-nano runtimes status`;

export function Models() {
  return (
    <Section
      id="models"
      tone="subtle"
      eyebrow="Models"
      title="Any GGUF file, registered locally"
      description="Nano has no model download command. You register GGUF files you already have; the registry hashes them and checks the sha256 when you give one."
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col gap-8 lg:col-span-5">
          <dl className="flex flex-col divide-y divide-border border-y border-border">
            <div className="flex flex-col gap-1 py-4">
              <dt className="text-small font-medium text-fg">Format</dt>
              <dd className="text-small text-fg-secondary">
                Any GGUF, read by Nano’s own GGUF reader. Default quantisation{' '}
                <InlineCode>Q4_K_M</InlineCode>.
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-4">
              <dt className="text-small font-medium text-fg">Tiers</dt>
              <dd className="text-small text-fg-secondary">
                <InlineCode>small</InlineCode>, <InlineCode>standard</InlineCode> and{' '}
                <InlineCode>deep</InlineCode>, set with <InlineCode>--tier</InlineCode>. The device
                class caps the largest tier the router may use.
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-4">
              <dt className="text-small font-medium text-fg">Licences</dt>
              <dd className="text-small text-fg-secondary">
                Default models are Apache-2.0 or MIT only. Gemma, LFM, Llama or an unknown licence
                must be accepted first with <InlineCode>models accept-license</InlineCode>.
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-4">
              <dt className="text-small font-medium text-fg">Embedder</dt>
              <dd className="text-small text-fg-secondary">
                <InlineCode>blink-multilingual-64M-int8</InlineCode>, a static model2vec embedder in
                pure Rust, for knowledge search and <InlineCode>/v1/embeddings</InlineCode>.
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
          <div className="flex flex-col gap-3">
            <h3 className="text-h3 text-fg">Tested models</h3>
            <div className="hidden md:block">
              <Table label="Tested models" className="min-w-[520px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Model</TableHead>
                    <TableHead>Draft shortlist</TableHead>
                    <TableHead className="text-right">Decode</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {TESTED.map((m) => (
                    <TableRow key={m.model}>
                      <TableCell>
                        <span className="font-medium">{m.model}</span>
                        {m.quant ? (
                          <Badge size="sm" variant="outline" mono className="ml-2">
                            {m.quant}
                          </Badge>
                        ) : null}
                      </TableCell>
                      <TableCell className={m.decode ? undefined : 'text-fg-tertiary'}>
                        {m.shortlist}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tnum">
                        {m.decode || <span className="text-fg-tertiary">—</span>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <ul
              aria-label="Tested models"
              className="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface md:hidden"
            >
              {TESTED.map((m) => (
                <li key={m.model} className="flex flex-col gap-1 px-4 py-3">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-small font-medium text-fg">{m.model}</span>
                    {m.quant ? (
                      <Badge size="sm" variant="outline" mono>
                        {m.quant}
                      </Badge>
                    ) : null}
                    {m.decode ? (
                      <span className="ml-auto font-mono text-xs text-fg-secondary tnum">
                        <span className="sr-only">Decode: </span>
                        {m.decode}
                      </span>
                    ) : null}
                  </div>
                  <p
                    className={
                      m.decode ? 'text-small text-fg-secondary' : 'text-small text-fg-tertiary'
                    }
                  >
                    {m.shortlist}
                  </p>
                </li>
              ))}
            </ul>
            <p className="text-caption text-fg-tertiary">
              The shortlist per device class is a draft. Qwen3.5-2B is the practical interactive
              ceiling on 2 cores. Decode speed was measured on the test machine, CPU only (AVX2).
            </p>
          </div>
          <CodeBlock code={MODEL_COMMANDS} language="bash" filename="models and runtimes" />
        </div>
      </div>
    </Section>
  );
}
