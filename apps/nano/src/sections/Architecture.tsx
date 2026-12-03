import { Section } from '@jafari/design-system';
import { ArrowDown, ArrowRight, ArrowUp, ChevronRight } from '@jafari/icons';
import { Fragment } from 'react';
import { PIPELINE } from '../content/pipeline';
import { RequestTrace } from './RequestTrace';

const LAYERS = [
  {
    name: 'Clients',
    items: ['jafari-nano CLI', 'Desktop (Tauri 2)', 'HTTP clients', 'OpenAI-compatible SDKs'],
  },
  {
    name: 'Nano API',
    items: [
      'axum on 127.0.0.1:8690',
      'OpenAI-compatible /v1',
      'native /api/v1',
      'SSE, jobs, /metrics',
    ],
  },
  {
    name: 'Engine',
    items: ['one daemon per data dir', 'models load once', 'the seven steps below'],
  },
] as const;

export function Architecture() {
  return (
    <Section
      id="architecture"
      eyebrow="Engine architecture"
      title="Seven steps, the same for every request"
      description="Every request runs through one pipeline, and any step can finish it. A repeated question stops at the cache. A formal one gets an exact answer before a model is ever considered."
    >
      <div className="flex flex-col gap-10 sm:gap-12">
        {/* Layers: who talks to the engine. */}
        <ol
          aria-label="Layers"
          className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-stretch"
        >
          {LAYERS.map((layer, i) => (
            <Fragment key={layer.name}>
              <li className="flex flex-col gap-2 rounded-lg border border-border bg-surface px-4 py-3.5 shadow-edge light:shadow-sm">
                <p className="text-small font-medium text-fg">{layer.name}</p>
                <p className="font-mono text-xs leading-relaxed text-fg-secondary">
                  {layer.items.join(' · ')}
                </p>
              </li>
              {i < LAYERS.length - 1 ? (
                <li
                  aria-hidden="true"
                  className="flex items-center justify-center text-fg-tertiary"
                >
                  <ArrowRight className="hidden size-4 lg:block" />
                  <ArrowDown className="size-4 lg:hidden" />
                </li>
              ) : null}
            </Fragment>
          ))}
        </ol>

        {/* The pipeline. */}
        <div>
          <ol
            aria-label="Engine pipeline"
            className="grid grid-cols-1 overflow-hidden rounded-lg border border-border bg-surface shadow-edge sm:grid-cols-2 lg:grid-cols-7 light:shadow-sm"
          >
            {PIPELINE.map((step, i) => (
              <li
                key={step.id}
                className={
                  'relative flex flex-col gap-2 border-border p-4 lg:min-h-44 ' +
                  (i > 0 ? 'border-t sm:border-t-0 lg:border-l ' : '') +
                  (i % 2 === 1 ? 'sm:border-l lg:border-l ' : '') +
                  (i >= 2 ? 'sm:border-t lg:border-t-0 ' : '') +
                  (i === 6 ? 'sm:col-span-2 lg:col-span-1' : '')
                }
              >
                <span className="font-mono text-[11px] text-fg-tertiary tnum">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="font-mono text-sm font-medium text-accent-text">{step.name}</span>
                <p className="text-caption text-fg-secondary">{step.summary}</p>
                {i < PIPELINE.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-5 -right-2.5 z-10 hidden size-5 items-center justify-center rounded-full border border-border bg-surface text-fg-tertiary lg:flex"
                  >
                    <ChevronRight className="size-3" />
                  </span>
                ) : null}
              </li>
            ))}
          </ol>

          {/* Escalation loop: escalate → back to execute (desktop drawing; the text says the same on every size). */}
          <div aria-hidden="true" className="hidden grid-cols-7 lg:grid">
            <div className="relative col-span-3 col-start-5 mx-[calc(100%/6)] h-7 rounded-b-md border-x border-b border-dashed border-accent/60">
              <ArrowUp className="absolute -top-1.5 -left-[7.5px] size-3.5 text-accent-text" />
            </div>
          </div>
          <p className="mt-3 text-small text-fg-secondary lg:mt-2 lg:ml-[calc(100%*4/7)] lg:text-caption">
            <span className="font-mono text-accent-text">escalate → execute</span> on a stronger
            path when the answer does not pass validation, at most{' '}
            <span className="whitespace-nowrap font-mono text-fg">0 · 1 · 2</span> times in Fast,
            Standard and Deep.
          </p>
        </div>

        <RequestTrace />
      </div>
    </Section>
  );
}
