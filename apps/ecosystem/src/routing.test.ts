import { describe, it, expect } from 'vitest';
import { browserLocale, href, parseRoute, pages, locales, langTag } from './routing';
import { copy } from './content';
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
  expect(typeof value).toBe('string');
  expect(String(value).trim()).not.toBe('');
  return 'text';
}
describe('localized navigation contract', () => {
  it.each(locales)('%s round-trips every page without changing its product', (locale) => {
    for (const page of pages) {
      expect(parseRoute(href(locale, page))).toEqual({ locale, page, valid: true });
    }
  });
  it('uses kz for public URLs and the standard kk language tag', () => {
    expect(href('kz', 'products/nano')).toBe('/kz/products/nano/');
    expect(langTag.kz).toBe('kk');
  });
  it('honours a saved explicit selection before browser preference', () => {
    expect(browserLocale(['ru-RU'], 'kz')).toBe('kz');
    expect(browserLocale(['kk-KZ'], null)).toBe('kz');
    expect(browserLocale(['de-DE', 'ru-RU'], null)).toBe('ru');
    expect(browserLocale(['de-DE'], 'invalid')).toBe('en');
  });
  it('keeps unknown paths as not found', () => {
    expect(parseRoute('/kz/missing').valid).toBe(false);
    expect(parseRoute('/en/products/unknown').valid).toBe(false);
  });
  it('requires complete parallel content in all three languages', () => {
    expect(shape(copy.ru)).toEqual(shape(copy.en));
    expect(shape(copy.kz)).toEqual(shape(copy.en));
  });
});
