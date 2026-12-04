export const locales = ['ru', 'kz', 'en'] as const;
export type Locale = (typeof locales)[number];
export const ids = ['charts', 'storage', 'nano', 'terminal'] as const;
export type ProductId = (typeof ids)[number];
export const langTag = { ru: 'ru', kz: 'kk', en: 'en' } as const;
export const languageNames = { ru: 'Русский', kz: 'Қазақша', en: 'English' } as const;
export const intlLocale = { ru: 'ru-RU', kz: 'kk-KZ', en: 'en-US' } as const;
export const pages = [
  '',
  'about',
  'engineering',
  'docs',
  'privacy',
  'terms',
  ...ids.map((id) => `products/${id}`),
];
export function parseRoute(path: string): { locale: Locale; page: string; valid: boolean } {
  const parts = path.split('/').filter(Boolean);
  const locale: Locale = locales.includes(parts[0] as Locale) ? (parts.shift() as Locale) : 'en';
  const page = parts.join('/');
  return { locale, page, valid: pages.includes(page) };
}
export function href(locale: Locale, page = '') {
  return `/${locale}/${page ? page + '/' : ''}`;
}
export function browserLocale(languages: readonly string[], saved: string | null): Locale {
  if (locales.includes(saved as Locale)) return saved as Locale;
  for (const language of languages) {
    const code = language.toLowerCase().split('-')[0];
    if (code === 'kk' || code === 'kz') return 'kz';
    if (code === 'ru' || code === 'en') return code;
  }
  return 'en';
}
export const ORIGIN = 'https://jafari-ecosystem-view.musicalatoll2.chatgpt.site';
