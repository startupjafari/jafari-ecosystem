import type { Locale } from '../routing';

/** Strings of the shared shell (header, mobile menu, footer) that are not in content.ts. */
export interface ShellCopy {
  /** Accessible name of the main navigation. */
  mainNav: string;
  /** Heading of the language and appearance controls in the mobile menu. */
  preferences: string;
  /** Accessible name of the legal links in the footer. */
  legal: string;
  /** Footer line of the products menu in the header. */
  family: string;
}

export const shell: Record<Locale, ShellCopy> = {
  en: {
    mainNav: 'Main navigation',
    preferences: 'Preferences',
    legal: 'Legal',
    family: 'Four independent tools, one engineering approach',
  },
  ru: {
    mainNav: 'Основная навигация',
    preferences: 'Настройки',
    legal: 'Правовая информация',
    family: 'Четыре независимых инструмента, один инженерный подход',
  },
  kz: {
    mainNav: 'Негізгі навигация',
    preferences: 'Баптаулар',
    legal: 'Құқықтық ақпарат',
    family: 'Төрт тәуелсіз құрал, бір инженерлік тәсіл',
  },
};
