import type { Locale } from '../routing';

/**
 * Strings of the About page that are not in content.ts or copy/editorial.ts.
 * Facts only from documentation/**: no history, dates, team, customers or metrics.
 */
export interface AboutCopy {
  /** Link at the bottom of a product card in the family band. */
  productLink: string;
  /** Accessible name of the family list. */
  familyList: string;
  /** Call to action on a contact card (an issue in that product's repository). */
  openIssue: string;
  /** Caption of the construction drawing in the principles bento (decorative). */
  gridCaption: string;
}

export const about: Record<Locale, AboutCopy> = {
  en: {
    productLink: 'Product page',
    familyList: 'JAFARI products',
    openIssue: 'Open an issue',
    gridCaption: 'One grid, one module',
  },
  ru: {
    productLink: 'Страница продукта',
    familyList: 'Продукты JAFARI',
    openIssue: 'Создать задачу',
    gridCaption: 'Одна сетка, один модуль',
  },
  kz: {
    productLink: 'Өнім беті',
    familyList: 'JAFARI өнімдері',
    openIssue: 'Мәселе ашу',
    gridCaption: 'Бір тор, бір модуль',
  },
};
