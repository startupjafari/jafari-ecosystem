import { renderToString } from 'react-dom/server';
import { App } from './App';
import { copy } from './content';
import { href, langTag, locales, ORIGIN, pages, type Locale, type ProductId } from './routing';
export { locales, pages, langTag, ORIGIN };
export const render = (locale: Locale, page: string, valid = true) =>
  renderToString(<App locale={locale} page={page} valid={valid} />);
function escape(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
export function seo(locale: Locale, page: string, valid = true) {
  const t = copy[locale];
  const product = page.startsWith('products/') ? (page.split('/')[1] as ProductId) : undefined;
  const title = !valid
    ? t.ui.notFound
    : product
      ? `JAFARI ${product[0]!.toUpperCase() + product.slice(1)} — ${t.products[product].headline}`
      : page === 'about'
        ? t.about.title
        : page === 'engineering'
          ? t.engineering.title
          : page === 'docs'
            ? t.docs.title
            : page === 'privacy'
              ? t.legal.privacyTitle
              : page === 'terms'
                ? t.legal.termsTitle
                : `JAFARI — ${t.home.headline.join(' ')}`;
  const description = !valid
    ? t.ui.notFoundLead
    : product
      ? t.products[product].summary
      : page === 'about'
        ? t.about.lead
        : page === 'engineering'
          ? t.engineering.lead
          : page === 'docs'
            ? t.docs.lead
            : page === 'privacy'
              ? t.legal.privacyLead
              : page === 'terms'
                ? t.legal.termsLead
                : t.home.lead;
  const canonical = ORIGIN + href(locale, page);
  return `<title>${escape(title)}</title><meta name="description" content="${escape(description)}"/><link rel="canonical" href="${canonical}"/>${valid ? locales.map((l) => `<link rel="alternate" hreflang="${langTag[l]}" href="${ORIGIN + href(l, page)}"/>`).join('') + `<link rel="alternate" hreflang="x-default" href="${ORIGIN + href('en', page)}"/>` : '<meta name="robots" content="noindex"/>'}<meta property="og:type" content="website"/><meta property="og:title" content="${escape(title)}"/><meta property="og:description" content="${escape(description)}"/><meta property="og:url" content="${canonical}"/><meta property="og:image" content="${ORIGIN}/social/${locale}-${product || 'main'}.png"/><meta property="og:locale" content="${{ ru: 'ru_RU', kz: 'kk_KZ', en: 'en_US' }[locale]}"/><meta name="twitter:card" content="summary_large_image"/>`;
}
