import { Button, Container } from '@jafari/design-system';
import { ArrowLeft } from '@jafari/icons';
import { LineChart } from '@startupjafari/charts';

/** A series with a gap: missing values are drawn as a break, not as zero. */
const trail = [
  { step: 1, value: 12 },
  { step: 2, value: 18 },
  { step: 3, value: 15 },
  { step: 4, value: 24 },
  { step: 5, value: null },
  { step: 6, value: null },
  { step: 7, value: 21 },
  { step: 8, value: 29 },
];

export function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-title" className="section-y-lg">
      <Container className="grid items-center gap-12 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <p className="eyebrow text-accent-text">Error 404</p>
          <h1 id="not-found-title" className="text-h1 text-fg">
            Page not found
          </h1>
          <p className="max-w-prose text-lead text-fg-secondary">
            There is no page at this address. The chart has a gap here too: missing values are drawn
            as a break, never as zero.
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Button asChild size="lg" data-cta="primary">
              <a href="/">
                <ArrowLeft aria-hidden="true" />
                Back to JAFARI Charts
              </a>
            </Button>
          </div>
        </div>
        <div className="chart-surface chart-slot rounded-lg border border-border bg-surface p-4 shadow-edge light:shadow-sm">
          <LineChart
            data={trail}
            xKey="step"
            yKey="value"
            label="Value"
            dots
            height={240}
            initialWidth={520}
            xAxis={{ tickCount: 8 }}
            title="A series with two missing values, sample data"
          />
        </div>
      </Container>
    </section>
  );
}
