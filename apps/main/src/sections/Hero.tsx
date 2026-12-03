import { Button, Container } from '@jafari/design-system';
import { ArrowDown } from '@jafari/icons';
import { HeroGraphic } from '../components/HeroGraphic';

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden border-b border-border"
    >
      <Container className="grid items-center gap-10 pt-12 pb-16 sm:pt-20 sm:pb-20 lg:grid-cols-12 lg:gap-8 lg:pt-24 lg:pb-28">
        <div className="lg:col-span-6 xl:col-span-6">
          <p className="eyebrow text-fg-tertiary">The JAFARI ecosystem</p>
          <h1 id="hero-title" className="mt-5 text-display text-fg">
            Engineering what’s next.
          </h1>
          <p className="mt-6 max-w-xl text-lead text-fg-secondary">
            A collection of tools and technologies designed to make complex systems simpler, faster
            and more accessible.
          </p>
          {/* Stacked below sm on purpose: at ~390 px the row sits on its wrap point, so a font swap would rewrap it (layout shift). */}
          <div className="mt-9 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button asChild size="lg" data-cta="primary">
              <a href="#products">
                Explore products
                <ArrowDown aria-hidden="true" />
              </a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href="/about">About JAFARI</a>
            </Button>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[26rem] sm:max-w-[30rem] lg:col-span-6 lg:mr-0 lg:max-w-[33rem]">
          <HeroGraphic />
        </div>
      </Container>
    </section>
  );
}
