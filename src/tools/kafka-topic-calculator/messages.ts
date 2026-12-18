import type { Lang, PluralForms } from '../../i18n';
import type { CalculatorMode, LagInputMode, MessageSizeUnit, RateBasis, RateInputMode } from './scenario';

export interface KafkaMessages {
  title: string;
  description: string;
  controlsRegionLabel: string;
  outputRegionLabel: string;
  compactSummaryRegionLabel: string;
  modeGroupLabel: string;
  modeTabs: Record<CalculatorMode, string>;
  modeDescriptions: Record<CalculatorMode, string>;

  actions: {
    loadExample: string;
    reset: string;
    copyLink: string;
    copyLinkAria: string;
    copyMarkdown: string;
    copyMarkdownAria: string;
  };

  queryNotices: {
    invalid: string;
    unsupportedVersion: string;
  };

  units: {
    msgPerSec: string;
    msg: string;
    ms: string;
    sec: string;
    days: string;
    pct: string;
    bytesPerSecSuffix: string;
  };

  sizeUnitLabels: Record<MessageSizeUnit, string>;
  storageBaseLabel: string;
  storageBases: {
    iec: string;
    si: string;
  };

  fields: {
    peak: string;
    incomingRate: string;
    writeRate: string;
    consumerRate: string;
    derivedConsumerRate: string;
    reservePct: string;
    reserveShortcutsLabel: string;
    partitions: string;
    comparisonPartitions: string;
    consumers: string;
    rateInput: string;
    rateInputModes: Record<RateInputMode, string>;
    batchSize: string;
    batchMs: string;
    batchParallelism: string;
    rateBasis: string;
    rateBases: Record<RateBasis, string>;
    secondGroupRate: string;
    secondGroupPlaceholder: string;
    lagInput: string;
    lagInputModes: Record<LagInputMode, string>;
    lagMessages: string;
    outageSeconds: string;
    avgRate: string;
    messageSize: string;
    sizeUnit: string;
    retentionDays: string;
    compressionPct: string;
    compressionShortcutsLabel: string;
    rf: string;
    brokers: string;
  };

  fieldHints: {
    consumerRate: string;
    batchRate: string;
    secondGroupRate: string;
    comparisonPartitions: string;
    compressionPct: string;
    sizeUnit: string;
  };

  advancedSummary: string;
  editInAdvanced: string;

  errors: {
    summaryTitle: string;
    summaryMessage: string;
    summaryHint: string;
    required: string;
    positiveNumber: string;
    nonNegativeNumber: string;
    positiveInt: string;
    nonNegativeInt: string;
    compressionRange: string;
    rfExceedsBrokers: string;
  };

  plurals: {
    partitions: PluralForms;
    consumers: PluralForms;
    brokers: PluralForms;
  };

  sections: {
    primaryAnswer: string;
    breakdown: string;
    comparison: string;
    warnings: string;
    methodology: string;
    sources: string;
  };

  sizing: {
    minBadge: (count: string) => string;
    bottleneckWrite: (w: number, maxRead: number) => string;
    bottleneckTie: (count: number) => string;
    bottleneckGroup1: (r1: number, w: number) => string;
    bottleneckGroup2: (r2: number, r1: number, w: number) => string;
    bottleneckBothGroups: (r: number, w: number) => string;
    targetStream: string;
    peakPerPartition: string;
    targetPerPartition: string;
    writePartitions: string;
    group1Partitions: string;
    group2Partitions: string;
    minWithoutReserve: string;
    recommendedWithReserve: (reserve: string) => string;
  };

  fixed: {
    stoppedHeadline: string;
    bottleneckStopped: string;
    bottleneckWrite: (writeCap: string, readCap: string) => string;
    bottleneckRead: (maxAssigned: number, totalP: number) => string;
    bottleneckBalanced: string;
    peakCoveredBadge: (peak: string) => string;
    peakDeficitBadge: (deficit: string) => string;
    writeCeiling: string;
    sustainableRead: string;
    busiestConsumer: string;
    busiestConsumerValue: (assigned: number, rate: string) => string;
    idleConsumers: string;
    peakUtilization: string;
    peakUtilizationStopped: string;
    minConsumersForPeak: string;
    minConsumersWriteLimited: string;
    minConsumersInsufficientP: string;
  };

