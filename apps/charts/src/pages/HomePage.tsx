import { deferred, Island } from '../components/island';
import { Docs } from '../sections/docs';
import { Features } from '../sections/features';
import { Gallery } from '../sections/gallery';
import { Hero } from '../sections/hero';
import { Performance } from '../sections/performance';
import { Showcase } from '../sections/showcase';

/*
 * Below-the-fold islands (see components/island.tsx). The server build imports
 * them directly so the prerendered HTML is complete; the browser build drops
 * this branch and loads each one when its section comes near the viewport.
 */
const server = import.meta.env.SSR
  ? {
      Playground: (await import('../sections/playground')).Playground,
      Examples: (await import('../sections/examples')).Examples,
      GetStarted: (await import('../sections/get-started')).GetStarted,
    }
  : null;

const Playground = deferred('playground', () =>
  import('../sections/playground').then((m) => m.Playground),
);
const Examples = deferred('examples', () => import('../sections/examples').then((m) => m.Examples));
const GetStarted = deferred('get-started', () =>
  import('../sections/get-started').then((m) => m.GetStarted),
);

export function HomePage() {
  return (
    <>
      <Hero />
      <Showcase />
      <Gallery />
      <Features />
      <Performance />
      <Island server={server?.Playground ?? null} client={Playground} props={{}} />
      <Island server={server?.Examples ?? null} client={Examples} props={{}} />
      <Docs />
      <Island server={server?.GetStarted ?? null} client={GetStarted} props={{}} />
    </>
  );
}
