import { Api } from '../sections/api';
import { Architecture } from '../sections/architecture';
import { ConsoleSection } from '../sections/console-section';
import { Docs } from '../sections/docs';
import { Features } from '../sections/features';
import { GetStarted } from '../sections/get-started';
import { Hero } from '../sections/hero';
import { Integrations } from '../sections/integrations';
import { Security } from '../sections/security';
import { Sharing } from '../sections/sharing';

/** storage.jafari.tech — sections only; SiteShell provides <main>. */
export function HomePage() {
  return (
    <>
      <Hero />
      <ConsoleSection />
      <Features />
      <Architecture />
      <Security />
      <Sharing />
      <Api />
      <Integrations />
      <GetStarted />
      <Docs />
    </>
  );
}
