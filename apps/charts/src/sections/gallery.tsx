import { Section, cn } from '@jafari/design-system';
import {
  AreaChart,
  BarChart,
  CalendarHeatmap,
  ComboChart,
  DonutChart,
  FunnelChart,
  GaugeChart,
  GroupedBarChart,
  HeatmapChart,
  HorizontalBarChart,
  LineChart,
  PieChart,
  RadarChart,
  RadialProgressChart,
  ScatterChart,
  Sparkline,
  StackedAreaChart,
  StackedBarChart,
  TreemapChart,
  WaterfallChart,
} from '@startupjafari/charts';
import type { ReactNode } from 'react';
import { ChartCard } from '../components/chart-card';
import { formatInt } from '../data/format';
import {
  budget,
  cashflow,
  channels,
  cohort,
  daily,
  devices,
  funnel,
  june,
  logins,
  monthly,
  quarters,
  regions,
  registrations,
  roles,
  skills,
  weekHeat,
} from '../data/sample';

const H = 200;
const W1 = 334;
const W2 = 718;
const W3 = 1100;

type Span = 1 | 2 | 3;

const spanClass: Record<Span, string> = {
  1: '',
  2: 'lg:col-span-2',
  3: 'md:col-span-2 lg:col-span-3',
};

interface CardProps {
  name: string;
  description: string;
  span?: Span;
  bodyClassName?: string;
  children: ReactNode;
}

function GalleryCard({ name, description, span = 1, bodyClassName, children }: CardProps) {
  return (
    <ChartCard
      headingLevel="h4"
      title={<span className="font-mono text-[13px] font-medium tracking-normal">{name}</span>}
      description={description}
      className={spanClass[span]}
      bodyClassName={bodyClassName}
    >
      {children}
    </ChartCard>
  );
}

const ms = (value: number) => `${formatInt(value)} ms`;
const k = (value: number) => `${formatInt(value)} k`;

const recent = daily.slice(-30);

const SPARKS = [
  { key: 'rpm', label: 'Requests / min', period: '90 days', variant: 'line', rows: daily },
  { key: 'active', label: 'Active users', period: '90 days', variant: 'area', rows: daily },
  { key: 'free', label: 'Sign-ups', period: '30 days', variant: 'bar', rows: recent },
] as const;

