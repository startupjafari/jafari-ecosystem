import { SiteShell } from '@jafari/design-system';
import type { Route } from './routes';

export function App({ route }: { route: Route }) {
  const Page = route.component;
  return (
    <SiteShell site="main" currentPath={route.path}>
      <Page />
    </SiteShell>
  );
}
