import type { Locale } from '../routing';

/**
 * Strings of the Engineering page that are not in content.ts or copy/editorial.ts: the labels
 * of the exploded-layers drawing and the closing panel. Facts only: every measurement on the
 * page links to its source, and the documentation hub has a quick start for every product.
 */
export interface EngineeringCopy {
  /** Short names of the four principles, one per layer of the drawing (same order). */
  layers: [string, string, string, string];
  /** Caption of the drawing, like the title block of a technical drawing. */
  figure: string;
  /** Label of the dimension line that spans the four layers. */
  dimension: string;
  /** Label before the conditions of a measurement (sentence case). */
  conditions: string;
  closingEyebrow: string;
  closingTitle: string;
  closingLead: string;
}

export const engineering: Record<Locale, EngineeringCopy> = {
  en: {
    layers: ['Performance', 'Reliability', 'Accessibility', 'Simplicity'],
    figure: 'Fig. 1 · exploded view',
    dimension: '4 principles',
    conditions: 'Conditions',
    closingEyebrow: 'Check it yourself',
    closingTitle: 'Every claim, with its source.',
    closingLead:
      'Each measurement on this page links to the report it comes from. The documentation hub shows how to run every product.',
  },
  ru: {
    layers: ['Производительность', 'Надёжность', 'Доступность', 'Простота'],
    figure: 'Рис. 1 · разнесённый вид',
    dimension: '4 принципа',
    conditions: 'Условия',
    closingEyebrow: 'Проверьте сами',
    closingTitle: 'Каждое утверждение\u00a0— с источником.',
    closingLead:
      'Каждое измерение на этой странице ведёт к отчёту, из которого оно взято. В документации — как запустить каждый продукт.',
  },
  kz: {
    layers: ['Өнімділік', 'Сенімділік', 'Қолжетімділік', 'Қарапайымдық'],
    figure: '1-сурет · бөлшектелген көрініс',
    dimension: '4 қағидат',
    conditions: 'Шарттары',
    closingEyebrow: 'Өзіңіз тексеріңіз',
    closingTitle: 'Әр мәлімдеме\u00a0— дереккөзімен.',
    closingLead:
      'Бұл беттегі әр өлшем өзі алынған есепке сілтейді. Құжаттамада әр өнімді қалай іске қосу керегі көрсетілген.',
  },
};
