import type { Locale } from '../routing';

/** Home page strings that are not in content.ts. */
export interface HomeCopy {
  /** Small mono caption in the corner of the ecosystem map. */
  mapCaption: string;
  /** Accessible name of the selected-product card next to the map. */
  previewLabel: string;
  /** Polite announcement after a product is chosen in the map; `{product}` is replaced. */
  announce: string;
  /** Accessible name of the numbers row under the hero. */
  statsLabel: string;
}

export const home: Record<Locale, HomeCopy> = {
  en: {
    mapCaption: 'Ecosystem map',
    previewLabel: 'Selected product',
    announce: '{product} selected',
    statsLabel: 'JAFARI in numbers',
  },
  ru: {
    mapCaption: 'Карта экосистемы',
    previewLabel: 'Выбранный продукт',
    announce: 'Выбран продукт {product}',
    statsLabel: 'JAFARI в цифрах',
  },
  kz: {
    mapCaption: 'Экожүйе картасы',
    previewLabel: 'Таңдалған өнім',
    announce: '{product} өнімі таңдалды',
    statsLabel: 'JAFARI сандармен',
  },
};
