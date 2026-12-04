import type { Locale, ProductId } from './routing';
export interface ProductCopy {
  category: string;
  headline: string;
  summary: string;
  stage: string;
  availability: string;
  features: [string, string][];
  steps: [string, string][];
  requirements: string;
  start: string;
}
export interface Copy {
  nav: {
    products: string;
    engineering: string;
    docs: string;
    about: string;
    start: string;
    menu: string;
    close: string;
    language: string;
    theme: string;
    light: string;
    dark: string;
    system: string;
    skip: string;
    home: string;
  };
  home: {
    eyebrow: string;
    headline: [string, string];
    lead: string;
    explore: string;
    manifesto: string;
    productTitle: string;
    productLead: string;
    select: string;
    detail: string;
    principleTitle: string;
    principles: [string, string][];
    architecture: string;
    architectureLead: string;
    planned: string;
    plannedLead: string;
    aboutTitle: string;
    aboutLead: string;
    closing: string;
    closingLead: string;
    stats: [string, string][];
  };
  ui: {
    demo: string;
    demoNote: string;
    try: string;
    features: string;
    workflow: string;
    start: string;
    details: string;
    requirements: string;
    source: string;
    readDocs: string;
    copy: string;
    copied: string;
    copyFailed: string;
    code: string;
    privacy: string;
    terms: string;
    back: string;
    notFound: string;
    notFoundLead: string;
    licence: string;
    undecided: string;
    version: string;
    allProducts: string;
    updated: string;
    openSource: string;
    sample: string;
    live: string;
    viewCode: string;
    hideCode: string;
    support: string;
  };
  demos: {
    chartTitle: string;
    chartLead: string;
    line: string;
    area: string;
    bar: string;
    period: string;
    requests: string;
    point: string;
    chartHelp: string;
    data: string;
    storageTitle: string;
    storageLead: string;
    chooseFile: string;
    localFile: string;
    run: string;
    reset: string;
    stages: string[];
    done: string;
    fileNote: string;
    nanoTitle: string;
    nanoLead: string;
    examples: string[];
    pipeline: string[];
    runQuery: string;
    answer: string;
    route: string;
    nanoNote: string;
    terminalTitle: string;
    terminalLead: string;
    terminalSteps: string[];
    terminalNote: string;
    terminalStatus: string;
    complete: string;
    replay: string;
    idle: string;
    busy: string;
  };
  about: {
    title: string;
    lead: string;
    authorTitle: string;
    author: string;
    body: string;
    approach: string;
    approachBody: string;
    facts: string;
    contact: string;
    contactBody: string;
  };
  engineering: {
    title: string;
    lead: string;
    principles: [string, string][];
    evidence: string;
    evidenceLead: string;
    benchmarks: [string, string, string][];
  };
  docs: {
    title: string;
    lead: string;
    install: string;
    first: string;
    api: string;
    troubleshoot: string;
    external: string;
    sourceLanguage: string;
    choose: string;
  };
  legal: {
    privacyTitle: string;
    privacyLead: string;
    privacy: [string, string][];
    termsTitle: string;
    termsLead: string;
    terms: [string, string][];
  };
  products: Record<ProductId, ProductCopy>;
}
export const en: Copy = {
  nav: {
    products: 'Products',
    engineering: 'Engineering',
    docs: 'Documentation',
    about: 'About',
    start: 'Explore products',
    menu: 'Open menu',
    close: 'Close menu',
    language: 'Language',
    theme: 'Appearance',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
    skip: 'Skip to content',
    home: 'JAFARI home',
  },
  home: {
    eyebrow: 'Independent tools. Shared DNA.',
    headline: ['Build boldly.', 'Keep control.'],
    lead: 'Visualize your data. Store it on your terms. Run AI locally. Connect to your infrastructure. Four tools, built with one engineering mindset.',
    explore: 'Explore the ecosystem',
    manifesto: 'Your machine. Your data. Your next idea.',
    productTitle: 'Four tools. Endless possibilities.',
    productLead:
      'Start with the problem you want to solve. Every product has its own purpose, repository and release cycle.',
    select: 'Choose a product to explore',
    detail: 'Explore product',
    principleTitle: 'Built to earn your trust.',
    principles: [
      [
        'Control stays with you',
        'Local execution and self-hosting where they matter. Clear interfaces, predictable behaviour.',
      ],
      [
        'Proof before promises',
        'Release stages and measurements come with context. You can inspect the source yourself.',
      ],
      [
        'One thoughtful system',
        'A shared visual language, accessible controls and interfaces that stay out of your way.',
      ],
    ],
    architecture: 'Independent by design.',
    architectureLead:
      'One brand and one design system. Four independent products. Cross-product integrations are examples today, not shipped platform features.',
    planned: 'What comes next',
    plannedLead:
      'Account, unified Docs and Status are planned services. They are not available yet.',
    aboutTitle: 'Complex systems. Clear thinking.',
    aboutLead:
      'Created by Mehman Jafari. JAFARI brings charts, storage, local AI and infrastructure tools together through a shared approach to software.',
    closing: 'What will you build next?',
    closingLead: 'Pick your starting point. Explore the demo, read the source, make it yours.',
    stats: [
      ['04', 'independent products'],
      ['02', 'released products'],
      ['03', 'website languages'],
    ],
  },
  ui: {
    demo: 'Interactive demo',
    demoNote: 'Browser demonstration · sample data',
    try: 'Try it',
    features: 'Why it matters',
    workflow: 'How it works',
    start: 'Get started',
    details: 'Technical details',
    requirements: 'Before you start',
    source: 'View source on GitHub',
    readDocs: 'Read documentation',
    copy: 'Copy command',
    copied: 'Copied',
    copyFailed: 'Could not copy. Select the command to copy it manually.',
    code: 'Code',
    privacy: 'Privacy',
    terms: 'Terms',
    back: 'Back to the ecosystem',
    notFound: 'This path leads somewhere new.',
    notFoundLead: 'The page could not be found. Choose a product or return to the ecosystem.',
    licence: 'Licence',
    undecided: 'Not chosen yet · all rights reserved',
    version: 'Version',
    allProducts: 'All products',
    updated: 'Updated 4 December 2026',
    openSource: 'Inspect the source',
    sample: 'Sample',
    live: 'Explore',
    viewCode: 'Show code',
    hideCode: 'Hide code',
    support: 'Support and issues',
  },
  demos: {
    chartTitle: 'One dataset. A different perspective.',
    chartLead: 'Change the chart, keep the data. These charts are rendered by JAFARI Charts.',
    line: 'Line',
    area: 'Area',
    bar: 'Bars',
    period: 'Data points',
    requests: 'Requests',
    point: 'Selected point',
    chartHelp: 'Hover or use the chart’s keyboard controls to inspect the data.',
    data: 'View sample data',
    storageTitle: 'From a file to verified blocks.',
    storageLead: 'Follow an illustrated object write. No file leaves your browser.',
    chooseFile: 'Choose a file',
    localFile: 'Selected file',
    run: 'Run demonstration',
    reset: 'Reset',
    stages: ['Split', 'Hash', 'Write', 'Verify'],
    done: 'Demonstration complete',
    fileNote:
      'Only the file name and size are read. This demo does not hash, upload or persist your file.',
    nanoTitle: 'Take the shortest useful path.',
    nanoLead: 'Choose a sample request and follow its illustrated route through the engine.',
    examples: ['What is 17% of 2450?', 'Recall a stored fact', 'Draft a short explanation'],
    pipeline: ['Cache', 'Algorithms', 'Specialists', 'Knowledge', 'Compact model'],
    runQuery: 'Trace the request',
    answer: 'Example result',
    route: 'Selected path',
    nanoNote:
      'Illustrated routing, not a running AI engine. The arithmetic example is calculated in your browser; other results are sample text.',
    terminalTitle: 'Your next connection, in focus.',
    terminalLead: 'Explore a sample workflow without connecting to a real server.',
    terminalSteps: ['Connect', 'Run command', 'View metrics', 'Transfer file'],
    terminalNote:
      'Simulated session. Labels are translated for this preview: the app interface is in Russian today. No SSH connection or real command is executed.',
    terminalStatus: 'Demo environment',
    complete: 'Complete',
    replay: 'Replay',
    idle: 'Ready',
    busy: 'Running',
  },
  about: {
    title: 'Software with a point of view.',
    lead: 'Make complex systems easier to understand, operate and build on.',
    authorTitle: 'Behind JAFARI',
    author: 'Mehman Jafari',
    body: 'JAFARI is a family of four independently developed tools: a React chart library, object storage, a local AI engine and an infrastructure terminal. Their source lives in separate repositories under startupjafari.',
    approach: 'A shared approach, not a single release train.',
    approachBody:
      'Each product ships at its own pace. The shared foundation is the brand, the design language and an engineering practice that values clarity, control and verifiable claims.',
    facts: 'The ecosystem today',
    contact: 'Start a conversation',
    contactBody:
      'For a bug, feature request or technical question, open an issue in the relevant product repository.',
  },
  engineering: {
    title: 'Details are the difference.',
    lead: 'Clear interfaces, explicit limits and evidence you can inspect.',
    principles: [
      [
        'Performance with context',
        'A number is useful when you know the machine, workload and build behind it.',
      ],
      [
        'Reliability by construction',
        'Typed interfaces, explicit states and checks at system boundaries.',
      ],
      [
        'Accessibility as a feature',
        'Keyboard access, clear focus, readable contrast and reduced-motion alternatives.',
      ],
      [
        'Simple where it counts',
        'Keep the first task straightforward. Make deeper controls available when needed.',
      ],
    ],
    evidence: 'Evidence, with its conditions.',
    evidenceLead:
      'Recorded project measurements, not a benchmark of this website or a comparison with competitors. Follow the source for full methodology.',
    benchmarks: [
      ['37.6 KB', 'Charts line-chart consumer build', 'Minified + gzip; React external.'],
      ['214 ms', 'Terminal: 30 concurrent SSH logins', '2026-11-30 · WSL2 · i5-12400 · 4 vCPU.'],
      [
        'Linux x86_64',
        'Nano verified environment',
        'CPU path tested; GPU, Windows, macOS and ARM remain unverified.',
      ],
    ],
  },
  docs: {
    title: 'From curiosity to your first run.',
    lead: 'Choose a product and a task. Commands, API references and troubleshooting live with the source.',
    install: 'Installation',
    first: 'First example',
    api: 'API and architecture',
    troubleshoot: 'Troubleshooting and issues',
    external: 'Opens on GitHub',
    sourceLanguage:
      'This website is available in three languages. Upstream repository documentation is maintained separately and may be in English.',
    choose: 'Choose your starting point',
  },
  legal: {
    privacyTitle: 'Your privacy, plainly.',
    privacyLead: 'What this website stores and what its demonstrations do.',
    privacy: [
      [
        'Scope',
        'This policy covers the JAFARI ecosystem website, not the products you run yourself. Access to a privately hosted copy may require authentication managed by the hosting platform.',
      ],
      [
        'Local preferences',
        'The website stores your chosen language and appearance in browser local storage. These values are not sent to a JAFARI account. Clear site data in your browser to remove them.',
      ],
      [
        'Interactive demonstrations',
        'Charts use sample data. The storage demo reads only a selected file’s name and size. No file content is uploaded or persisted. Nano and Terminal demonstrations do not contact a model or server.',
      ],
      [
        'Hosting and external links',
        'The hosting provider may process standard request and authentication data to serve this website. GitHub and npm links open their own services with their own privacy policies.',
      ],
      [
        'Website tracking',
        'This implementation adds no advertising, analytics or session recording. Fonts and interface assets are served with the site.',
      ],
      [
        'Contact',
        'For a website privacy question, open an issue in startupjafari/jafari-ecosystem. Do not include credentials or personal files.',
      ],
    ],
    termsTitle: 'Terms, without the maze.',
    termsLead: 'The website introduces the products. Each repository defines its software licence.',
    terms: [
      [
        'Use of the website',
        'You may browse these pages and use the illustrative demos. Demo output and sample metrics are not a production service or a guarantee of performance.',
      ],
      [
        'Software licences',
        'Charts is MIT licensed. Storage is Apache-2.0 licensed. Nano and Terminal do not yet have a chosen licence; all rights are reserved. Read the current repository before using its code.',
      ],
      [
        'Release stages',
        'Charts v0.1.0 and Storage v0.2.0 are released. Nano v0.1.0-dev is in development. Terminal v0.1.0 is a pre-release without published installers.',
      ],
      [
        'Examples and responsibility',
        'Read installation requirements and security guidance in the product repository before running commands. The website demos do not deploy or administer infrastructure.',
      ],
      [
        'Third-party services',
        'External documentation, packages and hosting operate under their respective terms.',
      ],
      [
        'Updates and questions',
        'Product availability and documentation can change. The repositories are the source of truth. Report website issues in startupjafari/jafari-ecosystem.',
      ],
    ],
  },
  products: {
    charts: {
      category: 'Data visualization',
      headline: 'Give your data a clear voice.',
      summary:
        'A self-contained React chart library. Its own math core, SVG and Canvas renderers, and accessibility built in.',
      stage: 'Released',
      availability: 'v0.1.0 on npm · React 18.2+ · TypeScript',
      features: [
        [
          '20 chart types',
          'From a single series to dashboards, distributions and financial views.',
        ],
        [
          'Consistent interaction',
          'Tooltips, legends, keyboard navigation and synchronized charts.',
        ],
        [
          'Made for your stack',
          'Typed React components, SVG and Canvas, with no third-party chart library.',
        ],
      ],
      steps: [
        ['Bring your data', 'Pass your rows and choose the keys you want to visualize.'],
        ['Choose your perspective', 'Select a chart type and tune its series, axes and theme.'],
        ['Keep the context', 'Inspect values with the pointer or keyboard.'],
      ],
      requirements:
        'Requires React 18.2 or newer. The package is MIT licensed. Demo values are generated sample data.',
      start: 'Install the package, then follow the first example in the README.',
    },
    storage: {
      category: 'Object storage',
      headline: 'Your data. On your terms.',
      summary:
        'S3-compatible object storage written in Rust. Run it on your own infrastructure, with control over every object.',
      stage: 'Released',
      availability: 'v0.2.0 · Linux · Docker · Kubernetes',
      features: [
        [
          'Fits your S3 workflow',
          'Use familiar clients including AWS CLI, rclone and MinIO client. Check the documented compatibility limits.',
        ],
        ['An intentional write path', 'BLAKE3, fsync, atomic rename and verification on read.'],
        ['More than a bucket', 'Versioning, intents, search and an operator console.'],
      ],
      steps: [
        ['Create a bucket', 'Choose where your objects belong and configure access.'],
        ['Write an object', 'The engine processes the object through its documented write path.'],
        ['Read with confidence', 'Verification checks the stored content on read.'],
      ],
      requirements:
        'Self-hosted software. Follow the repository’s deployment, credentials and network-exposure guidance. Some S3 operations have documented limits.',
      start: 'Choose Docker, Helm, a Linux archive or a source build in the installation guide.',
    },
    nano: {
      category: 'Local AI engine',
      headline: 'Small footprint. Useful intelligence.',
      summary:
        'A CPU-first local engine that tries algorithms, specialists and knowledge before escalating to compact models.',
      stage: 'In development',
      availability: 'v0.1.0-dev · verified on Linux x86_64 CPU',
      features: [
        ['Choose the useful path', 'Try a cheaper deterministic answer before invoking a model.'],
        ['Respect the machine', 'Device profiles and RAM budgets guide local execution.'],
        ['Integrate your way', 'CLI, HTTP API and SDKs; an OpenAI-compatible API surface.'],
      ],
      steps: [
        ['Receive a request', 'Normalize the request and check for an exact cached answer.'],
        [
          'Try a cheaper route',
          'Use algorithms, specialists or local knowledge where appropriate.',
        ],
        ['Escalate when needed', 'Use a compact model when the earlier routes cannot answer.'],
      ],
      requirements:
        'Not production-ready. No release, installer or Docker image. GPU, Windows, macOS and ARM are not verified. Licence not chosen.',
      start:
        'Build from source on Linux x86_64. Model-backed requests also need the documented llama.cpp runtime and a registered GGUF model.',
    },
    terminal: {
      category: 'Infrastructure & DevOps',
      headline: 'Every connection. One workspace.',
      summary:
        'Local terminals, SSH, SFTP and tunnels on one Rust core. A desktop workspace and CLI for your infrastructure.',
      stage: 'Pre-release',
      availability: 'v0.1.0 · desktop + CLI · source build',
      features: [
        ['Work in context', 'Sessions, tabs, splits and workspaces keep your tasks together.'],
        ['One connection, more tools', 'SFTP and tunnels use the connection you already opened.'],
        [
          'Local by design',
          'Configuration and data live on your machine. No product account required.',
        ],
      ],
      steps: [
        ['Choose a host', 'Select a server and inspect its connection details.'],
        ['Start a session', 'Use a local shell or connect over SSH.'],
        [
          'Keep tools nearby',
          'Watch agentless server metrics in the status bar, transfer files and manage tunnels.',
        ],
      ],
      requirements:
        'No published installers yet. Linux has automated tests; Windows and macOS have CI builds only. Builds are unsigned. Licence not chosen.',
      start:
        'Install the repository’s Rust, Node and platform dependencies, then run the desktop app from source.',
    },
  },
};
export const ru: Copy = {
  nav: {
    products: 'Продукты',
    engineering: 'Разработка',
    docs: 'Документация',
    about: 'О JAFARI',
    start: 'Выбрать продукт',
    menu: 'Открыть меню',
    close: 'Закрыть меню',
    language: 'Язык',
    theme: 'Оформление',
    light: 'Светлое',
    dark: 'Тёмное',
    system: 'Системное',
    skip: 'Перейти к содержимому',
    home: 'Главная JAFARI',
  },
  home: {
    eyebrow: 'Самостоятельные инструменты. Общие принципы.',
    headline: ['Создавайте смело.', 'Управляйте сами.'],
    lead: 'Визуализируйте данные. Храните их на своих условиях. Запускайте ИИ локально. Подключайтесь к инфраструктуре. Четыре инструмента с единым подходом к разработке.',
    explore: 'Открыть экосистему',
    manifesto: 'Ваш компьютер. Ваши данные. Ваша следующая идея.',
    productTitle: 'Четыре инструмента. Множество возможностей.',
    productLead:
      'Начните с задачи, которую хотите решить. У каждого продукта — своё назначение, репозиторий и цикл выпуска.',
    select: 'Выберите продукт для знакомства',
    detail: 'Подробнее о продукте',
    principleTitle: 'Доверие начинается с деталей.',
    principles: [
      [
        'Контроль остаётся у вас',
        'Локальное выполнение и собственная инфраструктура там, где это важно. Ясные интерфейсы и предсказуемое поведение.',
      ],
      [
        'Доказательства прежде обещаний',
        'У каждого статуса и измерения есть контекст. Исходный код доступен для изучения.',
      ],
      [
        'Продуманная общая основа',
        'Единый визуальный язык, доступные элементы управления и интерфейсы, которые не отвлекают от работы.',
      ],
    ],
    architecture: 'Самостоятельность заложена в основу.',
    architectureLead:
      'Один бренд и одна дизайн-система. Четыре независимых продукта. Интеграции между ними пока представлены примерами, а не готовыми сервисами платформы.',
    planned: 'Что дальше',
    plannedLead:
      'Общая учётная запись, единая документация и страница состояния запланированы. Эти сервисы пока недоступны.',
    aboutTitle: 'Сложные системы. Ясный подход.',
    aboutLead:
      'Автор — Мехман Джафари. JAFARI объединяет графики, хранилище, локальный ИИ и инструменты инфраструктуры общим подходом к программному обеспечению.',
    closing: 'Что вы создадите дальше?',
    closingLead:
      'Выберите отправную точку. Изучите демо, откройте исходный код и начните свой проект.',
    stats: [
      ['04', 'независимых продукта'],
      ['02', 'выпущенных продукта'],
      ['03', 'языка сайта'],
    ],
  },
  ui: {
    demo: 'Интерактивное демо',
    demoNote: 'Демонстрация в браузере · пример данных',
    try: 'Попробовать',
    features: 'Что это даёт',
    workflow: 'Как это работает',
    start: 'Начать работу',
    details: 'Технические подробности',
    requirements: 'Перед началом',
    source: 'Исходный код на GitHub',
    readDocs: 'Открыть документацию',
    copy: 'Копировать команду',
    copied: 'Скопировано',
    copyFailed: 'Не удалось скопировать. Выделите команду и скопируйте вручную.',
    code: 'Код',
    privacy: 'Конфиденциальность',
    terms: 'Условия',
    back: 'Вернуться к экосистеме',
    notFound: 'Здесь начинается новый путь.',
    notFoundLead: 'Страница не найдена. Выберите продукт или вернитесь к экосистеме.',
    licence: 'Лицензия',
    undecided: 'Пока не выбрана · все права защищены',
    version: 'Версия',
    allProducts: 'Все продукты',
    updated: 'Обновлено 4 декабря 2026 года',
    openSource: 'Изучить исходный код',
    sample: 'Пример',
    live: 'Изучить',
    viewCode: 'Показать код',
    hideCode: 'Скрыть код',
    support: 'Поддержка и задачи',
  },
  demos: {
    chartTitle: 'Одни данные. Другой взгляд.',
    chartLead: 'Меняйте тип графика, сохраняя данные. Графики построены библиотекой JAFARI Charts.',
    line: 'Линия',
    area: 'Область',
    bar: 'Столбцы',
    period: 'Точек данных',
    requests: 'Запросы',
    point: 'Выбранная точка',
    chartHelp: 'Наведите указатель или используйте клавиатуру для изучения данных графика.',
    data: 'Таблица примера данных',
    storageTitle: 'От файла до проверенных блоков.',
    storageLead: 'Проследите за иллюстрацией записи объекта. Файл остаётся в вашем браузере.',
    chooseFile: 'Выбрать файл',
    localFile: 'Выбранный файл',
    run: 'Запустить демонстрацию',
    reset: 'Сбросить',
    stages: ['Разбиение', 'Хеширование', 'Запись', 'Проверка'],
    done: 'Демонстрация завершена',
    fileNote:
      'Читаются только имя и размер файла. Демо не хеширует, не загружает и не сохраняет ваш файл.',
    nanoTitle: 'Кратчайший полезный путь.',
    nanoLead: 'Выберите пример запроса и проследите за его маршрутом через этапы движка.',
    examples: [
      'Сколько будет 17% от 2450?',
      'Вспомнить сохранённый факт',
      'Составить короткое объяснение',
    ],
    pipeline: ['Кеш', 'Алгоритмы', 'Специалисты', 'Знания', 'Компактная модель'],
    runQuery: 'Проследить запрос',
    answer: 'Пример результата',
    route: 'Выбранный путь',
    nanoNote:
      'Иллюстрация маршрутизации без запуска ИИ. Арифметический пример вычисляется в браузере; остальные ответы — образцы текста.',
    terminalTitle: 'Следующее подключение — в фокусе.',
    terminalLead: 'Изучите пример рабочего процесса без подключения к реальному серверу.',
    terminalSteps: ['Подключение', 'Команда', 'Метрики', 'Передача файла'],
    terminalNote:
      'Смоделированная сессия; подписи упрощены для превью, интерфейс приложения — на русском. SSH-подключение не создаётся, реальные команды не выполняются.',
    terminalStatus: 'Демонстрационная среда',
    complete: 'Завершено',
    replay: 'Повторить',
    idle: 'Готово',
    busy: 'Выполняется',
  },
  about: {
    title: 'Программы с собственным подходом.',
    lead: 'Делать сложные системы понятнее, удобнее в работе и доступнее для развития.',
    authorTitle: 'Кто стоит за JAFARI',
    author: 'Мехман Джафари',
    body: 'JAFARI — семейство четырёх самостоятельно разрабатываемых инструментов: библиотеки графиков для React, объектного хранилища, движка локального ИИ и терминала для инфраструктуры. Исходный код находится в отдельных репозиториях startupjafari.',
    approach: 'Общие принципы. Самостоятельные выпуски.',
    approachBody:
      'Каждый продукт развивается в своём темпе. Общая основа — бренд, визуальный язык и инженерная практика, в которой важны ясность, контроль и проверяемые утверждения.',
    facts: 'Экосистема сегодня',
    contact: 'Начать разговор',
    contactBody:
      'Если вы нашли ошибку, предлагаете возможность или задаёте технический вопрос, создайте задачу в репозитории соответствующего продукта.',
  },
  engineering: {
    title: 'Разница — в деталях.',
    lead: 'Понятные интерфейсы, обозначенные ограничения и доказательства, которые можно проверить.',
    principles: [
      [
        'Производительность в контексте',
        'Число полезно, когда известны компьютер, нагрузка и сборка, на которых оно получено.',
      ],
      [
        'Надёжность в основе',
        'Типизированные интерфейсы, явные состояния и проверки на границах систем.',
      ],
      [
        'Доступность как возможность',
        'Клавиатурное управление, заметный фокус, читаемый контраст и варианты с уменьшенным движением.',
      ],
      [
        'Простота в главном',
        'Первая задача должна решаться понятно. Дополнительные настройки доступны, когда они нужны.',
      ],
    ],
    evidence: 'Измерения и их условия.',
    evidenceLead:
      'Результаты из отчётов проектов. Это не замеры сайта и не сравнение с конкурентами. Полная методика — в исходных материалах.',
    benchmarks: [
      [
        '37,6 КБ',
        'Charts: сборка с линейным графиком',
        'Минификация + gzip; React вынесен отдельно.',
      ],
      [
        '214 мс',
        'Terminal: 30 параллельных входов по SSH',
        '30.11.2026 · WSL2 · i5-12400 · 4 виртуальных ядра.',
      ],
      [
        'Linux x86_64',
        'Проверенная среда Nano',
        'Проверен путь на CPU; GPU, Windows, macOS и ARM не проверены.',
      ],
    ],
  },
  docs: {
    title: 'От интереса до первого запуска.',
    lead: 'Выберите продукт и задачу. Команды, справочники API и решения проблем находятся рядом с исходным кодом.',
    install: 'Установка',
    first: 'Первый пример',
    api: 'API и архитектура',
    troubleshoot: 'Решение проблем и задачи',
    external: 'Откроется на GitHub',
    sourceLanguage:
      'Этот сайт доступен на трёх языках. Документация в исходных репозиториях ведётся отдельно и может быть на английском.',
    choose: 'Выберите отправную точку',
  },
  legal: {
    privacyTitle: 'О конфиденциальности — прямо.',
    privacyLead: 'Что хранит этот сайт и как работают его демонстрации.',
    privacy: [
      [
        'Область действия',
        'Политика относится к сайту экосистемы JAFARI, а не к продуктам, которые вы запускаете самостоятельно. Для доступа к закрытой копии сайта платформа размещения может требовать авторизацию.',
      ],
      [
        'Локальные настройки',
        'Сайт сохраняет выбранные язык и оформление в локальном хранилище браузера. Они не отправляются в учётную запись JAFARI. Чтобы удалить их, очистите данные сайта в браузере.',
      ],
      [
        'Интерактивные демонстрации',
        'В графиках используются примеры данных. Демо хранилища читает только имя и размер выбранного файла. Содержимое файла не загружается и не сохраняется. Демо Nano и Terminal не обращаются к модели или серверу.',
      ],
      [
        'Размещение и внешние ссылки',
        'Провайдер размещения может обрабатывать стандартные данные запросов и авторизации для работы сайта. Ссылки на GitHub и npm ведут на сервисы с собственными политиками конфиденциальности.',
      ],
      [
        'Отслеживание на сайте',
        'Эта реализация не добавляет рекламу, аналитику или запись сессий. Шрифты и ресурсы интерфейса размещены вместе с сайтом.',
      ],
      [
        'Связь',
        'Вопросы о конфиденциальности сайта можно задать в задачах startupjafari/jafari-ecosystem. Не прикладывайте учётные данные или личные файлы.',
      ],
    ],
    termsTitle: 'Условия без лишней сложности.',
    termsLead: 'Сайт знакомит с продуктами. Лицензия каждого продукта указана в его репозитории.',
    terms: [
      [
        'Использование сайта',
        'Вы можете просматривать страницы и пользоваться иллюстративными демо. Их результаты и примерные метрики не являются производственным сервисом или гарантией производительности.',
      ],
      [
        'Лицензии программ',
        'Charts распространяется по MIT, Storage — по Apache-2.0. Для Nano и Terminal лицензии пока не выбраны; все права защищены. Перед использованием кода прочитайте актуальные условия репозитория.',
      ],
      [
        'Стадии выпуска',
        'Charts v0.1.0 и Storage v0.2.0 выпущены. Nano v0.1.0-dev находится в разработке. Terminal v0.1.0 — предварительная версия без опубликованных установщиков.',
      ],
      [
        'Примеры и ответственность',
        'Перед запуском команд изучите требования и рекомендации по безопасности в репозитории продукта. Демо сайта не развёртывают и не администрируют инфраструктуру.',
      ],
      [
        'Сторонние сервисы',
        'Внешняя документация, пакеты и размещение работают на собственных условиях.',
      ],
      [
        'Обновления и вопросы',
        'Доступность продуктов и документация могут меняться. Источник актуальной информации — репозитории. Ошибки сайта сообщайте в startupjafari/jafari-ecosystem.',
      ],
    ],
  },
  products: {
    charts: {
      category: 'Визуализация данных',
      headline: 'Дайте данным ясный голос.',
      summary:
        'Самостоятельная библиотека графиков для React. Собственное математическое ядро, отрисовка SVG и Canvas и встроенная доступность.',
      stage: 'Выпущен',
      availability: 'v0.1.0 на npm · React 18.2+ · TypeScript',
      features: [
        [
          '20 типов графиков',
          'От отдельного ряда до панелей, распределений и финансовых представлений.',
        ],
        [
          'Единое взаимодействие',
          'Подсказки, легенды, управление клавиатурой и синхронизация графиков.',
        ],
        [
          'Для вашего стека',
          'Типизированные React-компоненты, SVG и Canvas без сторонней библиотеки графиков.',
        ],
      ],
      steps: [
        ['Подготовьте данные', 'Передайте строки данных и укажите нужные ключи.'],
        ['Выберите представление', 'Настройте тип графика, ряды, оси и оформление.'],
        ['Сохраняйте контекст', 'Изучайте значения указателем или клавиатурой.'],
      ],
      requirements:
        'Требуется React 18.2 или новее. Лицензия пакета — MIT. В демо используются сгенерированные примеры данных.',
      start: 'Установите пакет и следуйте первому примеру в README.',
    },
    storage: {
      category: 'Объектное хранилище',
      headline: 'Ваши данные. Ваши условия.',
      summary:
        'S3-совместимое объектное хранилище на Rust. Работает на вашей инфраструктуре и даёт контроль над каждым объектом.',
      stage: 'Выпущен',
      availability: 'v0.2.0 · Linux · Docker · Kubernetes',
      features: [
        [
          'Привычный процесс S3',
          'Работайте с AWS CLI, rclone и клиентом MinIO. Учитывайте описанные ограничения совместимости.',
        ],
        ['Продуманная запись', 'BLAKE3, fsync, атомарное переименование и проверка при чтении.'],
        ['Больше, чем бакет', 'Версии объектов, сценарии обработки, поиск и консоль оператора.'],
      ],
      steps: [
        ['Создайте бакет', 'Выберите место для объектов и настройте доступ.'],
        ['Запишите объект', 'Движок проведёт объект по документированному пути записи.'],
        ['Читайте с проверкой', 'При чтении проверяется сохранённое содержимое.'],
      ],
      requirements:
        'Самостоятельное размещение. Соблюдайте инструкции репозитория по развёртыванию, ключам и сетевому доступу. Для некоторых операций S3 есть ограничения.',
      start:
        'Выберите Docker, Helm, архив Linux или сборку из исходного кода в руководстве по установке.',
    },
    nano: {
      category: 'Движок локального ИИ',
      headline: 'Меньше ресурсов. Больше пользы.',
      summary:
        'Локальный движок с приоритетом CPU. Пробует алгоритмы, специалистов и знания до перехода к компактным моделям.',
      stage: 'В разработке',
      availability: 'v0.1.0-dev · проверен на Linux x86_64 CPU',
      features: [
        [
          'Полезный путь',
          'Сначала попробуйте более дешёвый детерминированный ответ, затем — модель.',
        ],
        [
          'С учётом компьютера',
          'Профили устройств и лимиты памяти направляют локальное выполнение.',
        ],
        ['Ваш способ интеграции', 'CLI, HTTP API и SDK; интерфейс API, совместимый с OpenAI.'],
      ],
      steps: [
        ['Примите запрос', 'Нормализуйте запрос и проверьте точный ответ в кеше.'],
        [
          'Попробуйте простой путь',
          'Используйте алгоритмы, специалистов или локальные знания по ситуации.',
        ],
        [
          'Повысьте сложность при необходимости',
          'Обратитесь к компактной модели, если предыдущие пути не дали ответа.',
        ],
      ],
      requirements:
        'Не готов к промышленной эксплуатации. Нет релиза, установщика или Docker-образа. GPU, Windows, macOS и ARM не проверены. Лицензия не выбрана.',
      start:
        'Соберите из исходного кода на Linux x86_64. Для запросов к модели также нужны описанный runtime llama.cpp и зарегистрированная модель GGUF.',
    },
    terminal: {
      category: 'Инфраструктура и DevOps',
      headline: 'Все подключения. Одно рабочее место.',
      summary:
        'Локальные терминалы, SSH, SFTP и туннели на едином ядре Rust. Настольное приложение и CLI для вашей инфраструктуры.',
      stage: 'Предварительная версия',
      availability: 'v0.1.0 · приложение + CLI · сборка из исходников',
      features: [
        [
          'Работа в контексте',
          'Сессии, вкладки, разделённые окна и рабочие пространства объединяют ваши задачи.',
        ],
        [
          'Одно подключение — больше инструментов',
          'SFTP и туннели используют уже открытое соединение.',
        ],
        [
          'Локальная основа',
          'Настройки и данные находятся на вашем компьютере. Учётная запись продукта не нужна.',
        ],
      ],
      steps: [
        ['Выберите сервер', 'Откройте сервер и проверьте параметры соединения.'],
        ['Начните сессию', 'Используйте локальную оболочку или подключитесь по SSH.'],
        [
          'Держите инструменты рядом',
          'Следите за метриками сервера без агента в строке состояния, передавайте файлы и управляйте туннелями.',
        ],
      ],
      requirements:
        'Опубликованных установщиков пока нет. Для Linux есть автотесты; для Windows и macOS — только сборки CI. Сборки не подписаны. Лицензия не выбрана.',
      start:
        'Установите зависимости Rust, Node и вашей платформы по инструкции репозитория, затем запустите приложение из исходного кода.',
    },
  },
};
export const kz: Copy = {
  nav: {
    products: 'Өнімдер',
    engineering: 'Әзірлеу',
    docs: 'Құжаттама',
    about: 'JAFARI туралы',
    start: 'Өнімді таңдау',
    menu: 'Мәзірді ашу',
    close: 'Мәзірді жабу',
    language: 'Тіл',
    theme: 'Безендіру',
    light: 'Ашық',
    dark: 'Қараңғы',
    system: 'Жүйелік',
    skip: 'Мазмұнға өту',
    home: 'JAFARI басты беті',
  },
  home: {
    eyebrow: 'Дербес құралдар. Ортақ қағидалар.',
    headline: ['Батыл жасаңыз.', 'Басқару өзіңізде.'],
    lead: 'Деректерді көрнекі көрсетіңіз. Өз шарттарыңызбен сақтаңыз. Жасанды интеллектіні жергілікті іске қосыңыз. Инфрақұрылымға қосылыңыз. Бір инженерлік ұстанымға негізделген төрт құрал.',
    explore: 'Экожүйені ашу',
    manifesto: 'Өз компьютеріңіз. Өз деректеріңіз. Келесі идеяңыз.',
    productTitle: 'Төрт құрал. Сан алуан мүмкіндік.',
    productLead:
      'Шешкіңіз келетін міндеттен бастаңыз. Әр өнімнің өз мақсаты, репозиторийі және шығарылым кестесі бар.',
    select: 'Танысу үшін өнімді таңдаңыз',
    detail: 'Өнім туралы толығырақ',
    principleTitle: 'Сенім ұсақ-түйектен басталады.',
    principles: [
      [
        'Басқару өзіңізде қалады',
        'Қажет жерде жергілікті орындау және өз инфрақұрылымыңызда орналастыру. Түсінікті интерфейстер мен болжамды жұмыс.',
      ],
      [
        'Уәдеден бұрын дәлел',
        'Әр мәртебе мен өлшемнің мәнмәтіні бар. Бастапқы кодты өзіңіз зерттей аласыз.',
      ],
      [
        'Ойластырылған ортақ негіз',
        'Біртұтас көрнекі тіл, қолжетімді басқару элементтері және жұмысқа кедергі келтірмейтін интерфейстер.',
      ],
    ],
    architecture: 'Дербестік — негізгі қағида.',
    architectureLead:
      'Бір бренд пен бір дизайн жүйесі. Төрт дербес өнім. Өнімдер арасындағы интеграциялар әзірге дайын платформа қызметтері емес, мысалдар түрінде берілген.',
    planned: 'Алда не бар',
    plannedLead:
      'Ортақ тіркелгі, бірыңғай құжаттама және күй беті жоспарланған. Бұл қызметтер әзірге қолжетімсіз.',
    aboutTitle: 'Күрделі жүйелер. Айқын ұстаным.',
    aboutLead:
      'Авторы — Мехман Джафари. JAFARI графиктерді, сақтау жүйесін, жергілікті жасанды интеллектіні және инфрақұрылым құралдарын ортақ әзірлеу ұстанымымен біріктіреді.',
    closing: 'Келесі не жасайсыз?',
    closingLead:
      'Бастау нүктесін таңдаңыз. Демоны зерттеңіз, бастапқы кодты қарап, өз жобаңызды бастаңыз.',
    stats: [
      ['04', 'дербес өнім'],
      ['02', 'шығарылған өнім'],
      ['03', 'сайт тілі'],
    ],
  },
  ui: {
    demo: 'Интерактивті демо',
    demoNote: 'Браузердегі көрсетілім · үлгі деректер',
    try: 'Байқап көру',
    features: 'Қандай пайдасы бар',
    workflow: 'Қалай жұмыс істейді',
    start: 'Жұмысты бастау',
    details: 'Техникалық мәліметтер',
    requirements: 'Бастамас бұрын',
    source: 'GitHub-тағы бастапқы код',
    readDocs: 'Құжаттаманы ашу',
    copy: 'Команданы көшіру',
    copied: 'Көшірілді',
    copyFailed: 'Көшіру мүмкін болмады. Команданы белгілеп, қолмен көшіріңіз.',
    code: 'Код',
    privacy: 'Құпиялық',
    terms: 'Шарттар',
    back: 'Экожүйеге оралу',
    notFound: 'Жаңа жол осы жерден басталады.',
    notFoundLead: 'Бет табылмады. Өнімді таңдаңыз немесе экожүйеге оралыңыз.',
    licence: 'Лицензия',
    undecided: 'Әзірге таңдалмаған · барлық құқықтар қорғалған',
    version: 'Нұсқа',
    allProducts: 'Барлық өнімдер',
    updated: '2026 жылғы 4 желтоқсанда жаңартылды',
    openSource: 'Бастапқы кодты зерттеу',
    sample: 'Үлгі',
    live: 'Зерттеу',
    viewCode: 'Кодты көрсету',
    hideCode: 'Кодты жасыру',
    support: 'Қолдау және мәселелер',
  },
  demos: {
    chartTitle: 'Бір дерек. Басқа көзқарас.',
    chartLead:
      'Деректерді сақтай отырып, график түрін өзгертіңіз. Графиктер JAFARI Charts кітапханасымен салынған.',
    line: 'Сызық',
    area: 'Аймақ',
    bar: 'Бағандар',
    period: 'Дерек нүктелері',
    requests: 'Сұраулар',
    point: 'Таңдалған нүкте',
    chartHelp: 'Деректерді зерттеу үшін меңзерді немесе графиктің пернетақта басқаруын қолданыңыз.',
    data: 'Үлгі деректер кестесі',
    storageTitle: 'Файлдан тексерілген блоктарға дейін.',
    storageLead: 'Нысанды жазу барысының көрнекі үлгісін қараңыз. Файл браузеріңізден шықпайды.',
    chooseFile: 'Файлды таңдау',
    localFile: 'Таңдалған файл',
    run: 'Көрсетілімді бастау',
    reset: 'Қалпына келтіру',
    stages: ['Бөлу', 'Хештеу', 'Жазу', 'Тексеру'],
    done: 'Көрсетілім аяқталды',
    fileNote:
      'Тек файлдың атауы мен өлшемі оқылады. Демо файлыңызды хештемейді, жүктемейді және сақтамайды.',
    nanoTitle: 'Ең қысқа пайдалы жол.',
    nanoLead: 'Сұрау үлгісін таңдап, оның қозғалтқыш кезеңдерінен өту жолын бақылаңыз.',
    examples: [
      '2450 санының 17%-ы қанша?',
      'Сақталған деректі еске түсіру',
      'Қысқаша түсіндірме құрастыру',
    ],
    pipeline: ['Кэш', 'Алгоритмдер', 'Мамандар', 'Білім', 'Ықшам модель'],
    runQuery: 'Сұрау жолын бақылау',
    answer: 'Нәтиже үлгісі',
    route: 'Таңдалған жол',
    nanoNote:
      'Жасанды интеллектіні іске қоспайтын бағыттау үлгісі. Арифметикалық мысал браузерде есептеледі, қалған жауаптар — мәтін үлгілері.',
    terminalTitle: 'Келесі қосылым — назарда.',
    terminalLead: 'Нақты серверге қосылмай, жұмыс барысының үлгісін зерттеңіз.',
    terminalSteps: ['Қосылу', 'Команда', 'Көрсеткіштер', 'Файлды жіберу'],
    terminalNote:
      'Үлгіленген сессия. Белгілер осы көрсетілім үшін аударылған: қолданба интерфейсі әзірге тек орыс тілінде. SSH қосылымы орнатылмайды, нақты командалар орындалмайды.',
    terminalStatus: 'Көрсетілім ортасы',
    complete: 'Аяқталды',
    replay: 'Қайталау',
    idle: 'Дайын',
    busy: 'Орындалуда',
  },
  about: {
    title: 'Өзіндік ұстанымы бар бағдарламалар.',
    lead: 'Күрделі жүйелерді түсінуді, пайдалануды және дамытуды жеңілдету.',
    authorTitle: 'JAFARI авторы',
    author: 'Мехман Джафари',
    body: 'JAFARI — дербес әзірленетін төрт құралдан тұратын отбасы: React графиктер кітапханасы, нысандық сақтау жүйесі, жергілікті жасанды интеллект қозғалтқышы және инфрақұрылым терминалы. Бастапқы код startupjafari ұйымының жеке репозиторийлерінде орналасқан.',
    approach: 'Ортақ қағидалар. Дербес шығарылымдар.',
    approachBody:
      'Әр өнім өз қарқынымен дамиды. Ортақ негізі — бренд, көрнекі тіл және айқындықты, басқаруды, тексеруге болатын мәлімдемелерді бағалайтын инженерлік тәжірибе.',
    facts: 'Бүгінгі экожүйе',
    contact: 'Әңгіме бастау',
    contactBody:
      'Қате тапсаңыз, жаңа мүмкіндік ұсынсаңыз немесе техникалық сұрағыңыз болса, тиісті өнімнің репозиторийінде мәселе ашыңыз.',
  },
  engineering: {
    title: 'Айырмашылық — егжей-тегжейде.',
    lead: 'Түсінікті интерфейстер, айқын шектеулер және тексеруге болатын дәлелдер.',
    principles: [
      [
        'Мәнмәтіні бар өнімділік',
        'Өлшем алынған компьютер, жүктеме және жинақ белгілі болғанда ғана сан пайдалы.',
      ],
      [
        'Негізге салынған сенімділік',
        'Типтелген интерфейстер, нақты күйлер және жүйе шекараларындағы тексерулер.',
      ],
      [
        'Қолжетімділік — мүмкіндік',
        'Пернетақтамен басқару, айқын фокус, оқуға ыңғайлы контраст және қозғалысты азайту нұсқалары.',
      ],
      [
        'Басты міндеттегі қарапайымдық',
        'Алғашқы міндет түсінікті шешілуі керек. Тереңірек баптаулар қажет кезде қолжетімді.',
      ],
    ],
    evidence: 'Өлшемдер және олардың шарттары.',
    evidenceLead:
      'Жоба есептеріндегі нәтижелер. Бұл сайттың өлшемдері немесе бәсекелестермен салыстыру емес. Толық әдістеме бастапқы материалдарда берілген.',
    benchmarks: [
      ['37,6 КБ', 'Charts: сызықтық графигі бар жинақ', 'Шағындату + gzip; React бөлек алынған.'],
      [
        '214 мс',
        'Terminal: SSH арқылы 30 қатар кіру',
        '30.11.2026 · WSL2 · i5-12400 · 4 виртуалды ядро.',
      ],
      [
        'Linux x86_64',
        'Nano тексерілген ортасы',
        'CPU жолы тексерілген; GPU, Windows, macOS және ARM тексерілмеген.',
      ],
    ],
  },
  docs: {
    title: 'Қызығушылықтан алғашқы іске қосуға дейін.',
    lead: 'Өнім мен міндетті таңдаңыз. Командалар, API анықтамалары және ақауларды шешу жолдары бастапқы кодпен бірге сақталады.',
    install: 'Орнату',
    first: 'Алғашқы мысал',
    api: 'API және архитектура',
    troubleshoot: 'Ақауларды шешу және мәселелер',
    external: 'GitHub-та ашылады',
    sourceLanguage:
      'Бұл сайт үш тілде қолжетімді. Бастапқы репозиторийлердегі құжаттама бөлек жүргізіледі және ағылшын тілінде болуы мүмкін.',
    choose: 'Бастау нүктесін таңдаңыз',
  },
  legal: {
    privacyTitle: 'Құпиялық туралы ашық.',
    privacyLead: 'Бұл сайт не сақтайды және оның көрсетілімдері қалай жұмыс істейді.',
    privacy: [
      [
        'Қолданылу аясы',
        'Бұл саясат өзіңіз іске қосатын өнімдерге емес, JAFARI экожүйесінің сайтына қатысты. Сайттың жабық көшірмесіне кіру үшін орналастыру платформасы авторизацияны талап етуі мүмкін.',
      ],
      [
        'Жергілікті баптаулар',
        'Сайт таңдалған тіл мен безендіруді браузердің жергілікті қоймасында сақтайды. Бұл мәндер JAFARI тіркелгісіне жіберілмейді. Оларды жою үшін браузердегі сайт деректерін тазалаңыз.',
      ],
      [
        'Интерактивті көрсетілімдер',
        'Графиктерде үлгі деректер қолданылады. Сақтау демосы таңдалған файлдың атауы мен өлшемін ғана оқиды. Файл мазмұны жүктелмейді және сақталмайды. Nano және Terminal демолары модельге не серверге жүгінбейді.',
      ],
      [
        'Орналастыру және сыртқы сілтемелер',
        'Орналастыру провайдері сайтты ұсыну үшін стандартты сұрау және авторизация деректерін өңдеуі мүмкін. GitHub пен npm сілтемелері өз құпиялық саясаты бар қызметтерге апарады.',
      ],
      [
        'Сайттағы бақылау',
        'Бұл іске асыру жарнама, аналитика немесе сессия жазбасын қоспайды. Қаріптер мен интерфейс ресурстары сайтпен бірге орналастырылған.',
      ],
      [
        'Байланыс',
        'Сайттың құпиялығына қатысты сұрақты startupjafari/jafari-ecosystem репозиторийінде қоюға болады. Құпия деректер мен жеке файлдарды тіркемеңіз.',
      ],
    ],
    termsTitle: 'Артық күрделіліксіз шарттар.',
    termsLead:
      'Сайт өнімдермен таныстырады. Әр өнімнің лицензиясы оның репозиторийінде көрсетілген.',
    terms: [
      [
        'Сайтты пайдалану',
        'Беттерді қарап, көрнекі демоларды пайдалана аласыз. Демо нәтижелері мен үлгі көрсеткіштер өндірістік қызмет немесе өнімділік кепілдігі болып саналмайды.',
      ],
      [
        'Бағдарлама лицензиялары',
        'Charts — MIT, Storage — Apache-2.0 лицензиясымен таратылады. Nano мен Terminal лицензиялары әлі таңдалмаған; барлық құқықтар қорғалған. Кодты қолданар алдында репозиторийдің өзекті шарттарын оқыңыз.',
      ],
      [
        'Шығарылым кезеңдері',
        'Charts v0.1.0 және Storage v0.2.0 шығарылған. Nano v0.1.0-dev әзірленіп жатыр. Terminal v0.1.0 — жарияланған орнатқыштары жоқ алдын ала нұсқа.',
      ],
      [
        'Мысалдар және жауапкершілік',
        'Командаларды орындамас бұрын өнім репозиторийіндегі талаптар мен қауіпсіздік нұсқауларын оқыңыз. Сайт демолары инфрақұрылымды орналастырмайды және басқармайды.',
      ],
      [
        'Үшінші тарап қызметтері',
        'Сыртқы құжаттама, пакеттер және орналастыру қызметтері өз шарттарымен жұмыс істейді.',
      ],
      [
        'Жаңартулар және сұрақтар',
        'Өнімдердің қолжетімділігі мен құжаттама өзгеруі мүмкін. Өзекті ақпараттың көзі — репозиторийлер. Сайт қателерін startupjafari/jafari-ecosystem репозиторийіне хабарлаңыз.',
      ],
    ],
  },
  products: {
    charts: {
      category: 'Деректерді визуалдау',
      headline: 'Деректеріңізді анық көрсетіңіз.',
      summary:
        'React үшін дербес графиктер кітапханасы. Өз математикалық ядросы, SVG және Canvas арқылы көрсету және кіріктірілген қолжетімділік.',
      stage: 'Шығарылған',
      availability: 'npm-да v0.1.0 · React 18.2+ · TypeScript',
      features: [
        [
          'Графиктің 20 түрі',
          'Жеке қатардан бақылау панельдеріне, үлестірімдерге және қаржылық көріністерге дейін.',
        ],
        [
          'Бірізді әрекеттесу',
          'Қалқымалы кеңестер, шартты белгілер, пернетақтамен басқару және графиктерді синхрондау.',
        ],
        [
          'Сіздің технологияларыңыз үшін',
          'Типтелген React компоненттері, SVG және Canvas; бөгде графиктер кітапханасынсыз.',
        ],
      ],
      steps: [
        ['Деректерді дайындаңыз', 'Дерек жолдарын беріп, қажетті кілттерді көрсетіңіз.'],
        ['Көріністі таңдаңыз', 'График түрін, қатарларын, осьтері мен безендіруін баптаңыз.'],
        ['Мәнмәтінді сақтаңыз', 'Мәндерді меңзермен немесе пернетақтамен зерттеңіз.'],
      ],
      requirements:
        'React 18.2 немесе жаңарақ нұсқасы қажет. Пакет лицензиясы — MIT. Демода жасалған үлгі деректер қолданылады.',
      start: 'Пакетті орнатып, README ішіндегі алғашқы мысалды орындаңыз.',
    },
    storage: {
      category: 'Нысандық сақтау жүйесі',
      headline: 'Өз деректеріңіз. Өз шарттарыңыз.',
      summary:
        'Rust тілінде жазылған S3-үйлесімді нысандық сақтау жүйесі. Өз инфрақұрылымыңызда жұмыс істеп, әр нысанды басқаруға мүмкіндік береді.',
      stage: 'Шығарылған',
      availability: 'v0.2.0 · Linux · Docker · Kubernetes',
      features: [
        [
          'Үйреншікті S3 жұмыс барысы',
          'AWS CLI, rclone және MinIO клиентін қолданыңыз. Сипатталған үйлесімділік шектеулерін ескеріңіз.',
        ],
        [
          'Ойластырылған жазу жолы',
          'BLAKE3, fsync, атомарлық атау өзгерту және оқу кезіндегі тексеру.',
        ],
        ['Бакеттен де көп', 'Нысан нұсқалары, өңдеу сценарийлері, іздеу және оператор консолі.'],
      ],
      steps: [
        ['Бакет жасаңыз', 'Нысандардың орнын таңдап, қолжетімділікті баптаңыз.'],
        ['Нысанды жазыңыз', 'Қозғалтқыш нысанды құжатталған жазу жолымен өңдейді.'],
        ['Тексере отырып оқыңыз', 'Оқу кезінде сақталған мазмұн тексеріледі.'],
      ],
      requirements:
        'Өз инфрақұрылымыңызда орналастырылады. Репозиторийдегі орналастыру, кілттер және желілік қолжетімділік нұсқауларын орындаңыз. Кейбір S3 операцияларында шектеулер бар.',
      start:
        'Орнату нұсқаулығынан Docker, Helm, Linux мұрағатын немесе бастапқы кодтан жинауды таңдаңыз.',
    },
    nano: {
      category: 'Жергілікті ЖИ қозғалтқышы',
      headline: 'Аз ресурс. Көп пайда.',
      summary:
        'CPU-ға басымдық беретін жергілікті қозғалтқыш. Ықшам модельдерге өтпес бұрын алгоритмдерді, мамандарды және білімді қолданып көреді.',
      stage: 'Әзірленіп жатыр',
      availability: 'v0.1.0-dev · Linux x86_64 CPU ортасында тексерілген',
      features: [
        [
          'Пайдалы жолды таңдау',
          'Модельге жүгінбес бұрын ресурсты аз қажет ететін детерминдік жауапты қолданып көреді.',
        ],
        [
          'Компьютер мүмкіндігін ескеру',
          'Құрылғы профильдері мен жад шектеулері жергілікті орындауды бағыттайды.',
        ],
        [
          'Өзіңізге ыңғайлы интеграция',
          'CLI, HTTP API және SDK; OpenAI-мен үйлесімді API интерфейсі.',
        ],
      ],
      steps: [
        ['Сұрауды қабылдау', 'Сұрауды қалыпқа келтіріп, кэштен дәл жауапты тексеру.'],
        [
          'Қарапайым жолды байқау',
          'Жағдайға қарай алгоритмдерді, мамандарды немесе жергілікті білімді пайдалану.',
        ],
        ['Қажет болса күрделендіру', 'Алдыңғы жолдар жауап бермесе, ықшам модельге жүгіну.'],
      ],
      requirements:
        'Өндірістік пайдалануға дайын емес. Шығарылым, орнатқыш немесе Docker бейнесі жоқ. GPU, Windows, macOS және ARM тексерілмеген. Лицензия таңдалмаған.',
      start:
        'Linux x86_64 ортасында бастапқы кодтан жинаңыз. Модель сұраулары үшін сипатталған llama.cpp орындау ортасы мен тіркелген GGUF моделі де қажет.',
    },
    terminal: {
      category: 'Инфрақұрылым және DevOps',
      headline: 'Барлық қосылым. Бір жұмыс кеңістігі.',
      summary:
        'Бір Rust ядросындағы жергілікті терминалдар, SSH, SFTP және туннельдер. Инфрақұрылымыңызға арналған үстелдік қолданба мен CLI.',
      stage: 'Алдын ала нұсқа',
      availability: 'v0.1.0 · қолданба + CLI · бастапқы кодтан жинау',
      features: [
        [
          'Мәнмәтінді сақтап жұмыс істеу',
          'Сессиялар, қойындылар, бөлінген терезелер мен жұмыс кеңістіктері міндеттеріңізді біріктіреді.',
        ],
        ['Бір қосылым — көбірек құрал', 'SFTP мен туннельдер ашылған қосылымды пайдаланады.'],
        [
          'Жергілікті негіз',
          'Баптаулар мен деректер өз компьютеріңізде сақталады. Өнім тіркелгісі қажет емес.',
        ],
      ],
      steps: [
        ['Серверді таңдаңыз', 'Серверді ашып, қосылым параметрлерін тексеріңіз.'],
        ['Сессияны бастаңыз', 'Жергілікті қабықшаны пайдаланыңыз немесе SSH арқылы қосылыңыз.'],
        [
          'Құралдарды жақын ұстаңыз',
          'Күй жолағындағы агентсіз сервер метрикаларын қараңыз, файл жіберіңіз және туннельдерді басқарыңыз.',
        ],
      ],
      requirements:
        'Жарияланған орнатқыштар әлі жоқ. Linux үшін автотесттер бар; Windows пен macOS үшін тек CI жинақтары бар. Жинақтарға қол қойылмаған. Лицензия таңдалмаған.',
      start:
        'Репозиторий нұсқаулығына сай Rust, Node және платформа тәуелділіктерін орнатып, қолданбаны бастапқы кодтан іске қосыңыз.',
    },
  },
};
export const copy: Record<Locale, Copy> = { en, ru, kz };
export const meta = {
  charts: {
    version: '0.1.0',
    licence: 'MIT',
    tech: 'React · TypeScript',
    color: '#71a9ff',
    repo: 'https://github.com/startupjafari/jafari-charts',
    docs: 'https://github.com/startupjafari/jafari-charts#readme',
    command: 'pnpm add @startupjafari/charts',
    entry: 'LineChart',
  },
  storage: {
    version: '0.2.0',
    licence: 'Apache-2.0',
    tech: 'Rust · S3',
    color: '#4adbb1',
    repo: 'https://github.com/startupjafari/jafari-storage',
    docs: 'https://github.com/startupjafari/jafari-storage/tree/main/docs',
    command:
      'git clone https://github.com/startupjafari/jafari-storage.git\ncd jafari-storage\ncargo build --release -p storage-server',
    entry: 'Object',
  },
  nano: {
    version: '0.1.0-dev',
    licence: null,
    tech: 'Rust · CPU',
    color: '#bb99ff',
    repo: 'https://github.com/startupjafari/jafari-nano',
    docs: 'https://github.com/startupjafari/jafari-nano/tree/main/docs',
    command:
      'git clone https://github.com/startupjafari/jafari-nano.git\ncd jafari-nano\ncargo build --release -p jafari-nano',
    entry: 'Request',
  },
  terminal: {
    version: '0.1.0',
    licence: null,
    tech: 'Rust · Tauri',
    color: '#ffb36a',
    repo: 'https://github.com/startupjafari/jafari-terminal',
    docs: 'https://github.com/startupjafari/jafari-terminal/tree/main/docs/user',
    command:
      'git clone https://github.com/startupjafari/jafari-terminal.git\ncd jafari-terminal\npnpm install\npnpm dev',
    entry: 'Session',
  },
} as const;
