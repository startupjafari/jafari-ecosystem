import type { Locale, ProductId } from '../routing';

/**
 * Strings of the product pages that are not in content.ts. Every fact here comes from
 * documentation/products/*.md (numbers are structural facts, not performance claims).
 */
export interface ProductPageCopy {
  /** Name of the in-page navigation. */
  onThisPage: string;
  /** Labels on the construction drawing of the product mark (values from the brand geometry). */
  construction: { grid: string; module: string; stroke: string };
  glance: string;
  /** Count-up facts per product: label for each value in `factValues`. */
  facts: Record<ProductId, [string, string, string]>;
  step: string;
  specification: string;
  stage: string;
  stack: string;
  availability: string;
  install: string;
  sourceBuild: string;
  references: string;
  repository: string;
  continueTitle: string;
  next: string;
  previous: string;
  explore: string;
}

/** The numbers behind `facts`, shared by every locale. */
export const factValues: Record<ProductId, [number, number, number]> = {
  charts: [20, 6, 3],
  storage: [14, 4, 6],
  nano: [4, 3, 14],
  terminal: [3, 102, 0],
};

export const productPage: Record<Locale, ProductPageCopy> = {
  en: {
    onThisPage: 'On this page',
    construction: { grid: 'grid', module: 'module', stroke: 'stroke' },
    glance: 'At a glance',
    facts: {
      charts: ['chart types', 'packages', 'built-in locales: en, ru, kk'],
      storage: [
        'built-in intents',
        'key management options: local, Vault, AWS, Google Cloud',
        'SDK languages in the repository',
      ],
      nano: [
        'routes, cheapest first: algorithms, specialists, knowledge, compact models',
        'modes: Fast, Standard, Deep',
        'Rust crates',
      ],
      terminal: [
        'tunnel types: local, remote, SOCKS5',
        'typed IPC commands',
        'accounts, cloud or telemetry',
      ],
    },
    step: 'Step',
    specification: 'Specification',
    stage: 'Stage',
    stack: 'Stack',
    availability: 'Availability',
    install: 'Install from npm',
    sourceBuild: 'Build from source',
    references: 'Upstream references',
    repository: 'Repository on GitHub',
    continueTitle: 'Keep exploring the ecosystem.',
    next: 'Next product',
    previous: 'Previous product',
    explore: 'Open product',
  },
  ru: {
    onThisPage: 'На этой странице',
    construction: { grid: 'сетка', module: 'модуль', stroke: 'штрих' },
    glance: 'Коротко',
    facts: {
      charts: ['типов графиков', 'пакетов', 'встроенные локали: en, ru, kk'],
      storage: [
        'встроенных интентов',
        'варианта управления ключами: локально, Vault, AWS, Google Cloud',
        'языков SDK в репозитории',
      ],
      nano: [
        'маршрута, от самого дешёвого: алгоритмы, специалисты, знания, компактные модели',
        'режима: Fast, Standard, Deep',
        'крейтов на Rust',
      ],
      terminal: [
        'типа туннелей: локальный, удалённый, SOCKS5',
        'типизированные IPC-команды',
        'аккаунтов, облака и телеметрии',
      ],
    },
    step: 'Шаг',
    specification: 'Характеристики',
    stage: 'Стадия',
    stack: 'Стек',
    availability: 'Доступность',
    install: 'Установка из npm',
    sourceBuild: 'Сборка из исходного кода',
    references: 'Первоисточники',
    repository: 'Репозиторий на GitHub',
    continueTitle: 'Продолжите знакомство с экосистемой.',
    next: 'Следующий продукт',
    previous: 'Предыдущий продукт',
    explore: 'Открыть продукт',
  },
  kz: {
    onThisPage: 'Осы бетте',
    construction: { grid: 'тор', module: 'модуль', stroke: 'сызық' },
    glance: 'Қысқаша',
    facts: {
      charts: ['диаграмма түрі', 'пакет', 'кірістірілген локаль: en, ru, kk'],
      storage: [
        'кірістірілген интент',
        'кілттерді басқару нұсқасы: жергілікті, Vault, AWS, Google Cloud',
        'репозиторийдегі SDK тілі',
      ],
      nano: [
        'маршрут, ең арзанынан бастап: алгоритмдер, мамандандырылған модельдер, білім, шағын модельдер',
        'режим: Fast, Standard, Deep',
        'Rust крейті',
      ],
      terminal: [
        'туннель түрі: жергілікті, қашықтағы, SOCKS5',
        'типтелген IPC командасы',
        'аккаунт, бұлт немесе телеметрия',
      ],
    },
    step: 'Қадам',
    specification: 'Сипаттамалар',
    stage: 'Кезең',
    stack: 'Стек',
    availability: 'Қолжетімділік',
    install: 'npm арқылы орнату',
    sourceBuild: 'Бастапқы кодтан құрастыру',
    references: 'Бастапқы дереккөздер',
    repository: 'GitHub-тағы репозиторий',
    continueTitle: 'Экожүйемен танысуды жалғастырыңыз.',
    next: 'Келесі өнім',
    previous: 'Алдыңғы өнім',
    explore: 'Өнімді ашу',
  },
};