function SparklineDemo() {
  // A container query, not a viewport one: the card is narrow on tablets (two
  // columns) and on phones, wide on desktop (it spans two of three columns).
  return (
    <ul className="grid h-full gap-3 @lg:grid-cols-3">
      {SPARKS.map((item) => {
        const last = item.rows[item.rows.length - 1]!;
        return (
          <li
            key={item.key}
            className="flex min-w-0 items-center gap-4 rounded-lg border border-border bg-bg-subtle/40 p-3 @lg:flex-col @lg:items-stretch @lg:gap-0"
          >
            <div className="flex w-[44%] shrink-0 flex-col gap-1 @lg:w-auto">
              <span className="flex flex-col @lg:flex-row @lg:items-baseline @lg:justify-between @lg:gap-x-2">
                <span className="text-caption text-fg-secondary">{item.label}</span>
                <span className="text-caption text-fg-tertiary">{item.period}</span>
              </span>
              <span className="text-lg font-semibold tracking-[-0.02em] text-fg tnum">
                {formatInt(last[item.key])}
              </span>
              <span className="font-mono text-[11px] text-fg-tertiary">
                variant=&quot;{item.variant}&quot;
              </span>
            </div>
            <div className="min-w-0 flex-1 @lg:mt-auto @lg:flex-none @lg:pt-4">
              <Sparkline
                data={item.rows}
                xKey="date"
                yKey={item.key}
                variant={item.variant}
                height={64}
                initialWidth={200}
                title={`${item.label}, last ${item.period}, sample data`}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Group({
  id,
  title,
  description,
  count,
  children,
}: {
  id: string;
  title: string;
  description: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <div className="mt-14 first:mt-0" aria-labelledby={`${id}-title`} role="group">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-border pb-3">
        <h3 id={`${id}-title`} className="text-h3 text-fg">
          {title}
        </h3>
        <p className="text-small text-fg-secondary">
          <span className="font-mono text-fg-tertiary">{count} charts</span> · {description}
        </p>
      </div>
      <div className={cn('grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3')}>{children}</div>
    </div>
  );
}

export function Gallery() {
  return (
    <Section
      id="gallery"
      eyebrow="Chart gallery"
      title="Twenty chart types, one visual language"
      description="Every chart below is a live component from @startupjafari/charts 0.1.0, rendered with generated sample data. Hover, focus or tap any of them."
      tone="subtle"
    >
      <Group
        id="gallery-core"
        title="Core"
        count={10}
        description="Everyday charts for dashboards and reports"
      >
        <GalleryCard
          name="LineChart"
          description="Series over time, numbers or categories. Monotone curves; gaps for missing values."
          span={2}
        >
          <LineChart
            data={june}
            xKey="date"
            series={[
              { key: 'web', label: 'Web' },
              { key: 'ios', label: 'iOS' },
            ]}
            height={H}
            initialWidth={W2}
            title="Sessions in June by platform, sample data"
          />
        </GalleryCard>
        <GalleryCard
          name="AreaChart"
          description="A gradient fill that fades towards the baseline."
        >
          <AreaChart
            data={june}
            xKey="date"
            yKey="active"
            label="Active users"
            height={H}
            initialWidth={W1}
            xAxis={{ tickCount: 3 }}
            title="Active users in June, sample data"
          />
        </GalleryCard>
        <GalleryCard name="BarChart" description="Vertical bars with rounded data ends.">
          <BarChart
            data={registrations}
            xKey="month"
            yKey="students"
            label="Registrations"
            height={H}
            initialWidth={W1}
            title="Student registrations per month, sample data"
          />
        </GalleryCard>
        <GalleryCard
          name="HorizontalBarChart"
          description="Rankings and comparisons, with value labels."
        >
          <HorizontalBarChart
            data={regions}
            xKey="region"
            yKey="ms"
            label="Median response"
            valueFormatter={(v) => ms(v)}
            height={H}
            initialWidth={W1}
            title="Median response time by region, sample data"
          />
        </GalleryCard>
        <GalleryCard
          name="GroupedBarChart"
          description="Several series side by side in each category."
        >
          <GroupedBarChart
            data={quarters}
            xKey="quarter"
            series={[
              { key: 'y2024', label: '2024' },
              { key: 'y2025', label: '2025' },
            ]}
            valueFormatter={(v) => k(v)}
            height={H}
            initialWidth={W1}
            title="Revenue by quarter, 2024 and 2025, sample data"
          />
        </GalleryCard>
        <GalleryCard name="StackedBarChart" description="Cumulative bars, absolute or percent.">
          <StackedBarChart
            data={registrations}
            xKey="month"
            series={[
              { key: 'students', label: 'Students' },
              { key: 'teachers', label: 'Teachers' },
              { key: 'admins', label: 'Admins' },
            ]}
            height={H}
            initialWidth={W1}
            title="Registrations by role, sample data"
          />
        </GalleryCard>
        <GalleryCard name="PieChart" description="Part-to-whole for a handful of categories.">
          <PieChart
            data={devices}
            labelKey="device"
            valueKey="share"
            valueFormatter={(v) => `${v} %`}
            height={H}
            initialWidth={W1}
            title="Sessions by device, sample data"
          />
        </GalleryCard>
        <GalleryCard
          name="DonutChart"
          description="A ring with a centre readout of the total or the hovered slice."
        >
          <DonutChart
            data={roles}
            labelKey="role"
            valueKey="count"
            centerLabel="People"
            height={H}
            initialWidth={W1}
            title="People by role, sample data"
          />
        </GalleryCard>
        <GalleryCard
          name="Sparkline"
          description="A minimal trend for KPI cards: line, area or bar. No axes."
          span={2}
          bodyClassName="flex-1 @container"
        >
          <SparklineDemo />
        </GalleryCard>
        <GalleryCard
          name="RadialProgressChart"
          description="Progress towards targets as concentric rings."
        >
          <RadialProgressChart
            data={[
              { label: 'Plan', value: 72 },
              { label: 'Budget', value: 58 },
              { label: 'Hiring', value: 41 },
            ]}
            height={H}
            initialWidth={W1}
            title="Progress towards three targets, sample data"
          />
        </GalleryCard>
      </Group>

      <Group
        id="gallery-advanced"
        title="Advanced"
        count={6}
        description="Distributions, hierarchies and multivariate data"
      >
        <GalleryCard
          name="HeatmapChart"
          description="Two categorical dimensions as quantized colour steps."
          span={2}
        >
          <HeatmapChart
            data={weekHeat}
            xKey="hour"
            yKey="day"
            valueKey="sessions"
            valueLabel="Sessions"
            height={H + 20}
            initialWidth={W2}
            title="Sessions by weekday and hour, sample data"
          />
        </GalleryCard>
        <GalleryCard name="RadarChart" description="Metrics on spokes, datasets as polygons.">
          <RadarChart
            data={skills}
            labelKey="metric"
            series={[
              { key: 'north', label: 'North' },
              { key: 'south', label: 'South' },
            ]}
            max={100}
            levels={4}
            ticks={false}
            height={H + 20}
            initialWidth={W1}
            title="Survey scores of two campuses, sample data"
          />
        </GalleryCard>
        <GalleryCard
          name="ScatterChart"
          description="Groups, bubble size and nearest-point hover through a k-d tree."
          span={2}
        >
          <ScatterChart
            data={cohort}
            xKey="hours"
            yKey="grade"
            groupKey="faculty"
            sizeKey="credits"
            xLabel="Study hours / week"
            yLabel="Average grade"
            sizeLabel="Credits"
            colors={['var(--jc-series-1)', 'var(--jc-series-2)', 'var(--jc-series-4)']}
            differentiate
            maxRadius={9}
            height={H + 20}
            initialWidth={W2}
            title="Study hours and average grade by faculty, sample data"
          />
        </GalleryCard>
        <GalleryCard name="GaugeChart" description="A value against threshold bands.">
          <GaugeChart
            value={68}
            label="Satisfaction"
            bands={[
              { to: 40, color: 'var(--jc-negative)', label: 'Low' },
              { to: 70, color: 'var(--jc-warning)', label: 'Medium' },
              { to: 100, color: 'var(--jc-positive)', label: 'High' },
            ]}
            height={H + 20}
            initialWidth={W1}
            title="Satisfaction score, sample data"
          />
        </GalleryCard>
        <GalleryCard name="FunnelChart" description="Stages, conversion and the loss between them.">
          <FunnelChart
            data={funnel}
            labelKey="stage"
            valueKey="count"
            height={H + 40}
            initialWidth={W1}
            title="Enrolment funnel, sample data"
          />
        </GalleryCard>
        <GalleryCard
          name="TreemapChart"
          description="Hierarchical part-to-whole. Click a category to drill down."
          span={2}
        >
          <TreemapChart
            data={budget}
            valueFormatter={(v) => `${v} M`}
            drilldown
            height={H + 40}
            initialWidth={W2}
            title="Budget by category, sample data"
          />
        </GalleryCard>
      </Group>

      <Group
        id="gallery-professional"
        title="Professional"
        count={4}
        description="Financial, calendar and composite views"
      >
        <GalleryCard
          name="CalendarHeatmap"
          description="One cell per day, weeks as columns. Drag across days to select a range."
          span={3}
        >
          {/*
           * A full year needs about 960 px to stay readable. On narrower screens the
           * calendar scrolls sideways inside the card, like a code block, instead of
           * shrinking its cells to a few pixels.
           */}
          <div className="-mx-1 overflow-x-auto px-1 pb-1">
            <div className="min-w-[960px]">
              <CalendarHeatmap
                data={logins}
                dateKey="date"
                valueKey="logins"
                valueLabel="Logins"
                brush
                cellSize={18}
                height={178}
                initialWidth={W3}
                title="Daily logins in 2025, sample data"
              />
            </div>
          </div>
        </GalleryCard>
        <GalleryCard
          name="WaterfallChart"
          description="A start value, changes and totals as floating bars."
        >
          <WaterfallChart
            data={cashflow}
            xKey="step"
            yKey="value"
            isTotal={(d) => Boolean(d.total)}
            valueFormatter={(v) => k(v)}
            height={H}
            initialWidth={W1}
            title="Cash flow for one quarter, sample data"
          />
        </GalleryCard>
        <GalleryCard name="ComboChart" description="Bars, lines and areas on one plot.">
          <ComboChart
            data={monthly}
            xKey="month"
            series={[
              { key: 'revenue', label: 'Revenue', type: 'bar' },
              { key: 'average', label: '3-month average', type: 'line' },
            ]}
            valueFormatter={(v) => k(v)}
            height={H}
            initialWidth={W1}
            title="Monthly revenue and its 3-month average, sample data"
          />
        </GalleryCard>
        <GalleryCard name="StackedAreaChart" description="Stacked areas, absolute or percent.">
          <StackedAreaChart
            data={channels}
            xKey="date"
            series={[
              { key: 'organic', label: 'Organic' },
              { key: 'direct', label: 'Direct' },
              { key: 'referral', label: 'Referral' },
            ]}
            mode="percent"
            height={H}
            initialWidth={W1}
            xAxis={{ tickCount: 3 }}
            title="Share of traffic by channel in July, sample data"
          />
        </GalleryCard>
      </Group>
    </Section>
  );
}
