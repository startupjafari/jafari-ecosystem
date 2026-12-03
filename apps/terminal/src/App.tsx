import type { Route } from './routes';

export function App({ route }: { route: Route }) {
  const Page = route.component;
  return <Page />;
}
