import { Badge, Button, Container, StatusBadge } from '@jafari/design-system';
import { ArrowRight, CircleCheck, File, Github } from '@jafari/icons';
import { stageLabel } from '@jafari/shared-utils';
import { useId, type CSSProperties } from 'react';
import { external, PRODUCT, REPO, VERSION } from '../lib/links';

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="storage-hero-grid absolute inset-0 hidden lg:block" />
      <Container className="relative grid items-center gap-x-12 gap-y-14 pb-16 pt-10 sm:pb-20 sm:pt-16 lg:grid-cols-12 lg:pb-28 lg:pt-24">
        <div className="flex flex-col items-start gap-6 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            {/* Version passed as children: StatusBadge's own version span is opacity-80, which
                falls below 4.5:1 on the light success badge. */}
            <StatusBadge stage={PRODUCT.status.stage}>
              {stageLabel(PRODUCT.status.stage)}
              <span className="font-mono">v{VERSION}</span>
            </StatusBadge>
            <Badge variant="outline" mono>
              Apache-2.0
            </Badge>
            <Badge variant="outline">Rust</Badge>
          </div>
          <h1 id="hero-title" className="text-display text-fg">
            <span className="block">Your data.</span>
            <span className="block">Your space.</span>
            <span className="block">Your control.</span>
          </h1>
          <p className="max-w-xl text-lead text-fg">
            A self-hosted, S3-compatible object storage engine written in Rust.
          </p>
          {/* On phones this paragraph follows the buttons, keeping the CTA in the first viewport. */}
          <p className="max-w-xl text-body text-fg-secondary max-sm:order-1 sm:-mt-3">
            Intents decide how each object is processed, delta transfer moves only the chunks that
            changed, and optional envelope encryption protects blob content at rest.
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild size="lg">
              <a href="#get-started" data-cta="primary">
                Get started
                <ArrowRight aria-hidden="true" />
              </a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href={REPO} {...external}>
                <Github aria-hidden="true" />
                View on GitHub
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          </div>
          <dl className="grid w-full grid-cols-2 max-sm:order-2 gap-px overflow-hidden rounded-lg border border-border bg-border text-xs sm:max-w-md">
            <div className="flex flex-col gap-1 bg-bg px-3 py-2.5">
              <dt className="text-fg-tertiary">S3 and JTP</dt>
              <dd className="font-mono text-fg">:9000</dd>
            </div>
            <div className="flex flex-col gap-1 bg-bg px-3 py-2.5">
              <dt className="text-fg-tertiary">Admin API and console</dt>
              <dd className="font-mono text-fg">:9001</dd>
            </div>
          </dl>
        </div>
        <div className="lg:col-span-6">
          <ObjectAnatomy />
        </div>
      </Container>
    </section>
  );
}

const BLOCKS = 12;
const STEPS = ['BLAKE3', 'fsync', 'rename', 'commit'] as const;
const RENDITIONS = ['w320', 'w640', 'w1080', 'w1080-avif'] as const;

/**
 * The storage motif: a tenant, a bucket and an object as stacked shelves, and
 * the object's documented write path (BLAKE3 on every write, fsync and an
 * atomic rename behind a journal, verify-on-read) as a path of modules.
 * An illustration with a sample key, not a screenshot.
 */
function ObjectAnatomy() {
  const captionId = useId();
  return (
    <figure aria-labelledby={captionId} className="mx-auto w-full max-w-xl lg:max-w-none">
      <div className="relative">
        <div className="mx-10 flex h-8 items-center rounded-t-lg border border-b-0 border-border bg-bg-subtle px-3 font-mono text-[11px] text-fg-tertiary sm:mx-14">
          tenant · tn_default
        </div>
        <div className="mx-5 flex h-8 items-center justify-between gap-3 rounded-t-lg border border-b-0 border-border bg-surface/70 px-3 font-mono text-[11px] text-fg-secondary sm:mx-7">
          <span className="truncate">bucket · studenthub</span>
          <span className="hidden shrink-0 text-fg-tertiary sm:inline">versioning enabled</span>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-border-strong bg-surface shadow-lg">
          <div className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
            <File aria-hidden="true" className="size-4 shrink-0 text-accent-text" />
            <p className="min-w-0 flex-1 truncate font-mono text-[13px]">
              <span className="text-fg-tertiary">posts</span>
              <span className="px-1 text-fg-tertiary">/</span>
              <span className="text-fg-tertiary">123</span>
              <span className="px-1 text-fg-tertiary">/</span>
              <span className="text-fg">photo.jpg</span>
            </p>
            <span className="shrink-0 font-mono text-xs text-fg-secondary tnum">2.31 MiB</span>
          </div>

          <div className="flex flex-col gap-1 border-b border-border px-4 py-3 font-mono text-[12px] leading-relaxed sm:px-5">
            <p className="truncate">
              <span className="text-accent-text">PUT</span>{' '}
              <span className="text-fg">/studenthub/posts/123/photo.jpg</span>
            </p>
            <p className="truncate">
              <span className="text-fg-tertiary">x-jafari-intent:</span>{' '}
              <span className="text-fg">social-feed</span>
            </p>
          </div>

          <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:px-5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="eyebrow text-fg-tertiary">Blocks</p>
              <p className="font-mono text-[11px] text-fg-tertiary">framed · zstd</p>
            </div>
            <ol
              aria-label={`${BLOCKS} stored blocks`}
              className="storage-blocks grid grid-cols-12 gap-1"
            >
              {Array.from({ length: BLOCKS }, (_, i) => (
                <li
                  key={i}
                  style={{ '--i': i } as CSSProperties}
                  className="aspect-square rounded-[3px] border border-border-strong bg-accent-soft"
                />
              ))}
            </ol>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <p className="min-w-0 truncate font-mono text-[12px]">
                <span className="text-fg-tertiary">blake3 </span>
                <span className="text-fg">9f2c41d7 0e5ab3c8 … 6d19a83b</span>
              </p>
              <Badge size="sm" variant="success">
                <CircleCheck aria-hidden="true" />
                verified on read
              </Badge>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:px-5">
            <p className="eyebrow text-fg-tertiary">Write path</p>
            <ol className="relative grid grid-cols-4">
              <span
                aria-hidden="true"
                className="absolute left-[12.5%] right-[12.5%] top-[5px] h-px bg-border-strong"
              />
              {STEPS.map((step, i) => (
                <li key={step} className="relative flex flex-col items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={
                      i === STEPS.length - 1
                        ? 'size-[11px] rounded-[2px] bg-accent'
                        : 'size-[11px] rounded-[2px] border border-border-strong bg-surface'
                    }
                  />
                  <span className="font-mono text-[11px] text-fg-secondary">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col gap-2.5 px-4 py-4 sm:px-5">
            <p className="eyebrow text-fg-tertiary">Renditions from the intent</p>
            <ul className="flex flex-wrap gap-1.5">
              {RENDITIONS.map((name) => (
                <li key={name}>
                  <Badge variant="outline" mono>
                    {name}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <figcaption id={captionId} className="mt-3 text-caption text-fg-tertiary">
        Illustration with a sample key: one object on its documented write path. Every write is
        hashed with BLAKE3, fsynced and atomically renamed behind a journal.
      </figcaption>
    </figure>
  );
}
