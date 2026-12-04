import type { Locale } from '../routing';

/** Strings of the shared shell (header, mobile menu, footer) that are not in content.ts. */
export interface ShellCopy {
  /** Accessible name of the main navigation. */
  mainNav: string;
  /** Heading of the language and appearance controls in the mobile menu. */
  preferences: string;
  /** Accessible name of the legal links in the footer. */
  legal: string;
}

export const shell: Record<Locale, ShellCopy> = {
  en: {
    mainNav: 'Main navigation',
    preferences: 'Preferences',
    legal: 'Legal',
  },
  ru: {
    mainNav: 'Основная навигация',
    preferences: 'Настройки',
    legal: 'Правовая информация',
  },
  kz: {
    mainNav: 'Негізгі навигация',
    preferences: 'Баптаулар',
    legal: 'Құқықтық ақпарат',
  },
};
