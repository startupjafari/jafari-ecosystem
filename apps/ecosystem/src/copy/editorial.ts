import type { Locale, ProductId } from '../routing';

/**
 * Strings of the editorial pages (About, Engineering, Docs, Privacy, Terms) that are not in
 * content.ts: eyebrows, navigation labels and short notes. Facts only from documentation/**.
 */
export interface EditorialCopy {
  /** Visually hidden hint after links that open in a new tab. */
  newTab: string;
  /** Label of a table of contents. */
  onThisPage: string;
  about: {
    storyEyebrow: string;
    /** Caption under the author's name. */
    role: string;
    valuesEyebrow: string;
    valuesTitle: string;
    familyEyebrow: string;
    contactEyebrow: string;
  };
  engineering: {
    principlesEyebrow: string;
    evidenceEyebrow: string;
    /** Label before the conditions of a measurement. */
    conditions: string;
  };
  docs: {
    eyebrow: string;
    /** Accessible name of the product jump links in the hero. */
    jump: string;
    quickStart: string;
    /** Product page link in a documentation card. */
    overview: string;
    /** Where a product's documentation lives, when the product brief says so. */
    notes: Partial<Record<ProductId, string>>;
  };
}

export const editorial: Record<Locale, EditorialCopy> = {
  en: {
    newTab: '(opens in a new tab)',
    onThisPage: 'On this page',
    about: {
      storyEyebrow: 'The story',
      role: 'Creator of JAFARI',
      valuesEyebrow: 'Principles',
      valuesTitle: 'What guides the work.',
      familyEyebrow: 'Product family',
      contactEyebrow: 'Contact',
    },
    engineering: {
      principlesEyebrow: 'Principles',
      evidenceEyebrow: 'Measurements',
      conditions: 'Conditions',
    },
    docs: {
      eyebrow: 'Documentation hub',
      jump: 'Jump to a product',
      quickStart: 'Quick start',
      overview: 'Product overview',
      notes: {
        charts: 'The documentation site is not deployed. The README on GitHub is the reference.',
        terminal: 'Terminal’s upstream documentation is written in Russian.',
      },
    },
  },
  ru: {
    newTab: '(откроется в новой вкладке)',
    onThisPage: 'На этой странице',
    about: {
      storyEyebrow: 'История',
      role: 'Автор JAFARI',
      valuesEyebrow: 'Принципы',
      valuesTitle: 'На чём строится работа.',
      familyEyebrow: 'Семейство продуктов',
      contactEyebrow: 'Связь',
    },
    engineering: {
      principlesEyebrow: 'Принципы',
      evidenceEyebrow: 'Измерения',
      conditions: 'Условия замера',
    },
    docs: {
      eyebrow: 'Центр документации',
      jump: 'Перейти к продукту',
      quickStart: 'Быстрый старт',
      overview: 'Страница продукта',
      notes: {
        charts: 'Сайт документации не развёрнут. Основной справочник — README на GitHub.',
        terminal: 'Документация Terminal в репозитории написана на русском языке.',
      },
    },
  },
  kz: {
    newTab: '(жаңа қойындыда ашылады)',
    onThisPage: 'Осы бетте',
    about: {
      storyEyebrow: 'Тарих',
      role: 'JAFARI жасаушысы',
      valuesEyebrow: 'Қағидалар',
      valuesTitle: 'Жұмыстың негізі.',
      familyEyebrow: 'Өнімдер отбасы',
      contactEyebrow: 'Байланыс',
    },
    engineering: {
      principlesEyebrow: 'Қағидалар',
      evidenceEyebrow: 'Өлшемдер',
      conditions: 'Өлшеу шарттары',
    },
    docs: {
      eyebrow: 'Құжаттама орталығы',
      jump: 'Өнімге өту',
      quickStart: 'Жылдам бастау',
      overview: 'Өнім беті',
      notes: {
        charts: 'Құжаттама сайты орналастырылмаған. Негізгі анықтама — GitHub-тағы README.',
        terminal: 'Terminal репозиторийіндегі құжаттама орыс тілінде жазылған.',
      },
    },
  },
};
