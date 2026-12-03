import { SiteShell, type SiteSubnavConfig } from '@jafari/design-system';
import { PRODUCTS } from '@jafari/shared-utils';
import type { Route } from './routes';

/** Product sub-navigation: sections of the home page (ids exist in HomePage) + the repository. */
const subnav: SiteSubnavConfig = {
  items: [
    { label: 'Features', href: '/#servers' },
    { label: 'Terminal', href: '/#terminal' },
    { label: 'Metrics', href: '/#metrics' },
    { label: 'Automation', href: '/#automation' },
    { label: 'Architecture', href: '/#architecture' },
    { label: 'Platforms', href: '/#platforms' },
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
