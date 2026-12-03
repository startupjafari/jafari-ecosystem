import { Button, CodeBlock, Container, InlineCode } from '@jafari/design-system';
import { ArrowUpRight, Github } from '@jafari/icons';
import { LightTabs } from '../components/tabs';
import { INSTALL, LINKS } from '../data/facts';

const MANAGERS = [
  { id: 'pnpm', label: 'pnpm', command: INSTALL.pnpm },
  { id: 'npm', label: 'npm', command: INSTALL.npm },
  { id: 'yarn', label: 'yarn', command: INSTALL.yarn },
] as const;

const FIRST_CHART = `
import { BarChart } from '@startupjafari/charts';

const registrations = [
  { month: 'Jan', students: 120 },
  { month: 'Feb', students: 164 },
  { month: 'Mar', students: 142 },
];

export function Registrations() {
  return (
    <BarChart
      data={registrations}
      xKey="month"
      yKey="students"
      label="Registrations"
      title="Student registrations"
    />
  );
}
`;

export function GetStarted() {
  return (
    <section
      id="get-started"
      aria-labelledby="get-started-title"
      className="relative border-t border-border section-y-md"
    >
      <Container>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <div className="flex flex-col gap-4">
            <p className="eyebrow text-accent-text">Get started</p>
            <h2 id="get-started-title" className="text-h2 text-fg">
              Add a chart in two steps
            </h2>
            <p className="text-lead text-fg-secondary">
              Install the package, import a chart and pass it your rows. No stylesheet import, no
              provider required.
            </p>
            <ul className="mt-2 flex flex-col gap-2 text-small text-fg-secondary">
              <li>
                Peer dependencies: <InlineCode>react</InlineCode> and{' '}
                <InlineCode>react-dom</InlineCode> 18.2 or newer.
              </li>
              <li>ESM only, with TypeScript types included.</li>
              <li>
                Version 0.1.0 under the MIT licence. Until 1.0 a minor version may change the API.
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href={LINKS.repository} target="_blank" rel="noopener noreferrer">
                  <Github aria-hidden="true" />
                  View on GitHub
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <a href={LINKS.npm} target="_blank" rel="noopener noreferrer">
                  npm package
                  <ArrowUpRight aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Button>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-fg">1. Install</h3>
              <LightTabs
                label="Package manager"
                variant="segmented"
                className="gap-3"
                triggerClassName="font-mono"
                items={MANAGERS.map((manager) => ({
                  id: manager.id,
                  label: manager.label,
                  content: <CodeBlock code={manager.command} language="bash" />,
                }))}
              />
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-fg">2. Render a chart</h3>
              <CodeBlock code={FIRST_CHART} language="tsx" filename="registrations.tsx" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
