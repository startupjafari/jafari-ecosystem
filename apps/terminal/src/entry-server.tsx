import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { matchRoute, renderHead, SITES } from '@jafari/shared-utils';
import { App } from './App';
import { routes } from './routes';

export const site = SITES.terminal;
export { routes };

export function render(path: string): { html: string; head: string } {
  const route = matchRoute(routes, path);
  const html = renderToString(
    <StrictMode>
      <App route={route} />
    </StrictMode>,
  );
  return { html, head: renderHead(route.meta, { site: 'terminal', siteName: 'JAFARI Terminal' }) };
}
