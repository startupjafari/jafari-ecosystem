import { FeatureCard, Field, InlineCode, Section, SegmentedControl } from '@jafari/design-system';
import {
  Accessibility,
  Braces,
  Download,
  Languages,
  Layers,
  Palette,
  ScanSearch,
  Server,
  Sigma,
} from '@jafari/icons';
import { formatCompact, formatNumber, LineChart } from '@startupjafari/charts';
import { useId, useState, type ReactNode } from 'react';
import { ToggleSwitch } from '../components/toggle-switch';
import { daily } from '../data/sample';

interface Feature {
  icon: ReactNode;
  title: string;
  body: ReactNode;
}

const FEATURES: readonly Feature[] = [
  {
    icon: <Sigma />,
    title: 'Its own math core',
    body: (
      <>
        Scales, curves, LTTB downsampling, k-d tree hit testing and formatting live in{' '}
        <InlineCode>charts-core</InlineCode>: no React, no DOM, no dependencies. No third-party
        chart library anywhere.
      </>
    ),
  },
  {
    icon: <Layers />,
    title: 'SVG and Canvas renderers',
    body: (
      <>
        SVG by default. The Canvas 2D renderer is a lazy 1.7 KB chunk. With{' '}
        <InlineCode>renderer=&quot;auto&quot;</InlineCode>, Scatter switches to canvas above 75,000
        points.
      </>
    ),
  },
  {
    icon: <Accessibility />,
    title: 'Accessible by design',
    body: (
      <>
        A named image with a generated description, arrow-key navigation, a polite live region, a
        hidden data table (automatic up to 60 rows), legend buttons with{' '}
        <InlineCode>aria-pressed</InlineCode>, <InlineCode>differentiate</InlineCode> and
        forced-colours support.
      </>
    ),
  },
  {
    icon: <Languages />,
    title: 'Locales and Intl',
    body: (
      <>
        Built-in texts in English, Russian and Kazakh. Numbers and dates format through{' '}
        <InlineCode>Intl</InlineCode> for any BCP 47 tag.
      </>
    ),
  },
  {
    icon: <Server />,
    title: 'Server rendering',
    body: (
      <>
        SSR is tested with <InlineCode>renderToString</InlineCode> and no window; hydration is
        tested. Charts render at <InlineCode>initialWidth</InlineCode> on the server, then measure
        their container. This page is prerendered that way.
      </>
    ),
  },
  {
    icon: <Download />,
    title: 'Export on demand',
    body: (
      <>
        SVG, PNG, WebP and CSV from a separate 2.5 KB entry that you import only when someone clicks
        export. CSV output neutralises spreadsheet formulas.
      </>
    ),
  },
  {
    icon: <ScanSearch />,
    title: 'Zoom, pan and brush',
    body: (
      <>
        Ctrl/⌘ + wheel, pinch, drag and the keyboard on cartesian and scatter charts. Brush
        selection on cartesian, scatter and calendar charts, drill-down in treemaps and{' '}
        <InlineCode>syncId</InlineCode> for shared crosshairs.
      </>
    ),
  },
  {
    icon: <Palette />,
    title: 'Theming',
    body: (
      <>
        <InlineCode>theme=&quot;auto&quot;</InlineCode> follows the host app’s{' '}
        <InlineCode>data-theme</InlineCode>. <InlineCode>createTheme()</InlineCode> or plain{' '}
        <InlineCode>--jc-*</InlineCode> CSS variables change every token. This site’s palette is one{' '}
        <InlineCode>createTheme</InlineCode> call.
      </>
    ),
  },
  {
    icon: <Braces />,
    title: 'Type-checked keys',
    body: (
      <>
        <InlineCode>xKey</InlineCode> must be a date, number or string field of your data, and
        series keys must be numeric fields. A typo is a compile error, not an empty chart.
      </>
    ),
  },
];

const LOCALES = [
  { value: 'en', label: 'en' },
  { value: 'ru', label: 'ru' },
  { value: 'kk', label: 'kk' },
  { value: 'de-DE', label: 'de-DE' },
  { value: 'hi-IN', label: 'hi-IN' },
  { value: 'ja-JP', label: 'ja-JP' },
] as const;

type LocaleTag = (typeof LOCALES)[number]['value'];

const SERIES = [
  { key: 'web', label: 'Web' },
  { key: 'ios', label: 'iOS' },
  { key: 'android', label: 'Android' },
] as const;

/** Thirteen weekly points from the daily sample: Sundays, 1 June – 24 August 2025. */
const weekly = daily
  .filter((_, i) => i % 7 === 0)
  .map((row) => ({
    date: row.date,
    web: row.web * 214,
    ios: row.ios * 214,
    android: row.android * 214,
  }));

function LocaleDemo() {
  const [locale, setLocale] = useState<LocaleTag>('en');
  const [differentiate, setDifferentiate] = useState(false);
  const labelId = useId();

  return (
    <div className="chart-surface mt-6 grid min-w-0 overflow-hidden rounded-lg border border-border bg-surface shadow-edge light:shadow-sm lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div className="flex flex-col gap-6 border-b border-border p-5 sm:p-6 lg:border-r lg:border-b-0">
        <div>
          <h3 className="text-h4 text-fg">Same chart, any locale</h3>
          <p className="mt-2 text-small text-fg-secondary">
            Switch the <InlineCode>locale</InlineCode> prop: ticks, tooltips and the hidden data
            table follow it. Turn on <InlineCode>differentiate</InlineCode> and every series gets
            its own marker shape and dash pattern.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <span id={labelId} className="text-sm font-medium text-fg">
            locale
          </span>
          <SegmentedControl
            aria-labelledby={labelId}
            options={LOCALES}
            value={locale}
            onValueChange={setLocale}
            size="sm"
            className="flex-wrap"
          />
        </div>
        <Field label="differentiate" layout="inline">
          <ToggleSwitch checked={differentiate} onCheckedChange={setDifferentiate} />
        </Field>
        <dl className="mt-auto grid grid-cols-2 gap-3 border-t border-border pt-4 text-small">
          <div>
            <dt className="font-mono text-[11px] text-fg-tertiary">formatNumber</dt>
            <dd className="mt-1 text-fg tnum">
              {formatNumber(1234567.89, { locale, maximumFractionDigits: 2 })}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] text-fg-tertiary">formatCompact</dt>
            <dd className="mt-1 text-fg tnum">{formatCompact(1234567, locale)}</dd>
          </div>
        </dl>
      </div>
      <div className="chart-slot p-3 sm:p-5">
        <LineChart
          data={weekly}
          xKey="date"
          series={SERIES}
          locale={locale}
          differentiate={differentiate}
          dots
          height={300}
          initialWidth={716}
          title="Weekly sessions by platform, sample data"
        />
      </div>
    </div>
  );
}

export function Features() {
  return (
    <Section
      id="features"
      eyebrow="Features"
      title="Built in, not bolted on"
      description="One package covers rendering, interaction, accessibility, localisation, server rendering and export. Each part is implemented in the library itself."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <FeatureCard key={feature.title} icon={feature.icon} title={feature.title}>
            {feature.body}
          </FeatureCard>
        ))}
      </div>
      <LocaleDemo />
    </Section>
  );
}