  lag: {
    noBacklogHeadline: string;
    steadyHeadline: string;
    growingHeadline: (rate: string) => string;
    statusNoBacklog: (margin: string) => string;
    statusRecovering: (drain: string, maxAssigned: number) => string;
    statusSteady: (rate: string) => string;
    statusStopped: (growth: string) => string;
    statusDeficit: (growth: string) => string;
    initialBacklog: string;
    derivedFromOutage: (sec: string) => string;
    incomingStream: string;
    sustainableRead: string;
    netDrain: string;
    lagGrowth: string;
    writeCeiling: string;
    recoveryTime: string;
    notRecovering: string;
  };

  storage: {
    perBrokerBadge: (perBroker: string) => string;
    subtitle: (rf: string, brokers: string, altTotal: string) => string;
    compressedStream: string;
    dailyVolume: string;
    logicalVolume: string;
    physicalVolume: string;
    averagePerBroker: string;
  };

  comparison: {
    assumptionNotePartitions: (rate1: string, rate2: string | null) => string;
    assumptionNoteFixed: (rate1: string) => string;
    colVariant: string;
    colPartitions: string;
    colConsumers: string;
    colCapacity: string;
    minLabel: string;
    recLabel: (reserve: string) => string;
    userPartitionsLabel: (p: number) => string;
    currentTopicLabel: (p: number, c: number) => string;
    onePerPartition: (consumersText: string) => string;
    twoGroupsOnePerPartition: (count: number) => string;
    fixedConsumersStopped: string;
    fixedConsumersAssigned: (consumersText: string, maxAssigned: number, idle: number) => string;
  };

  warnings: {
    estimateBasis: string;
    batchParallelism: (parallelism: string) => string;
    globalOrderAndSkew: string;
    noBrokerRounding: string;
    consumersZero: string;
    idleConsumers: (idle: number, p: number) => string;
    unevenAssignment: (p: number, c: number, maxAssigned: number) => string;
    peakExceedsCapacity: (peak: string, capacity: string) => string;
    noInPlaceShrink: (p: number, recommended: number) => string;
    writeDeficitInLag: (incoming: string, writeCap: string) => string;
    storageDeleteOnly: string;
    rfOne: string;
    rfTwo: string;
  };

  methodology: {
    partitionsNote: string;
    fixedNote: string;
    lagNote: string;
    storageNote: string;
    confluentLabel: string;
    apacheLabel: string;
  };
}

