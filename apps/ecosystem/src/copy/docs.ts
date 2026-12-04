import type { Locale } from '../routing';

/**
 * Strings of the Docs page that are not in content.ts or copy/editorial.ts: the first-run
 * console in the hero and the path strip above the documentation cards.
 */
export interface DocsCopy {
  /** Accessible name of the console in the hero. */
  console: string;
  /** Accessible name of the product switcher (tabs) in the console. */
  switcher: string;
  /** Announced with the command when a product is chosen ("…: <command>"). */
  shown: (product: string) => string;
  /** Autoplay toggle of the console (the console cycles through the products until stopped). */
  pause: string;
  play: string;
  /** Accessible name of the path strip: the same four links are in every card. */
  path: string;
}

export const docs: Record<Locale, DocsCopy> = {
  en: {
    console: 'First run',
    switcher: 'Choose a product',
    shown: (p) => `Quick start for ${p}`,
    pause: 'Stop switching products',
    play: 'Switch products automatically',
    path: 'The same path in every card',
  },
  ru: {
    console: 'Первый запуск',
    switcher: 'Выберите продукт',
    shown: (p) => `Быстрый старт для ${p}`,
    pause: 'Остановить смену продуктов',
    play: 'Менять продукты автоматически',
    path: 'Один и тот же путь в каждой карточке',
  },
  kz: {
    console: 'Алғашқы іске қосу',
    switcher: 'Өнімді таңдаңыз',
    shown: (p) => `${p} үшін жылдам бастау`,
    pause: 'Өнімдерді ауыстыруды тоқтату',
    play: 'Өнімдерді автоматты түрде ауыстыру',
    path: 'Әр карточкада бірдей жол',
  },
};
