import { SiteShell, type SiteSubnavConfig } from '@jafari/design-system';
import { PRODUCTS } from '@jafari/shared-utils';
import { ChartProvider } from '@startupjafari/charts';
import { jafariTheme } from './components/chart-theme';
import type { Route } from './routes';

/** Product sub-navigation: sections of the home page, in page order, + the repository. */
const subnav: SiteSubnavConfig = {
  items: [
    { label: 'Showcase', href: '/#showcase' },
    { label: 'Gallery', href: '/#gallery' },
    { label: 'Features', href: '/#features' },
    { label: 'Performance', href: '/#performance' },
    { label: 'Playground', href: '/#playground' },
    { label: 'Examples', href: '/#examples' },
    { label: 'Docs', href: '/#docs' },
  ],
  github: PRODUCTS.charts.repository,
};

export function App({ route }: { route: Route }) {
  const Page = route.component;
  return (
    <SiteShell site="charts" subnav={subnav} currentPath={route.path}>
      {/* Styles come from styles.css (strict-CSP setup), so charts do not inject their own. */}
      <ChartProvider theme={jafariTheme} injectStyles={false}>
        <Page />
      </ChartProvider>
    </SiteShell>
  );
}
