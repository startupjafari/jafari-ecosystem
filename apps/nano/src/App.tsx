import { SiteShell, type SiteSubnavConfig } from '@jafari/design-system';
import { PRODUCTS } from '@jafari/shared-utils';
import type { Route } from './routes';

/** Product sub-navigation: sections of the home page (ids exist in HomePage) + the repository. */
const subnav: SiteSubnavConfig = {
  items: [
    { label: 'Architecture', href: '/#architecture' },
    { label: 'Models', href: '/#models' },
    { label: 'Performance', href: '/#performance' },
    { label: 'CLI', href: '/#cli' },
    { label: 'API', href: '/#api' },
    { label: 'Documentation', href: '/#docs' },
  ],
  github: PRODUCTS.nano.repository,
};

export function App({ route }: { route: Route }) {
  const Page = route.component;
  return (
    <SiteShell site="nano" subnav={subnav} currentPath={route.path}>
      <Page />
    </SiteShell>
  );
}
