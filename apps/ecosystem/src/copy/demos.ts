import type { Locale } from '../routing';

/**
 * Strings of the interactive demos that are not in `content.ts` (`t.demos`).
 * Technical tokens (commands, paths, `fsync`, `BLAKE3`) stay untranslated on purpose.
 */
export interface DemosCopy {
  /** Charts */
  chartType: string;
  shuffle: string;
  pointLabel: string;
  share: string;
  chartSummary: (kind: string, count: number, total: string) => string;
  /** Storage */
  illustration: string;
  dropHint: string;
  metaKey: string;
  metaSize: string;
  metaBlocks: string;
  metaBlocksValue: (n: number) => string;
  metaIntegrity: string;
  metaIntegrityValue: string;
  metaWrite: string;
  /** Nano */
  request: string;
  notApplicable: string;
  notReached: string;
  computed: string;
  noModel: string;
  sampleText: string;
  factAnswer: string;
  modelAnswer: string;
  /** Terminal */
  session: string;
  hostKey: string;
  connected: string;
  commandOutput: string;
  metricsLead: string;
  metricsChannel: string;
  metricsDone: string;
  transferQueue: string;
  transferDone: string;
  disk: string;
}

export const demosCopy: Record<Locale, DemosCopy> = {
  en: {
    chartType: 'Chart type',
    shuffle: 'New sample values',
    pointLabel: 'Point',
    share: 'Relative value',
    chartSummary: (kind, count, total) => `${kind} chart, ${count} points, total ${total}`,
    illustration: 'Illustration',
    dropHint: 'or drop a file here',
    metaKey: 'Key',
    metaSize: 'Size',
    metaBlocks: 'Blocks',
    metaBlocksValue: (n) => `${n} (illustrative)`,
    metaIntegrity: 'Integrity',
    metaIntegrityValue: 'BLAKE3 on write — not computed in this demo',
    metaWrite: 'Write',
    request: 'Request',
    notApplicable: 'not applicable',
    notReached: 'not needed',
    computed: 'Calculated in your browser',
    noModel: 'No model',
    sampleText: 'Sample text',
    factAnswer: 'A stored fact can answer without a model.',
    modelAnswer: 'A compact model would handle this request.',
    session: 'Session',
    hostKey: 'Host key matches known_hosts',
    connected: 'Sample connection established',
    commandOutput: 'Sample command output',
    metricsLead: 'Agentless server metrics in the status bar',
    metricsChannel: 'Read over a separate channel of the open SSH session; shell history untouched',
    metricsDone: 'Sample resource metrics',
    transferQueue: 'SFTP transfer queue',
    transferDone: 'Sample file transfer complete',
    disk: 'Disk /',
  },
  ru: {
    chartType: 'Тип графика',
    shuffle: 'Новые значения примера',
    pointLabel: 'Точка',
    share: 'Относительное значение',
    chartSummary: (kind, count, total) => `График «${kind}», точек: ${count}, сумма ${total}`,
    illustration: 'Иллюстрация',
    dropHint: 'или перетащите файл сюда',
    metaKey: 'Ключ',
    metaSize: 'Размер',
    metaBlocks: 'Блоки',
    metaBlocksValue: (n) => `${n} (условно)`,
    metaIntegrity: 'Целостность',
    metaIntegrityValue: 'BLAKE3 при записи — в демо не вычисляется',
    metaWrite: 'Запись',
    request: 'Запрос',
    notApplicable: 'не подходит',
    notReached: 'не понадобился',
    computed: 'Вычислено в вашем браузере',
    noModel: 'Без модели',
    sampleText: 'Образец текста',
    factAnswer: 'Сохранённый факт позволяет ответить без модели.',
    modelAnswer: 'Такой запрос можно передать компактной модели.',
    session: 'Сессия',
    hostKey: 'Ключ хоста совпадает с known_hosts',
    connected: 'Пример соединения установлен',
    commandOutput: 'Пример вывода команды',
    metricsLead: 'Метрики сервера без агента — в строке состояния',
    metricsChannel:
      'Читаются по отдельному каналу открытой SSH-сессии; история оболочки не меняется',
    metricsDone: 'Пример метрик ресурсов',
    transferQueue: 'Очередь передачи SFTP',
    transferDone: 'Пример передачи файла завершён',
    disk: 'Диск /',
  },
  kz: {
    chartType: 'Диаграмма түрі',
    shuffle: 'Үлгінің жаңа мәндері',
    pointLabel: 'Нүкте',
    share: 'Салыстырмалы мән',
    chartSummary: (kind, count, total) =>
      `«${kind}» диаграммасы, нүктелер: ${count}, жиынтығы ${total}`,
    illustration: 'Иллюстрация',
    dropHint: 'немесе файлды осында сүйреңіз',
    metaKey: 'Кілт',
    metaSize: 'Өлшемі',
    metaBlocks: 'Блоктар',
    metaBlocksValue: (n) => `${n} (шартты)`,
    metaIntegrity: 'Тұтастық',
    metaIntegrityValue: 'Жазу кезінде BLAKE3 — демода есептелмейді',
    metaWrite: 'Жазу',
    request: 'Сұрау',
    notApplicable: 'сәйкес емес',
    notReached: 'қажет болмады',
    computed: 'Браузеріңізде есептелді',
    noModel: 'Модельсіз',
    sampleText: 'Мәтін үлгісі',
    factAnswer: 'Сақталған дерек модельсіз жауап беруге мүмкіндік береді.',
    modelAnswer: 'Мұндай сұрауды ықшам модельге беруге болады.',
    session: 'Сессия',
    hostKey: 'Хост кілті known_hosts-пен сәйкес',
    connected: 'Үлгі қосылым орнатылды',
    commandOutput: 'Команда нәтижесінің үлгісі',
    metricsLead: 'Агентсіз сервер метрикалары — күй жолағында',
    metricsChannel: 'Ашық SSH-сессияның бөлек арнасы арқылы оқылады; shell тарихы өзгермейді',
    metricsDone: 'Ресурс көрсеткіштерінің үлгісі',
    transferQueue: 'SFTP жіберу кезегі',
    transferDone: 'Үлгі файл жіберу аяқталды',
    disk: 'Диск /',
  },
};
