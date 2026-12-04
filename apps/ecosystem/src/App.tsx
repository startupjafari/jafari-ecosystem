import type { ReactNode } from 'react';
import { copy } from './content';
import type { Locale, ProductId } from './routing';
import { MotionSetup } from './motion';
import { Header } from './layout/Header';
import { Footer } from './layout/Footer';
import { NotFound } from './layout/NotFound';
import { Home } from './pages/Home';
import { ProductPage } from './pages/Product';
import { Legal } from './pages/Editorial';
import { About } from './pages/About';
import { Engineering } from './pages/Engineering';
import { Docs } from './pages/Docs';
export interface AppProps {
  locale: Locale;
  page: string;
  valid?: boolean;
}
/** Thin router shell: shared header and footer around one page body. */
export function App({ locale, page, valid = true }: AppProps) {
  const t = copy[locale];
  let body: ReactNode;
  if (!valid) body = <NotFound locale={locale} t={t} />;
  else if (page.startsWith('products/'))
    body = <ProductPage product={page.split('/')[1] as ProductId} locale={locale} t={t} />;
  else if (page === 'about') body = <About locale={locale} t={t} />;
  else if (page === 'engineering') body = <Engineering locale={locale} t={t} />;
  else if (page === 'docs') body = <Docs locale={locale} t={t} />;
  else if (page === 'privacy' || page === 'terms')
    body = <Legal kind={page} locale={locale} t={t} />;
  else body = <Home locale={locale} t={t} />;
  return (
    <>
      <Header locale={locale} page={page} t={t} />
      <main id="main-content" tabIndex={-1}>
        {body}
      </main>
      <Footer locale={locale} page={valid ? page : ''} t={t} />
      <MotionSetup />
    </>
  );
}
