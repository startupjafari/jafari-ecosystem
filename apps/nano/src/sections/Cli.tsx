import {
  CodeBlock,
  Section,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TextLink,
  WindowFrame,
} from '@jafari/design-system';
import { Transcript } from '../components/Transcript';
import { RECORDING, repoFile } from '../content/facts';
import { DOCTOR_OUTPUT, EXPLAIN_OUTPUT } from '../content/recorded';

const COMMANDS = `# Register a GGUF file you already have
jafari-nano models add ~/Downloads/Qwen3.5-0.8B-Q4_K_M.gguf --tier small

# Ask once; --explain shows the route, the executor and the timings
jafari-nano run "What is 17% of 2450?"
jafari-nano run --explain "What is 17 * 23?"

# Streaming chat (Ctrl-C cancels the answer); the HTTP API on 127.0.0.1:8690
jafari-nano chat
jafari-nano serve

# Local knowledge, API keys, tuning advice
jafari-nano knowledge add ./docs --collection docs
jafari-nano knowledge search "graceful shutdown" -k 3
jafari-nano api-keys create ci --admin
jafari-nano optimize recommend`;
/** The 20 top-level commands (brief §5). */
const TOP_LEVEL = [
  'info',
  'version',
  'config',
  'doctor',
  'hardware',
  'serve',
  'stop',
  'status',
  'models',
  'runtimes',
  'chat',
  'run',
  'benchmark',
  'knowledge',
  'cache',
  'memory',
  'logs',
  'diagnose',
  'optimize',
  'api-keys',
] as const;

const EXIT_CODES = [
  ['0', 'ok'],
  ['2', 'invalid input'],
  ['4', 'not found'],
  ['5', 'resource limit'],
  ['6', 'unsupported'],
  ['7', 'not ready'],
  ['8', 'timeout'],
  ['9', 'permission'],
  ['130', 'cancelled'],
] as const;

export function Cli() {
  return (
    <Section
      id="cli"
      eyebrow="CLI"
      title="One binary that shows its work"
      description="jafari-nano is the engine, the daemon and its client. Every command takes --json, and every answer can explain how it was produced."
    >
      <div className="flex flex-col gap-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <Tabs defaultValue="doctor" variant="segmented" className="min-w-0 lg:col-span-8">
            <WindowFrame
              title={`jafari-nano · ${RECORDING.container}`}
              toolbar={
                <TabsList aria-label="Recorded transcript">
                  <TabsTrigger value="doctor" className="font-mono text-xs">
                    doctor
                  </TabsTrigger>
                  <TabsTrigger value="explain" className="font-mono text-xs">
                    run --explain
                  </TabsTrigger>
                </TabsList>
              }
              statusBar={
                <span className="truncate">
                  recorded {RECORDING.date} · {RECORDING.machine}
                </span>
              }
              caption={
                <>
                  Recorded as JSON during the profile A run and shown in the CLI’s own text format.
                  Sources:{' '}
                  <TextLink
                    href={repoFile(`${RECORDING.dir}/doctor.json`)}
                    external
                    variant="subtle"
                  >
                    doctor.json
                  </TextLink>
                  ,{' '}
                  <TextLink
                    href={repoFile(`${RECORDING.dir}/run-1.json`)}
                    external
                    variant="subtle"
                  >
                    run-1.json
                  </TextLink>
                  .
                </>
              }
              bodyClassName="bg-code-bg"
            >
              <TabsContent value="doctor" className="rounded-none">
                <Transcript
                  command="jafari-nano doctor"
                  output={DOCTOR_OUTPUT}
                  format="doctor"
                  label="Transcript: jafari-nano doctor"
                />
              </TabsContent>
              <TabsContent value="explain" className="rounded-none">
                <Transcript
                  comment="What is 17% of 2450?"
                  command={'jafari-nano run --explain "Сколько будет 17% от 2450?"'}
                  output={EXPLAIN_OUTPUT}
                  format="explain"
                  label="Transcript: jafari-nano run --explain"
                />
              </TabsContent>
            </WindowFrame>
          </Tabs>

          <div className="flex flex-col gap-3 lg:col-span-4">
            <h3 className="text-h3 text-fg">Stable exit codes</h3>
            <p className="text-small text-fg-secondary">
              The same failure always exits with the same code, so scripts can branch on the reason
              instead of parsing error text.
            </p>
            <Table label="Exit codes">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Code</TableHead>
                  <TableHead>Meaning</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {EXIT_CODES.map(([code, meaning]) => (
                  <TableRow key={code}>
                    <TableCell className="py-2 font-mono text-xs tnum">{code}</TableCell>
                    <TableCell className="py-2">{meaning}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex min-w-0 flex-col gap-3 lg:col-span-7">
            <h3 className="text-h3 text-fg">Everyday commands</h3>
            <CodeBlock code={COMMANDS} language="bash" filename="commands" />
          </div>
          <div className="flex flex-col gap-3 lg:col-span-5">
            <h3 className="text-h3 text-fg">20 top-level commands</h3>
            <ul className="flex flex-wrap gap-1.5" aria-label="Top-level commands">
              {TOP_LEVEL.map((name) => (
                <li key={name}>
                  <code className="inline-flex h-7 items-center rounded-sm border border-border bg-bg-subtle px-2 font-mono text-xs text-fg">
                    {name}
                  </code>
                </li>
              ))}
            </ul>
            <p className="text-small text-fg-secondary">
              Global flags: <code className="font-mono text-[0.85em] text-fg">--json</code>,{' '}
              <code className="font-mono text-[0.85em] text-fg">--config</code>,{' '}
              <code className="font-mono text-[0.85em] text-fg">-v</code>.
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
