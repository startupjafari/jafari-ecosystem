import { Button, CodeBlock, Grid, Section, VisuallyHidden } from '@jafari/design-system';
import { A11y, DocSection, Example, PropsTable } from '../../docs/doc';

export function LayoutDocs() {
  return (
    <DocSection
      id="layout-primitives"
      title="Container, Section, Grid"
      description="Container centres content with the fluid gutter. Section adds vertical rhythm and an eyebrow/title/description header wired to aria-labelledby. Grid collapses 3/4 columns to 2 and 1."
    >
      <Example previewClassName="block p-0 sm:p-0">
        <Section
          id="demo-section"
          eyebrow="Object storage"
          title="Your data. Your space. Your control."
          description="Section header with eyebrow, title, description and actions. Spacing sm here; md and lg are larger."
          spacing="sm"
          tone="glow"
          align="center"
          container="full"
          actions={
            <>
              <Button>Get started</Button>
              <Button variant="secondary">View on GitHub</Button>
            </>
          }
        >
          <Grid cols={3} gap="sm">
            {['One', 'Two', 'Three'].map((n) => (
              <div
                key={n}
                className="rounded-md border border-dashed border-border-strong p-4 text-center text-small text-fg-secondary"
              >
                Grid cell {n}
              </div>
            ))}
          </Grid>
        </Section>
      </Example>
      <CodeBlock
        language="tsx"
        code={`<Section id="features" eyebrow="Features" title="Built for operators" description="…" spacing="md">
  <Grid cols={3}>…</Grid>
</Section>

<Container size="prose">…</Container>   // content | wide | prose | full`}
      />
      <PropsTable
        label="Section"
        rows={[
          {
            name: 'id',
            type: 'string',
            description: 'Anchor; the title gets `${id}-title` and labels the section.',
          },
          {
            name: 'eyebrow / title / description / actions',
            type: 'ReactNode',
            description: 'Header content.',
          },
          {
            name: 'as',
            type: "'h1' | 'h2' | 'h3'",
            default: "'h2'",
            description: 'Heading level of the title.',
          },
          {
            name: 'titleSize',
            type: "'display' | 'h1' | 'h2' | 'h3'",
            description: 'Visual size (defaults to the level).',
          },
          {
            name: 'align',
            type: "'start' | 'center'",
            default: "'start'",
            description: 'Header alignment.',
          },
          {
            name: 'spacing',
            type: "'none' | 'sm' | 'md' | 'lg'",
            default: "'md'",
            description: 'Fluid vertical padding.',
          },
          {
            name: 'tone',
            type: "'default' | 'subtle' | 'glow'",
            default: "'default'",
            description: 'Background treatment.',
          },
          {
            name: 'container',
            type: "'content' | 'wide' | 'prose' | 'full' | 'none'",
            default: "'content'",
            description: 'Inner width.',
          },
        ]}
      />
      <A11y>
        <li>
          Each Section with a title is a labelled landmark region; keep one h1 per page
          (as=&quot;h1&quot; in the hero).
        </li>
      </A11y>
    </DocSection>
  );
}

export function ProseDocs() {
  return (
    <DocSection
      id="prose"
      title="Prose"
      description="The prose-jf class styles long text (legal pages, release notes): headings, paragraphs, lists, links, code, quotes and tables, at a readable measure."
    >
      <Example previewClassName="block">
        <article className="prose-jf">
          <h2>Privacy notice</h2>
          <p>
            The sites store <strong>only your theme choice</strong> (<code>light</code> or{' '}
            <code>dark</code>) in a first-party cookie on <code>.jafari.tech</code>. No analytics
            run on these pages.
          </p>
          <h3>What we do not collect</h3>
          <ul>
            <li>No accounts, forms or newsletters exist yet.</li>
            <li>
              No third-party fonts: Geist is served from{' '}
              <a href="#/components/prose">the same origin</a>.
            </li>
          </ul>
          <blockquote>
            Planned services (Account, Docs, Status) are not live and are never linked.
          </blockquote>
        </article>
      </Example>
      <CodeBlock
        language="tsx"
        code={`<article className="prose-jf">{/* h2, h3, p, ul, ol, a, code, pre, blockquote, table */}</article>`}
      />
    </DocSection>
  );
}

export function VisuallyHiddenDocs() {
  return (
    <DocSection
      id="visually-hidden"
      title="VisuallyHidden"
      description="Text for screen readers only, e.g. context for an icon or a loading region. focusable makes skip links appear on focus."
    >
      <Example
        code={`<a href="#main"><VisuallyHidden focusable>Skip to content</VisuallyHidden></a>`}
      >
        <span className="text-small text-fg-secondary">
          There is hidden text after this sentence.
          <VisuallyHidden> Hidden text for screen readers.</VisuallyHidden>
        </span>
      </Example>
    </DocSection>
  );
}
