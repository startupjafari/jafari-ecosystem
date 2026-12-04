import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { browserLocale, href, langTag, parseRoute } from './routing';
import './styles/index.css';
const route = parseRoute(location.pathname);
const hasLocale = /^\/(ru|kz|en)(\/|$)/.test(location.pathname);
if (!hasLocale && route.valid) {
  let saved = null;
  try {
    saved = localStorage.getItem('jafari-language');
  } catch {
    /* Storage is optional; browser-language fallback remains available. */
  }
  location.replace(
    href(browserLocale(navigator.languages, saved), route.page) + location.search + location.hash,
  );
} else {
  const serverLanguage = document.documentElement.lang;
  document.documentElement.lang = langTag[route.locale];
  const root = document.getElementById('root')!;
  const app = <App {...route} />;
  if (root.hasChildNodes() && serverLanguage === langTag[route.locale]) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
