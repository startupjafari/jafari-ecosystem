import { SiteShell, type SiteSubnavConfig } from '@jafari/design-system';
import { PRODUCTS } from '@jafari/shared-utils';
import type { Route } from './routes';

/** Product sub-navigation: in-page sections of the home page (in page order) + the repository. */
const subnav: SiteSubnavConfig = {
  items: [
    { label: 'Console', href: '/#console' },
    { label: 'Features', href: '/#features' },
    { label: 'Architecture', href: '/#architecture' },
    { label: 'Security', href: '/#security' },
    { label: 'API', href: '/#api' },
    { label: 'Documentation', href: '/#docs' },
  ],
  github: PRODUCTS.storage.repository,
};

export function App({ route }: { route: Route }) {
  const Page = route.component;
  return (
    <SiteShell site="storage" subnav={subnav} currentPath={route.path}>
      <Page />
    </SiteShell>
  );
}
