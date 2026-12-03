import { CodeBlock, InlineCode, Section } from '@jafari/design-system';
import type { ReactNode } from 'react';
import { LightTabs } from '../components/tabs';

interface Snippet {
  code: string;
  language: string;
  filename?: string;
}

interface Example {
  id: string;
  label: string;
  intro: ReactNode;
  snippets: readonly Snippet[];
}

const QUICK_START = `
import { AreaChart, LineChart } from '@startupjafari/charts';

const daily = [
  { date: '2025-01-01', users: 1200, sessions: 2600 },
  { date: '2025-01-02', users: 1240, sessions: 2650 },
];

export function Overview() {
  return (
    <>
      <LineChart data={daily} xKey="date" yKey="users" label="Active users" title="Daily active users" />
      <LineChart
        data={daily}
        xKey="date"
        series={[
          { key: 'users', label: 'Users' },
          { key: 'sessions', label: 'Sessions' },
        ]}
      />
      <AreaChart data={daily} xKey="date" yKey="users" height={260} />
    </>
  );
}
`;

const TYPED_KEYS = `
import { LineChart } from '@startupjafari/charts';

type Visit = { date: string; visitors: number; plan: 'free' | 'pro' };
declare const visits: Visit[];

<LineChart data={visits} xKey="date" yKey="visitors" />; // ok

<LineChart data={visits} xKey="date" yKey="plan" />;
// error TS2322: Type '"plan"' is not assignable to type '"visitors"'.

<LineChart data={visits} xKey="date" series={[{ key: 'visits' }]} />;
// error TS2322: Type '"visits"' is not assignable to type '"visitors"'.
`;

const VITE_INSTALL = `
pnpm create vite my-dashboard --template react-ts
cd my-dashboard
pnpm add @startupjafari/charts
`;

const VITE_APP = `
import { BarChart, ChartProvider, StackedBarChart } from '@startupjafari/charts';

const registrations = [
  { month: 'Jan', students: 120, teachers: 30, admins: 4 },
  { month: 'Feb', students: 164, teachers: 26, admins: 6 },
];

export default function App() {
  return (
    <ChartProvider locale="en" theme="auto">
      <BarChart data={registrations} xKey="month" yKey="students" label="Registrations" />
      <StackedBarChart
        data={registrations}
        xKey="month"
        series={[{ key: 'students' }, { key: 'teachers' }, { key: 'admins' }]}
        mode="percent"
      />
    </ChartProvider>
  );
}
`;

const NEXT_CONFIG = `
export default {
  experimental: { optimizePackageImports: ['@startupjafari/charts'] },
};
`;

const NEXT_PAGE = `
import { DonutChart } from '@startupjafari/charts';

const people = [
  { role: 'Students', count: 18420 },
  { role: 'Teachers', count: 1240 },
];

export default function Page() {
  return <DonutChart data={people} labelKey="role" valueKey="count" centerLabel="People" />;
}
`;

const THEME_JS = `
import { ChartProvider, createTheme } from '@startupjafari/charts';

const brand = createTheme({
  series: ['#438FFF', '#20A37C', '#9B6BFF', '#D9782E'],
  fontFamily: 'inherit',
  light: { grid: '#EDF1F6' },
  dark: { grid: '#1C2636' },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return <ChartProvider theme={brand}>{children}</ChartProvider>;
}
`;

const THEME_CSS = `
.jc-root {
  --jc-series-1: #438fff;
  --jc-radius: 6px;
}
`;

const SSR = `
// Rendered on the server at initialWidth (default 640 px),
// then measured and redrawn at the container's width after hydration.
<LineChart data={daily} xKey="date" yKey="users" initialWidth={960} />
`;

const EXPORT = `
async function download(element: HTMLElement) {
  // A separate entry: it is not in your main bundle until this line runs.
  const { exportChart } = await import('@startupjafari/charts/export');
  await exportChart(element, { format: 'png', scale: 2, background: 'light', filename: 'growth' });
}

// CSV needs the source rows: await exportChart(element, { format: 'csv', data: rows });
`;

const CSP = `
import '@startupjafari/charts/styles.css';
import { ChartProvider } from '@startupjafari/charts';

export function Providers({ children }: { children: React.ReactNode }) {
  return <ChartProvider injectStyles={false}>{children}</ChartProvider>;
}
`;

