import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { matchRoute } from '@jafari/shared-utils';
import { App } from './App';
import { routes } from './routes';
import './styles.css';

const route = matchRoute(routes, window.location.pathname);
const container = document.getElementById('root');
if (!container) throw new Error('#root is missing');

const app = (
  <StrictMode>
    <App route={route} />
  </StrictMode>
);

if (container.firstElementChild) {
  hydrateRoot(container, app);
} else {
  // Dev server: no prerendered HTML, render on the client.
  document.title = route.meta.title;
  createRoot(container).render(app);
}
