import { SiteShell, type SiteSubnavConfig } from '@jafari/design-system';
import { PRODUCTS } from '@jafari/shared-utils';
import type { Route } from './routes';

/** Product sub-navigation: in-page sections of the home page + the repository. */
const subnav: SiteSubnavConfig = {
  items: [
    { label: 'Features', href: '/#features' },
    { label: 'Examples', href: '/#examples' },
    { label: 'Documentation', href: '/#docs' },
  ],
  github: PRODUCTS.terminal.repository,
};

export function App({ route }: { route: Route }) {
  const Page = route.component;
  return (
    <SiteShell site="terminal" subnav={subnav} currentPath={route.path}>
      <Page />
    </SiteShell>
  );
}
