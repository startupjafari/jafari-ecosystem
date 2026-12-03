import {
  Callout,
  CodeBlock,
  FeatureCard,
  Grid,
  InlineCode,
  StatusBadge,
  TextLink,
  WindowFrame,
} from '@jafari/design-system';
import { Accessibility, Contrast, Layers, Ruler, Type, Zap } from '@jafari/icons';
import { DocSection, PageHeader } from '../docs/doc';
import { href } from '../docs/route';

export function OverviewPage() {
  return (
    <>
      <PageHeader
        page="overview"
        eyebrow="JAFARI · Design System"
        title="Modern engineering minimalism"
      >
        One token set, one component library and one set of rules for the five jafari.tech websites.
        Dark first with a fully designed light theme; each product brings only its accent colour.
      </PageHeader>

      <DocSection
        id="principles"
        title="Principles"
        description="What every page built with the system should feel like."
      >
        <Grid cols={3}>
          <FeatureCard icon={<Ruler />} title="Crisp, not bubbly">
            4px grid, small radii (4–12px), hairline borders. Depth comes from surfaces and borders,
            not blur.
          </FeatureCard>
          <FeatureCard icon={<Contrast />} title="Dark first, light complete">
            Both themes are designed and contrast-tested. Every text token meets WCAG AA on every
            surface.
          </FeatureCard>
          <FeatureCard icon={<Layers />} title="Tokens are the only colours">
            Tailwind&apos;s palette is removed. Components use semantic names and the current accent
            only.
          </FeatureCard>
          <FeatureCard icon={<Type />} title="Geist, set carefully">
            Geist Sans for UI and text, Geist Mono for code, data and labels. Fluid display sizes,
            tabular figures.
          </FeatureCard>
          <FeatureCard icon={<Accessibility />} title="Accessible by default">
            Radix primitives for overlays, visible focus everywhere, labelled controls,
            reduced-motion support.
          </FeatureCard>
          <FeatureCard icon={<Zap />} title="Light on the wire">
            No animation library, no CSS-in-JS runtime, a 350-line highlighter instead of a grammar
            engine.
          </FeatureCard>
        </Grid>
      </DocSection>

      <DocSection
        id="usage"
        title="Using the system"
        description="Packages are source-only workspace packages: apps compile them directly."
      >
        <CodeBlock
          filename="apps/<site>/src/styles.css"
          language="css"
          code={`@import '@jafari/design-system/styles.css';
@source './';`}
        />
        <CodeBlock
          filename="apps/<site>/src/sections/Hero.tsx"
          language="tsx"
          code={`import { Button, Section, StatusBadge } from '@jafari/design-system';
import { PRODUCTS } from '@jafari/shared-utils';

export function Hero() {
  const { status } = PRODUCTS.storage;
  return (
    <Section as="h1" titleSize="display" eyebrow="Object storage" title="Your data. Your space.">
      <StatusBadge stage={status.stage} label={status.label} />
      <Button size="lg">Get started</Button>
    </Section>
  );
}`}
        />
        <p className="text-small text-fg-secondary">
          Full reference: <InlineCode>DESIGN_SYSTEM.md</InlineCode> at the repository root and{' '}
          <InlineCode>documentation/design-system/</InlineCode>. Tokens:{' '}
          <TextLink href={href('foundations')} arrow>
            Foundations
          </TextLink>
          {' · '}
          Components:{' '}
          <TextLink href={href('components')} arrow>
            Components
          </TextLink>
        </p>
      </DocSection>

      <DocSection
        id="theming"
        title="Theming & accents"
        description="Two attributes drive every colour. Both can be set on <html> or on any element for its subtree."
      >
        <CodeBlock
          language="html"
          languageLabel="html"
          code={`<html data-theme="dark" data-accent="storage">
  …
  <!-- A light window preview inside a dark page -->
  <figure data-theme="light">…</figure>
</html>`}
        />
        <Callout variant="info" title="Theme preference is shared across subdomains">
          Use <InlineCode>setThemePreference()</InlineCode> from{' '}
          <InlineCode>@jafari/shared-utils</InlineCode>; it stores the choice in localStorage and a{' '}
          <InlineCode>.jafari.tech</InlineCode> cookie. The switcher in the header of this page uses
          it.
        </Callout>
      </DocSection>

      <DocSection
        id="honesty"
        title="Honest previews"
        description="Storage, Nano and Terminal are native/server software. Their sites show faithful, labelled interface previews that never pretend to work."
      >
        <WindowFrame title="storage console — buckets" label>
          <div className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 p-5 font-mono text-xs text-fg-secondary">
            <span className="text-fg">photos</span>
            <span className="tnum">1,204 objects</span>
            <span className="text-fg">backups</span>
            <span className="tnum">38 objects</span>
          </div>
        </WindowFrame>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge stage="released" version="0.2.0" />
          <StatusBadge stage="pre-release" version="0.1.0" />
          <StatusBadge stage="in-development" version="0.1.0-dev" />
        </div>
      </DocSection>
    </>
  );
}