const EXAMPLES: readonly Example[] = [
  {
    id: 'quick-start',
    label: 'Quick start',
    intro: (
      <>
        Pass rows and name the fields. A single series takes <InlineCode>yKey</InlineCode>, several
        take <InlineCode>series</InlineCode>. Height defaults to 280 px; the width follows the
        container.
      </>
    ),
    snippets: [{ code: QUICK_START, language: 'tsx', filename: 'overview.tsx' }],
  },
  {
    id: 'typed-keys',
    label: 'Typed keys',
    intro: (
      <>
        Keys are checked against your row type: <InlineCode>xKey</InlineCode> must be a date, number
        or string field and series keys must be numeric fields. The errors below are the compiler’s
        own output.
      </>
    ),
    snippets: [{ code: TYPED_KEYS, language: 'tsx', filename: 'visits.tsx' }],
  },
  {
    id: 'vite',
    label: 'React + Vite',
    intro: (
      <>
        No stylesheet import and no configuration: with React 19 the chart styles are emitted as one
        hoisted <InlineCode>&lt;style&gt;</InlineCode>. <InlineCode>react</InlineCode> and{' '}
        <InlineCode>react-dom</InlineCode> 18.2 or newer are peer dependencies.
      </>
    ),
    snippets: [
      { code: VITE_INSTALL, language: 'bash', filename: 'terminal' },
      { code: VITE_APP, language: 'tsx', filename: 'src/App.tsx' },
    ],
  },
  {
    id: 'nextjs',
    label: 'Next.js',
    intro: (
      <>
        Component modules carry the <InlineCode>&quot;use client&quot;</InlineCode> directive. Add
        the package to <InlineCode>optimizePackageImports</InlineCode> so only the chart families
        you import are shipped.
      </>
    ),
    snippets: [
      { code: NEXT_CONFIG, language: 'js', filename: 'next.config.mjs' },
      { code: NEXT_PAGE, language: 'tsx', filename: 'app/page.tsx' },
    ],
  },
  {
    id: 'theming',
    label: 'Theming',
    intro: (
      <>
        <InlineCode>theme=&quot;auto&quot;</InlineCode> (the default) follows the host app: an
        ancestor with <InlineCode>data-theme=&quot;dark&quot;</InlineCode> or{' '}
        <InlineCode>.dark</InlineCode> makes charts dark. <InlineCode>createTheme</InlineCode>{' '}
        overrides tokens for both modes or per mode; every token is also a{' '}
        <InlineCode>--jc-*</InlineCode> CSS variable.
      </>
    ),
    snippets: [
      { code: THEME_JS, language: 'tsx', filename: 'providers.tsx' },
      { code: THEME_CSS, language: 'css', filename: 'charts.css' },
    ],
  },
  {
    id: 'ssr',
    label: 'Server rendering',
    intro: (
      <>
        SSR is tested with <InlineCode>renderToString</InlineCode> and no{' '}
        <InlineCode>window</InlineCode>, and hydration is tested. Set{' '}
        <InlineCode>initialWidth</InlineCode> close to the real width to avoid a redraw after
        hydration. Every chart on this page is prerendered.
      </>
    ),
    snippets: [{ code: SSR, language: 'tsx', filename: 'report.tsx' }],
  },
  {
    id: 'export',
    label: 'Export',
    intro: (
      <>
        <InlineCode>exportChart</InlineCode> writes SVG, PNG, WebP or CSV. It lives only in{' '}
        <InlineCode>@startupjafari/charts/export</InlineCode>; import it when the user asks for a
        file. CSV output neutralises spreadsheet formulas.
      </>
    ),
    snippets: [{ code: EXPORT, language: 'ts', filename: 'export.ts' }],
  },
  {
    id: 'csp',
    label: 'Strict CSP',
    intro: (
      <>
        Without inline styles: import the stylesheet once and turn off injection. This site is built
        exactly this way.
      </>
    ),
    snippets: [{ code: CSP, language: 'tsx', filename: 'providers.tsx' }],
  },
];

export function Examples() {
  return (
    <Section
      id="examples"
      eyebrow="Examples"
      title="From install to production"
      description="Snippets from the documentation: the quick start, type-checked keys, React with Vite, Next.js, theming, server rendering, export and a strict Content Security Policy."
    >
      <LightTabs
        label="Integration examples"
        panelClassName="pt-2"
        items={EXAMPLES.map((example) => ({
          id: example.id,
          label: example.label,
          content: (
            <>
              <p className="max-w-prose text-body text-fg-secondary">{example.intro}</p>
              <div className="mt-5 flex flex-col gap-4">
                {example.snippets.map((snippet) => (
                  <CodeBlock
                    key={snippet.filename ?? snippet.code}
                    code={snippet.code}
                    language={snippet.language}
                    filename={snippet.filename}
                  />
                ))}
              </div>
            </>
          ),
        }))}
      />
    </Section>
  );
}
