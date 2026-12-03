import { Section } from '@jafari/design-system';
import { ArchitectureDiagram } from '../components/ArchitectureDiagram';

export function Architecture() {
  return (
    <Section
      id="architecture"
      tone="subtle"
      eyebrow="Architecture"
      title="Independent products on one foundation."
      description="JAFARI is the brand and the shared foundation. Every product is its own repository with its own release cycle. Shared infrastructure is reserved for later and drawn as planned."
    >
      <ArchitectureDiagram />
      <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 text-small text-fg-secondary lg:mt-12 lg:flex-row lg:items-center lg:justify-between">
        <p className="max-w-2xl">
          No integration between products ships today. Nano’s repository includes examples of using
          it with Storage, Terminal and Charts over HTTP: examples, not shipped features.
        </p>
        <dl className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 text-caption text-fg-tertiary">
          <div className="flex items-center gap-2">
            <dt>
              <span aria-hidden="true" className="block w-6 border-t border-border-strong" />
              <span className="sr-only">Solid line</span>
            </dt>
            <dd>Exists today</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt>
              <span
                aria-hidden="true"
                className="block w-6 border-t border-dashed border-border-strong"
              />
              <span className="sr-only">Dashed line</span>
            </dt>
            <dd>Planned, not built</dd>
          </div>
        </dl>
      </div>
    </Section>
  );
}