export const messages: Record<Lang, KafkaMessages> = {
  ru: {
    title: 'Калькулятор топика Kafka',
    description:
      'Подберите число партиций и оцените пропускную способность, объём хранения и время устранения отставания.',
    controlsRegionLabel: 'Параметры расчёта',
    outputRegionLabel: 'Результат расчёта',
    compactSummaryRegionLabel: 'Краткий ответ',
    modeGroupLabel: 'Режим калькулятора',
    modeTabs: {
      partitions: 'Партиции',
      fixed: 'Поток',
      storage: 'Хранение',
      lag: 'Lag',
    },
    modeDescriptions: {
      partitions: 'Подбор числа партиций по пиковому потоку, скорости записи и скорости чтения групп.',
      fixed: 'Оценка потолка существующего топика при заданных партициях P и числе процессов C.',
      storage: 'Оценка дискового объёма delete-топика независимо от пикового расчёта партиций.',
      lag: 'Оценка времени разбора накопленного отставания или простоя группы потребителей.',
    },

    actions: {
      loadExample: 'Пример',
      reset: 'Сброс',
      copyLink: 'Ссылка',
      copyLinkAria: 'Скопировать ссылку на сценарий',
      copyMarkdown: 'Markdown',
      copyMarkdownAria: 'Скопировать отчёт в Markdown',
    },

    queryNotices: {
      invalid: 'Параметры в ссылке повреждены или недопустимы. Загружены значения по умолчанию.',
      unsupportedVersion: 'Версия схемы ссылки не поддерживается. Загружены значения по умолчанию.',
    },

    units: {
      msgPerSec: 'сообщ./с',
      msg: 'сообщ.',
      ms: 'мс',
      sec: 'с',
      days: 'дн.',
      pct: '%',
      bytesPerSecSuffix: '/с',
    },

    sizeUnitLabels: {
      B: 'B (байты)',
      kB: 'kB (1000 B)',
      MB: 'MB (1000² B)',
      KiB: 'KiB (1024 B)',
      MiB: 'MiB (1024² B)',
    },
    storageBaseLabel: 'Единицы объёма',
    storageBases: {
      iec: 'IEC (KiB / GiB / TiB)',
      si: 'SI (kB / GB / TB)',
    },

    fields: {
      peak: 'Пиковый поток',
      incomingRate: 'Входящий поток (λ)',
      writeRate: 'Предел записи на партицию',
      consumerRate: 'Скорость одного потребителя',
      derivedConsumerRate: 'Расчётная скорость из батча',
      reservePct: 'Запас по потоку',
      reserveShortcutsLabel: 'Быстрый выбор запаса',
      partitions: 'Партиции (P)',
      comparisonPartitions: 'Партиции для сравнения (P)',
      consumers: 'Потребители (C)',
      rateInput: 'Задание скорости чтения',
      rateInputModes: {
        direct: 'Прямая скорость',
        batch: 'Через батч',
      },
      batchSize: 'Размер батча',
      batchMs: 'Время обработки батча',
      batchParallelism: 'Параллелизм батча',
      rateBasis: 'Источник данных о скорости',
      rateBases: {
        estimate: 'Оценка',
        measured: 'Замер',
      },
      secondGroupRate: 'Вторая группа потребителей (необязательно)',
      secondGroupPlaceholder: 'Не задана',
      lagInput: 'Источник отставания',
      lagInputModes: {
        messages: 'Сообщения (L)',
        outage: 'Простой (d)',
      },
      lagMessages: 'Накопленный lag (L)',
      outageSeconds: 'Длительность простоя (d)',
      avgRate: 'Средний поток записи',
      messageSize: 'Средний размер сообщения',
      sizeUnit: 'Единица размера',
      retentionDays: 'Срок хранения (retention)',
      compressionPct: 'Размер после сжатия',
      compressionShortcutsLabel: 'Типовая доля после сжатия',
      rf: 'Фактор репликации (RF)',
      brokers: 'Число брокеров',
    },

    fieldHints: {
      consumerRate: 'Скорость одного независимого обработчика на одной партиции.',
      batchRate: '1000 * размер * параллелизм / мс.',
      secondGroupRate: 'Читает весь поток топика независимо от первой группы.',
      comparisonPartitions: 'Своё число партиций для третьей строки таблицы сравнения.',
      compressionPct: '100% без сжатия; 40% означает сжатие до 0,4 исходного размера.',
      sizeUnit: 'Десятичные kB/MB (1000) и двоичные KiB/MiB (1024) считаются раздельно.',
    },

    advancedSummary: 'Дополнительные параметры',
    editInAdvanced: 'Изменить параметры батча ниже',

    errors: {
      summaryTitle: 'Проверьте входные параметры',
      summaryMessage: 'Расчёт остановлен, чтобы не показывать устаревший результат. Исправьте отмеченные поля.',
      summaryHint: 'Дробные значения можно вводить через точку или запятую.',
      required: 'Заполните поле.',
      positiveNumber: 'Введите конечное число больше 0.',
      nonNegativeNumber: 'Введите число 0 или больше.',
      positiveInt: 'Введите целое число от 1.',
      nonNegativeInt: 'Введите целое число от 0.',
      compressionRange: 'Введите долю больше 0 и не более 100%.',
      rfExceedsBrokers: 'RF не может быть больше числа брокеров.',
    },

    plurals: {
      partitions: {
        one: 'партиция',
        few: 'партиции',
        many: 'партиций',
        other: 'партиций',
      },
      consumers: {
        one: 'потребитель',
        few: 'потребителя',
        many: 'потребителей',
        other: 'потребителей',
      },
      brokers: {
        one: 'брокер',
        few: 'брокера',
        many: 'брокеров',
        other: 'брокеров',
      },
    },

    sections: {
      primaryAnswer: 'Рекомендация',
      breakdown: 'Разбор расчёта',
      comparison: 'Сравнение вариантов',
      warnings: 'Ограничения и предупреждения',
      methodology: 'Методика, формулы с подстановкой и источники',
      sources: 'Источники',
    },

    sizing: {
      minBadge: (count) => `Минимум без запаса: ${count}`,
      bottleneckWrite: (w, maxRead) => `Узкое место: запись продюсеров (W = ${w} > R = ${maxRead}).`,
      bottleneckTie: (count) => `Запись и чтение требуют одинаково по ${count}.`,
      bottleneckGroup1: (r1, w) => `Узкое место: чтение группы 1 (R = ${r1} против W = ${w} на запись).`,
      bottleneckGroup2: (r2, r1, w) => `Узкое место: чтение группы 2 (R2 = ${r2}, R1 = ${r1}, W = ${w}).`,
      bottleneckBothGroups: (r, w) => `Узкое место: обе группы чтения (R1 = R2 = ${r} > W = ${w}).`,
      targetStream: 'Целевой поток с запасом (T)',
      peakPerPartition: 'На партицию в пике (в среднем)',
      targetPerPartition: 'На партицию с запасом (в среднем)',
      writePartitions: 'Партиции по записи (W)',
      group1Partitions: 'Партиции по чтению, группа 1 (R1)',
      group2Partitions: 'Партиции по чтению, группа 2 (R2)',
      minWithoutReserve: 'Минимум на пике (запас 0%)',
      recommendedWithReserve: (reserve) => `Рекомендация с запасом (+${reserve}%)`,
    },

    fixed: {
      stoppedHeadline: '0 сообщ./с (чтение остановлено)',
      bottleneckStopped: 'В группе C = 0 активных потребителей: сообщения накапливаются в топике.',
      bottleneckWrite: (writeCap, readCap) =>
        `Узкое место: запись топика (${writeCap} против ${readCap} чтения).`,
      bottleneckRead: (maxAssigned, totalP) =>
        `Узкое место: чтение группы (самый занятый процесс ведёт ${maxAssigned} из ${totalP} партиций).`,
      bottleneckBalanced: 'Потолок записи и устойчивая скорость чтения совпадают.',
      peakCoveredBadge: (peak) => `Пик ${peak} покрыт`,
      peakDeficitBadge: (deficit) => `Дефицит на пике: ${deficit}`,
      writeCeiling: 'Потолок записи топика (P * write)',
      sustainableRead: 'Устойчивое чтение группы',
      busiestConsumer: 'Максимум партиций на 1 процесс',
      busiestConsumerValue: (assigned, rate) => `${assigned} (до ${rate} на партицию)`,
      idleConsumers: 'Простаивающие процессы (C > P)',
      peakUtilization: 'Загрузка чтения на пике',
      peakUtilizationStopped: 'Остановлено (C = 0)',
      minConsumersForPeak: 'Минимум процессов C для пика при данном P',
      minConsumersWriteLimited: 'Не хватает потолка записи P партиций',
      minConsumersInsufficientP: 'Недостаточно партиций P даже при C = P',
    },

    lag: {
      noBacklogHeadline: '0 с (долга нет)',
      steadyHeadline: 'Не сокращается',
      growingHeadline: (rate) => `Растёт: +${rate}`,
      statusNoBacklog: (margin) => `Текущего lag нет (L = 0), запас разбора ${margin}.`,
      statusRecovering: (drain, maxAssigned) =>
        `Чистое сокращение ${drain} по самому занятому процессу (${maxAssigned} парт.).`,
      statusSteady: (rate) =>
        `Скорость чтения равна входу (${rate}): очередь не растёт, но и не сокращается.`,
      statusStopped: (growth) => `Группа остановлена (C = 0): lag растёт со скоростью входа +${growth}.`,
      statusDeficit: (growth) => `Чтение отстаёт от входа: lag увеличивается на +${growth}.`,
      initialBacklog: 'Начальный объём отставания (L)',
      derivedFromOutage: (sec) => `за ${sec} с простоя`,
      incomingStream: 'Входящий поток (λ)',
      sustainableRead: 'Устойчивая скорость разбора (μ)',
      netDrain: 'Чистый темп сокращения (μ - λ)',
      lagGrowth: 'Темп роста отставания',
      writeCeiling: 'Потолок записи топика (P * write)',
      recoveryTime: 'Оценка времени восстановления',
      notRecovering: 'Не восстанавливается при текущих P и C',
    },

    storage: {
      perBrokerBadge: (perBroker) => `${perBroker} на брокер`,
      subtitle: (rf, brokers, altTotal) =>
        `Физический объём кластера при RF = ${rf} на ${brokers} (${altTotal}).`,
      compressedStream: 'Поток на диск (после сжатия)',
      dailyVolume: 'Суточный логический прирост',
      logicalVolume: 'Логический объём за retention (1x)',
      physicalVolume: 'Физический объём с репликацией (RF)',
      averagePerBroker: 'Средний объём на 1 брокер',
    },

    comparison: {
      assumptionNotePartitions: (rate1, rate2) =>
        rate2
          ? `Допущение: 1 потребитель на партицию со скоростью ${rate1} в группе 1 и ${rate2} в группе 2, ключи распределены равномерно.`
          : `Допущение: 1 потребитель на партицию со скоростью ${rate1}, ключи распределены равномерно.`,
      assumptionNoteFixed: (rate1) =>
        `Допущение: один процесс даёт до ${rate1}; для минимума и рекомендации взят 1 процесс на партицию (C = P), для текущего топика учтено ровное назначение партиций по C процессам.`,
      colVariant: 'Вариант',
      colPartitions: 'Партиции',
      colConsumers: 'Процессы чтения',
      colCapacity: 'Потолок потока',
      minLabel: 'Минимум (пик, 0%)',
      recLabel: (reserve) => `С запасом (+${reserve}%)`,
      userPartitionsLabel: (p) => `Вариант P = ${p}`,
      currentTopicLabel: (p, c) => `Текущий (P=${p}, C=${c})`,
      onePerPartition: (consumersText) => `${consumersText} (1 на партицию)`,
      twoGroupsOnePerPartition: (count) => `по ${count} в группах 1 и 2 (1 на партицию)`,
      fixedConsumersStopped: '0 процессов (остановка)',
      fixedConsumersAssigned: (consumersText, maxAssigned, idle) =>
        idle > 0
          ? `${consumersText} (по 1 парт., ${idle} в простое)`
          : `${consumersText} (до ${maxAssigned} парт./процесс)`,
    },

    warnings: {
      estimateBasis: 'Скорость чтения помечена как оценка: перед фиксацией партиций в продакшене проверьте её замером.',
      batchParallelism: (parallelism) =>
        `Параллелизм батча (${parallelism}) применим только если обработка допускает конкуренцию без строгого порядка внутри партиции.`,
      globalOrderAndSkew:
        'При P > 1 порядок гарантируется только внутри одной партиции, а не по всему топику. Увеличение P может перераспределить ключи по другим партициям, а горячие ключи создают перекос нагрузки.',
      noBrokerRounding:
        'Число партиций не округляется до кратности брокеров автоматически: проверяйте баланс лидеров отдельно.',
      consumersZero: 'При C = 0 чтение полностью остановлено: весь входящий поток копится в топике.',
      idleConsumers: (idle, p) =>
        `Лишние процессы: ${idle} без назначенных партиций (в классической consumer group активны максимум P = ${p}).`,
      unevenAssignment: (p, c, maxAssigned) =>
        `Неполное деление P = ${p} на C = ${c}: часть процессов получает по ${maxAssigned} партиций, поэтому масштабирование по C ступенчатое, а не линейное.`,
      peakExceedsCapacity: (peak, capacity) =>
        `Пиковый поток (${peak}) выше устойчивого потолка конфигурации (${capacity}): неизбежен рост lag.`,
      noInPlaceShrink: (p, recommended) =>
        `В топике P = ${p} больше расчётных ${recommended}: уменьшить число партиций существующего топика на месте в Kafka нельзя (только через новый топик).`,
      writeDeficitInLag: (incoming, writeCap) =>
        `Дефицит записи: входящий поток (${incoming}) выше потолка записи P партиций (${writeCap}).`,
      storageDeleteOnly:
        'Учтён только cleanup.policy=delete: без запаса на открытые сегменты, индексы, log compaction, tiered storage и резерв ФС.',
      rfOne: 'RF = 1 не защищает от потери диска или брокера.',
      rfTwo: 'При RF = 2 отказ одного брокера не оставляет запаса для записи с min.insync.replicas = 2.',
    },

    methodology: {
      partitionsNote:
        'Классические consumer groups: каждая группа читает весь поток топика. Запас добавляется к пиковому потоку.',
      fixedNote:
        'Аналитическая модель при указанных допущениях (равномерный трафик по ключам и максимально ровное назначение партиций без учёта ребалансировки).',
      lagNote:
        'Аналитическая модель разбора очереди по наиболее загруженному потребителю при равномерном трафике; не заменяет мониторинг брокеров.',
      storageNote:
        'Линейная оценка объёма хранения для delete retention. Двоичные (KiB/MiB/GiB/TiB) и десятичные (kB/MB/GB/TB) приставки переводятся напрямую из байтов без накопления округления.',
      confluentLabel: 'Confluent: выбор числа партиций',
      apacheLabel: 'Apache Kafka 4.1: операции с топиками',
    },
  },

  en: {
    title: 'Kafka Topic Calculator',
    description:
      'Size topic partitions, fixed-topic throughput, lag recovery time, and storage footprint with bottleneck reasons and explicit assumptions.',
    controlsRegionLabel: 'Calculator inputs',
    outputRegionLabel: 'Calculation result',
    compactSummaryRegionLabel: 'Quick answer',
    modeGroupLabel: 'Calculator mode',
    modeTabs: {
      partitions: 'Partitions',
      fixed: 'Throughput',
      storage: 'Storage',
      lag: 'Lag',
    },
    modeDescriptions: {
      partitions: 'Size partition count from peak stream, producer write ceiling, and consumer group rates.',
      fixed: 'Evaluate sustainable throughput of an existing topic with P partitions and C consumers.',
      storage: 'Estimate delete-retention disk footprint independently of peak partition sizing.',
      lag: 'Project backlog recovery time or lag growth after a consumer slowdown or outage.',
    },

    actions: {
      loadExample: 'Example',
      reset: 'Reset',
      copyLink: 'Copy link',
      copyLinkAria: 'Copy shareable scenario link',
      copyMarkdown: 'Markdown',
      copyMarkdownAria: 'Copy Markdown report',
    },

    queryNotices: {
      invalid: 'URL parameters were corrupted or invalid. Default values were loaded.',
      unsupportedVersion: 'URL schema version is not supported. Default values were loaded.',
    },

    units: {
      msgPerSec: 'msg/s',
      msg: 'msg',
      ms: 'ms',
      sec: 's',
      days: 'days',
      pct: '%',
      bytesPerSecSuffix: '/s',
    },

    sizeUnitLabels: {
      B: 'B (bytes)',
      kB: 'kB (1000 B)',
      MB: 'MB (1000² B)',
      KiB: 'KiB (1024 B)',
      MiB: 'MiB (1024² B)',
    },
    storageBaseLabel: 'Display units',
    storageBases: {
      iec: 'IEC (KiB / GiB / TiB)',
      si: 'SI (kB / GB / TB)',
    },

    fields: {
      peak: 'Peak throughput',
      incomingRate: 'Incoming rate (λ)',
      writeRate: 'Write capacity per partition',
      consumerRate: 'Consumer rate per partition',
      derivedConsumerRate: 'Derived rate from batch',
      reservePct: 'Throughput reserve',
      reserveShortcutsLabel: 'Quick reserve presets',
      partitions: 'Partitions (P)',
      comparisonPartitions: 'Partitions for comparison (P)',
      consumers: 'Consumers (C)',
      rateInput: 'Consumer rate input',
      rateInputModes: {
        direct: 'Direct rate',
        batch: 'From batch',
      },
      batchSize: 'Batch size',
      batchMs: 'Batch processing time',
      batchParallelism: 'Batch parallelism',
      rateBasis: 'Rate basis',
      rateBases: {
        estimate: 'Estimate',
        measured: 'Measured',
      },
      secondGroupRate: 'Second consumer group (optional)',
      secondGroupPlaceholder: 'None',
      lagInput: 'Backlog source',
      lagInputModes: {
        messages: 'Messages (L)',
        outage: 'Outage (d)',
      },
      lagMessages: 'Accumulated lag (L)',
      outageSeconds: 'Outage duration (d)',
      avgRate: 'Average write throughput',
      messageSize: 'Average message size',
      sizeUnit: 'Size unit',
      retentionDays: 'Retention period',
      compressionPct: 'Size after compression',
      compressionShortcutsLabel: 'Typical compressed ratio',
      rf: 'Replication factor (RF)',
      brokers: 'Broker count',
    },

    fieldHints: {
      consumerRate: 'Throughput of one independent handler processing a single partition.',
      batchRate: '1000 * batchSize * parallelism / batchMs.',
      secondGroupRate: 'Reads the full topic stream independently of group 1.',
      comparisonPartitions: 'Custom partition count for the third row in the comparison table.',
      compressionPct: '100% means uncompressed; 40% means compressed to 0.4x raw size.',
      sizeUnit: 'Decimal kB/MB (1000) and binary KiB/MiB (1024) are distinguished.',
    },

    advancedSummary: 'Advanced options',
    editInAdvanced: 'Edit batch fields below',

    errors: {
      summaryTitle: 'Check highlighted inputs',
      summaryMessage: 'Calculation paused so no stale numbers are shown. Fix the fields marked below.',
      summaryHint: 'Decimals accept either a dot or a comma.',
      required: 'This field is required.',
      positiveNumber: 'Enter a finite number greater than 0.',
      nonNegativeNumber: 'Enter 0 or a positive number.',
      positiveInt: 'Enter an integer of at least 1.',
      nonNegativeInt: 'Enter an integer of 0 or greater.',
      compressionRange: 'Enter a percentage above 0 and at most 100%.',
      rfExceedsBrokers: 'Replication factor (RF) cannot exceed broker count.',
    },

    plurals: {
      partitions: {
        one: 'partition',
        other: 'partitions',
      },
      consumers: {
        one: 'consumer',
        other: 'consumers',
      },
      brokers: {
        one: 'broker',
        other: 'brokers',
      },
    },

    sections: {
      primaryAnswer: 'Recommendation',
      breakdown: 'Breakdown',
      comparison: 'Variant comparison',
      warnings: 'Constraints & warnings',
      methodology: 'Methodology, substituted formulas & sources',
      sources: 'References',
    },

    sizing: {
      minBadge: (count) => `Min without reserve: ${count}`,
      bottleneckWrite: (w, maxRead) => `Bottleneck: producer write rate (W = ${w} > R = ${maxRead}).`,
      bottleneckTie: (count) => `Producer write and consumer read are tied at ${count}.`,
      bottleneckGroup1: (r1, w) => `Bottleneck: consumer group 1 read rate (R = ${r1} vs W = ${w} write).`,
      bottleneckGroup2: (r2, r1, w) => `Bottleneck: consumer group 2 read rate (R2 = ${r2}, R1 = ${r1}, W = ${w}).`,
      bottleneckBothGroups: (r, w) => `Bottleneck: both consumer groups (R1 = R2 = ${r} > W = ${w}).`,
      targetStream: 'Target stream with reserve (T)',
      peakPerPartition: 'Average per partition at peak',
      targetPerPartition: 'Average per partition with reserve',
      writePartitions: 'Write partitions (W)',
      group1Partitions: 'Read partitions, group 1 (R1)',
      group2Partitions: 'Read partitions, group 2 (R2)',
      minWithoutReserve: 'Minimum at peak (0% reserve)',
      recommendedWithReserve: (reserve) => `Recommended with reserve (+${reserve}%)`,
    },

    fixed: {
      stoppedHeadline: '0 msg/s (consumers stopped)',
      bottleneckStopped: 'C = 0 active consumers in group: all incoming messages accumulate as lag.',
      bottleneckWrite: (writeCap, readCap) =>
        `Bottleneck: producer write ceiling (${writeCap} vs ${readCap} read).`,
      bottleneckRead: (maxAssigned, totalP) =>
        `Bottleneck: consumer read (busiest worker handles ${maxAssigned} of ${totalP} partitions).`,
      bottleneckBalanced: 'Producer write ceiling and sustainable consumer read rate are balanced.',
      peakCoveredBadge: (peak) => `Covers peak ${peak}`,
      peakDeficitBadge: (deficit) => `Peak deficit: ${deficit}`,
      writeCeiling: 'Topic write ceiling (P * write)',
      sustainableRead: 'Sustainable group read rate',
      busiestConsumer: 'Max partitions on 1 worker',
      busiestConsumerValue: (assigned, rate) => `${assigned} (up to ${rate} per partition)`,
      idleConsumers: 'Idle consumers (C > P)',
      peakUtilization: 'Read utilization at peak',
      peakUtilizationStopped: 'Stopped (C = 0)',
      minConsumersForPeak: 'Min consumers C for peak at this P',
      minConsumersWriteLimited: 'Write ceiling of P partitions is below peak',
      minConsumersInsufficientP: 'Insufficient partitions P even at C = P',
    },

    lag: {
      noBacklogHeadline: '0 s (no backlog)',
      steadyHeadline: 'Does not shrink',
      growingHeadline: (rate) => `Grows: +${rate}`,
      statusNoBacklog: (margin) => `No accumulated lag (L = 0); spare drain capacity is ${margin}.`,
      statusRecovering: (drain, maxAssigned) =>
        `Net drain ${drain} constrained by busiest worker (${maxAssigned} part.).`,
      statusSteady: (rate) =>
        `Sustainable read matches incoming rate (${rate}): backlog stays flat without spare capacity.`,
      statusStopped: (growth) => `Group stopped (C = 0): lag grows at full incoming rate +${growth}.`,
      statusDeficit: (growth) => `Read capacity is below incoming stream: lag grows by +${growth}.`,
      initialBacklog: 'Initial backlog (L)',
      derivedFromOutage: (sec) => `from ${sec} s outage`,
      incomingStream: 'Incoming stream (λ)',
      sustainableRead: 'Sustainable drain rate (μ)',
      netDrain: 'Net recovery rate (μ - λ)',
      lagGrowth: 'Lag growth rate',
      writeCeiling: 'Topic write ceiling (P * write)',
      recoveryTime: 'Estimated recovery time',
      notRecovering: 'Cannot recover with current P and C',
    },

    storage: {
      perBrokerBadge: (perBroker) => `${perBroker} per broker`,
      subtitle: (rf, brokers, altTotal) =>
        `Cluster physical footprint at RF = ${rf} across ${brokers} (${altTotal}).`,
      compressedStream: 'Disk ingress (after compression)',
      dailyVolume: 'Daily logical volume',
      logicalVolume: 'Logical retention volume (1x)',
      physicalVolume: 'Physical volume with RF',
      averagePerBroker: 'Average volume per broker',
    },

    comparison: {
      assumptionNotePartitions: (rate1, rate2) =>
        rate2
          ? `Assumption: 1 consumer per partition at ${rate1} in group 1 and ${rate2} in group 2, with uniform key distribution.`
          : `Assumption: 1 consumer per partition at ${rate1} per partition, with uniform key distribution.`,
      assumptionNoteFixed: (rate1) =>
        `Assumption: each worker handles up to ${rate1}; minimum and recommended rows assume 1 worker per partition (C = P), while current topic models maximally even assignment across C workers.`,
      colVariant: 'Variant',
      colPartitions: 'Partitions',
      colConsumers: 'Consumers',
      colCapacity: 'Max stream',
      minLabel: 'Minimum (peak, 0%)',
      recLabel: (reserve) => `Recommended (+${reserve}%)`,
      userPartitionsLabel: (p) => `User P = ${p}`,
      currentTopicLabel: (p, c) => `Current (P=${p}, C=${c})`,
      onePerPartition: (consumersText) => `${consumersText} (1 per partition)`,
      twoGroupsOnePerPartition: (count) => `${count} in group 1 + ${count} in group 2 (1/part.)`,
      fixedConsumersStopped: '0 consumers (stopped)',
      fixedConsumersAssigned: (consumersText, maxAssigned, idle) =>
        idle > 0
          ? `${consumersText} (1 part. each, ${idle} idle)`
          : `${consumersText} (up to ${maxAssigned} part./worker)`,
    },

    warnings: {
      estimateBasis: 'Consumer rate is marked as an estimate: validate with a workload benchmark before locking production partitions.',
      batchParallelism: (parallelism) =>
        `In-batch parallelism (${parallelism}) is valid only when processing allows concurrent execution without strict per-partition ordering.`,
      globalOrderAndSkew:
        'With P > 1, ordering is guaranteed only within a single partition, not topic-wide. Increasing P can remap existing keys to different partitions, and hot keys cause load skew.',
      noBrokerRounding:
        'Partition count is not rounded to broker multiples automatically: verify leader balance across brokers separately.',
      consumersZero: 'With C = 0, consumption is halted and 100% of incoming traffic accumulates as lag.',
      idleConsumers: (idle, p) =>
        `${idle} consumer(s) remain idle: a classic consumer group assigns at most one worker per partition (P = ${p}).`,
      unevenAssignment: (p, c, maxAssigned) =>
        `P = ${p} does not divide evenly by C = ${c}: the busiest workers take ${maxAssigned} partitions, so throughput scales in steps rather than linearly.`,
      peakExceedsCapacity: (peak, capacity) =>
        `Peak stream (${peak}) exceeds sustainable capacity (${capacity}): lag will grow during peak load.`,
      noInPlaceShrink: (p, recommended) =>
        `Current topic has P = ${p} above the sized ${recommended}: Kafka topics cannot reduce partition count in place (requires migrating to a new topic).`,
      writeDeficitInLag: (incoming, writeCap) =>
        `Producer write deficit: incoming stream (${incoming}) exceeds write ceiling of P partitions (${writeCap}).`,
      storageDeleteOnly:
        'Covers cleanup.policy=delete only: excludes active segment headroom, offset/time indexes, log compaction, tiered storage, and filesystem reserve.',
      rfOne: 'RF = 1 provides no fault tolerance against broker or disk failure.',
      rfTwo: 'With RF = 2, losing one broker leaves no availability margin for writes with min.insync.replicas = 2.',
    },

    methodology: {
      partitionsNote:
        'Classic consumer groups: every group reads the full stream. Reserve percentage is added to peak flow.',
      fixedNote:
        'Analytical model under stated assumptions (uniform key traffic and maximally even partition assignment, excluding rebalances).',
      lagNote:
        'Analytical recovery model constrained by the most loaded worker under uniform traffic; not live broker monitoring.',
      storageNote:
        'Linear delete-retention storage estimate. Binary (KiB/MiB/GiB/TiB) and decimal (kB/MB/GB/TB) units convert directly from raw bytes without intermediate rounding drift.',
      confluentLabel: 'Confluent: How to choose partitions',
      apacheLabel: 'Apache Kafka 4.1: Basic Kafka operations',
    },
  },
};
