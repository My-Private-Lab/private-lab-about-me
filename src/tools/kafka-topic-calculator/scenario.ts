import type { Lang } from '../../i18n';
import type { ByteUnit } from './capacity';

export const SCENARIO_VERSION = '1';

export const CALCULATOR_MODES = ['partitions', 'fixed', 'lag', 'storage'] as const;
export type CalculatorMode = (typeof CALCULATOR_MODES)[number];

export const RATE_INPUT_MODES = ['direct', 'batch'] as const;
export type RateInputMode = (typeof RATE_INPUT_MODES)[number];

export const RATE_BASES = ['estimate', 'measured'] as const;
export type RateBasis = (typeof RATE_BASES)[number];

export const LAG_INPUT_MODES = ['messages', 'outage'] as const;
export type LagInputMode = (typeof LAG_INPUT_MODES)[number];

export const MESSAGE_SIZE_UNITS = ['B', 'kB', 'MB', 'KiB', 'MiB'] as const;
export type MessageSizeUnit = Extract<ByteUnit, (typeof MESSAGE_SIZE_UNITS)[number]>;

export interface KafkaScenario {
  mode: CalculatorMode;
  peak: string;
  reservePct: string;
  writeRate: string;
  rateInput: RateInputMode;
  consumerRate: string;
  batchSize: string;
  batchMs: string;
  batchParallelism: string;
  rateBasis: RateBasis;
  secondGroupRate: string;
  partitions: string;
  consumers: string;
  lagInput: LagInputMode;
  lagMessages: string;
  outageSeconds: string;
  avgRate: string;
  messageSize: string;
  sizeUnit: MessageSizeUnit;
  retentionDays: string;
  compressionPct: string;
  rf: string;
  brokers: string;
}

export type ScenarioField = keyof KafkaScenario;

const SCENARIO_FIELDS: readonly ScenarioField[] = [
  'mode',
  'peak',
  'reservePct',
  'writeRate',
  'rateInput',
  'consumerRate',
  'batchSize',
  'batchMs',
  'batchParallelism',
  'rateBasis',
  'secondGroupRate',
  'partitions',
  'consumers',
  'lagInput',
  'lagMessages',
  'outageSeconds',
  'avgRate',
  'messageSize',
  'sizeUnit',
  'retentionDays',
  'compressionPct',
  'rf',
  'brokers',
];

export const SCENARIO_QUERY_KEYS = ['v', ...SCENARIO_FIELDS] as const;

export type ScenarioQueryKey = (typeof SCENARIO_QUERY_KEYS)[number];

export const DEFAULT_SCENARIO: KafkaScenario = {
  mode: 'partitions',
  peak: '12000',
  reservePct: '25',
  writeRate: '6000',
  rateInput: 'direct',
  consumerRate: '1500',
  batchSize: '150',
  batchMs: '100',
  batchParallelism: '1',
  rateBasis: 'estimate',
  secondGroupRate: '',
  partitions: '12',
  consumers: '12',
  lagInput: 'messages',
  lagMessages: '120000',
  outageSeconds: '60',
  avgRate: '6000',
  messageSize: '1',
  sizeUnit: 'KiB',
  retentionDays: '7',
  compressionPct: '100',
  rf: '3',
  brokers: '3',
};

export type ScenarioFieldError = 'required' | 'invalid';

export type ScenarioQueryStatus = 'default' | 'ok' | 'invalid' | 'unsupported_version';

export interface ScenarioQueryResult {
  status: ScenarioQueryStatus;
  scenario: KafkaScenario;
}

export interface MarkdownReportInput {
  lang: Lang;
  scenario: KafkaScenario;
  resultLines: readonly string[];
  warnings?: readonly string[];
  assumptions?: readonly string[];
}

const SCENARIO_FIELD_SET = new Set<string>(SCENARIO_FIELDS);
const MAX_NUMERIC_LENGTH = 24;
const INT_PATTERN = /^\d+$/;
const DECIMAL_PATTERN = /^\d+(?:\.\d+)?$/;

function isInList(list: readonly string[], value: string): boolean {
  return list.includes(value);
}

function parseStrictDecimal(value: string): number | null {
  if (value.length === 0 || value.length > MAX_NUMERIC_LENGTH || !DECIMAL_PATTERN.test(value)) {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseStrictInt(value: string): number | null {
  if (value.length === 0 || value.length > MAX_NUMERIC_LENGTH || !INT_PATTERN.test(value)) {
    return null;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function validateScenarioField(field: ScenarioField, value: string): ScenarioFieldError | null {
  if (typeof value !== 'string') return 'invalid';
  if (field === 'secondGroupRate' && value === '') return null;
  if (value === '') return 'required';

  switch (field) {
    case 'mode':
      return isInList(CALCULATOR_MODES, value) ? null : 'invalid';
    case 'rateInput':
      return isInList(RATE_INPUT_MODES, value) ? null : 'invalid';
    case 'rateBasis':
      return isInList(RATE_BASES, value) ? null : 'invalid';
    case 'lagInput':
      return isInList(LAG_INPUT_MODES, value) ? null : 'invalid';
    case 'sizeUnit':
      return isInList(MESSAGE_SIZE_UNITS, value) ? null : 'invalid';
    case 'batchSize':
    case 'batchParallelism':
    case 'partitions':
    case 'rf':
    case 'brokers': {
      const n = parseStrictInt(value);
      return n !== null && n >= 1 ? null : 'invalid';
    }
    case 'consumers': {
      const n = parseStrictInt(value);
      return n !== null && n >= 0 ? null : 'invalid';
    }
    case 'reservePct':
    case 'lagMessages':
    case 'outageSeconds': {
      const n = parseStrictDecimal(value);
      return n !== null && n >= 0 ? null : 'invalid';
    }
    case 'compressionPct': {
      const n = parseStrictDecimal(value);
      return n !== null && n > 0 && n <= 100 ? null : 'invalid';
    }
    case 'peak':
    case 'writeRate':
    case 'consumerRate':
    case 'batchMs':
    case 'secondGroupRate':
    case 'avgRate':
    case 'messageSize':
    case 'retentionDays': {
      const n = parseStrictDecimal(value);
      return n !== null && n > 0 ? null : 'invalid';
    }
  }
}

export function serializeScenarioToQuery(scenario: KafkaScenario): URLSearchParams | null {
  if (!scenario || typeof scenario !== 'object') return null;

  const params = new URLSearchParams();
  params.set('v', SCENARIO_VERSION);

  for (const field of SCENARIO_FIELDS) {
    const value = scenario[field];
    if (validateScenarioField(field, value) !== null) return null;
    if (field === 'secondGroupRate' && value === '') continue;
    params.set(field, value);
  }

  return params;
}

export function parseScenarioQuery(searchParams: URLSearchParams): ScenarioQueryResult {
  const entries = Array.from(searchParams.entries());
  if (entries.length === 0) {
    return { status: 'default', scenario: { ...DEFAULT_SCENARIO } };
  }

  const seen = new Set<string>();
  for (const [key] of entries) {
    if (seen.has(key)) {
      return { status: 'invalid', scenario: { ...DEFAULT_SCENARIO } };
    }
    seen.add(key);
  }

  const version = searchParams.get('v');
  if (version === null || version === '') {
    return { status: 'invalid', scenario: { ...DEFAULT_SCENARIO } };
  }
  if (version !== SCENARIO_VERSION) {
    return { status: 'unsupported_version', scenario: { ...DEFAULT_SCENARIO } };
  }

  const next: Record<ScenarioField, string> = { ...DEFAULT_SCENARIO };
  for (const [key, value] of entries) {
    if (key === 'v') continue;
    if (!SCENARIO_FIELD_SET.has(key)) {
      return { status: 'invalid', scenario: { ...DEFAULT_SCENARIO } };
    }
    const field = key as ScenarioField;
    if (validateScenarioField(field, value) !== null) {
      return { status: 'invalid', scenario: { ...DEFAULT_SCENARIO } };
    }
    next[field] = value;
  }

  return { status: 'ok', scenario: next as KafkaScenario };
}

const MARKDOWN_COPY: Record<
  Lang,
  {
    titlePrefix: string;
    modes: Record<CalculatorMode, string>;
    sections: {
      inputs: string;
      result: string;
      warnings: string;
      assumptions: string;
    };
    rateBasis: Record<RateBasis, string>;
    units: {
      msgPerSec: string;
      msg: string;
      ms: string;
      sec: string;
      days: string;
    };
    labels: {
      peak: string;
      incomingRate: string;
      reservePct: string;
      writeRate: string;
      consumerRate: string;
      batchSize: string;
      batchMs: string;
      batchParallelism: string;
      rateBasis: string;
      secondGroupRate: string;
      partitions: string;
      consumers: string;
      lagMessages: string;
      outageSeconds: string;
      avgRate: string;
      messageSize: string;
      retentionDays: string;
      compressionPct: string;
      rf: string;
      brokers: string;
    };
    assumptions: Record<CalculatorMode, readonly string[]>;
  }
> = {
  en: {
    titlePrefix: 'Kafka Topic Calculator',
    modes: {
      partitions: 'Partitions',
      fixed: 'Fixed Topic',
      lag: 'Lag & Recovery',
      storage: 'Storage',
    },
    sections: {
      inputs: 'Inputs',
      result: 'Result',
      warnings: 'Warnings',
      assumptions: 'Assumptions',
    },
    rateBasis: {
      estimate: 'estimate',
      measured: 'measured',
    },
    units: {
      msgPerSec: 'msg/s',
      msg: 'msg',
      ms: 'ms',
      sec: 's',
      days: 'days',
    },
    labels: {
      peak: 'Peak throughput',
      incomingRate: 'Incoming rate',
      reservePct: 'Reserve',
      writeRate: 'Producer write rate per partition',
      consumerRate: 'Consumer rate per partition',
      batchSize: 'Batch size',
      batchMs: 'Batch processing time',
      batchParallelism: 'Batch parallelism',
      rateBasis: 'Rate basis',
      secondGroupRate: 'Second consumer group rate',
      partitions: 'Partitions (P)',
      consumers: 'Consumers (C)',
      lagMessages: 'Accumulated lag',
      outageSeconds: 'Outage duration',
      avgRate: 'Average throughput',
      messageSize: 'Average message size',
      retentionDays: 'Retention',
      compressionPct: 'Size retained after compression',
      rf: 'Replication factor (RF)',
      brokers: 'Brokers',
    },
    assumptions: {
      partitions: [
        'Classic consumer groups: each group reads the full topic stream.',
        'Uniform key distribution across partitions; estimated rates are not a benchmark.',
      ],
      fixed: [
        'Analytical model assuming uniform traffic and maximally even partition assignment.',
        'Does not model rebalancing, broker failures, or key skew.',
      ],
      lag: [
        'Analytical recovery model based on the most loaded consumer under uniform traffic, not live broker monitoring.',
      ],
      storage: [
        'Delete retention only: excludes segment overhead, indexes, log compaction, and tiered storage.',
      ],
    },
  },
  ru: {
    titlePrefix: 'Калькулятор топика Kafka',
    modes: {
      partitions: 'Партиции',
      fixed: 'Фиксированный топик',
      lag: 'Отставание и восстановление',
      storage: 'Хранение',
    },
    sections: {
      inputs: 'Входные параметры',
      result: 'Результат',
      warnings: 'Предупреждения',
      assumptions: 'Допущения',
    },
    rateBasis: {
      estimate: 'оценка',
      measured: 'замер',
    },
    units: {
      msgPerSec: 'сообщ./с',
      msg: 'сообщ.',
      ms: 'мс',
      sec: 'с',
      days: 'дн.',
    },
    labels: {
      peak: 'Пиковый поток',
      incomingRate: 'Входящий поток',
      reservePct: 'Запас',
      writeRate: 'Скорость записи на партицию',
      consumerRate: 'Скорость потребителя на партицию',
      batchSize: 'Размер батча',
      batchMs: 'Время обработки батча',
      batchParallelism: 'Параллелизм батча',
      rateBasis: 'Источник скорости',
      secondGroupRate: 'Скорость второй группы потребителей',
      partitions: 'Партиции (P)',
      consumers: 'Потребители (C)',
      lagMessages: 'Накопленное отставание',
      outageSeconds: 'Длительность простоя',
      avgRate: 'Средний поток',
      messageSize: 'Средний размер сообщения',
      retentionDays: 'Срок хранения',
      compressionPct: 'Доля размера после сжатия',
      rf: 'Фактор репликации (RF)',
      brokers: 'Брокеры',
    },
    assumptions: {
      partitions: [
        'Классические consumer groups: каждая группа читает весь поток топика.',
        'Равномерное распределение ключей по партициям; оценочные значения не заменяют бенчмарк.',
      ],
      fixed: [
        'Аналитическая модель при равномерном трафике и максимально ровном назначении партиций.',
        'Без моделирования ребалансировки, отказов брокеров и перекоса ключей.',
      ],
      lag: [
        'Аналитическая модель восстановления по наиболее загруженному потребителю при равномерном трафике, не мониторинг брокеров.',
      ],
      storage: [
        'Только delete retention: без сегментного запаса, индексов, compaction и tiered storage.',
      ],
    },
  },
};

function activeFieldsForMode(scenario: KafkaScenario): ScenarioField[] {
  const rateFields: ScenarioField[] =
    scenario.rateInput === 'batch'
      ? ['rateInput', 'batchSize', 'batchMs', 'batchParallelism', 'rateBasis']
      : ['rateInput', 'consumerRate', 'rateBasis'];

  switch (scenario.mode) {
    case 'partitions':
      return ['mode', 'peak', 'reservePct', 'writeRate', ...rateFields, 'secondGroupRate'];
    case 'fixed':
      return ['mode', 'partitions', 'consumers', 'peak', 'reservePct', 'writeRate', ...rateFields];
    case 'lag':
      return [
        'mode',
        'partitions',
        'consumers',
        'peak',
        ...rateFields,
        'lagInput',
        scenario.lagInput === 'outage' ? 'outageSeconds' : 'lagMessages',
      ];
    case 'storage':
      return ['mode', 'avgRate', 'messageSize', 'sizeUnit', 'retentionDays', 'compressionPct', 'rf', 'brokers'];
  }
}

function buildRateInputLines(scenario: KafkaScenario, lang: Lang): string[] {
  const { labels, units, rateBasis } = MARKDOWN_COPY[lang];
  const lines =
    scenario.rateInput === 'batch'
      ? [
          `${labels.batchSize}: ${scenario.batchSize} ${units.msg}`,
          `${labels.batchMs}: ${scenario.batchMs} ${units.ms}`,
          `${labels.batchParallelism}: ${scenario.batchParallelism}`,
        ]
      : [`${labels.consumerRate}: ${scenario.consumerRate} ${units.msgPerSec}`];

  lines.push(`${labels.rateBasis}: ${rateBasis[scenario.rateBasis]}`);
  return lines;
}

function buildInputLines(scenario: KafkaScenario, lang: Lang): string[] {
  const { labels, units } = MARKDOWN_COPY[lang];

  switch (scenario.mode) {
    case 'partitions': {
      const lines = [
        `${labels.peak}: ${scenario.peak} ${units.msgPerSec}`,
        `${labels.reservePct}: ${scenario.reservePct}%`,
        `${labels.writeRate}: ${scenario.writeRate} ${units.msgPerSec}`,
        ...buildRateInputLines(scenario, lang),
      ];
      if (scenario.secondGroupRate !== '') {
        lines.push(`${labels.secondGroupRate}: ${scenario.secondGroupRate} ${units.msgPerSec}`);
      }
      return lines;
    }
    case 'fixed':
      return [
        `${labels.partitions}: ${scenario.partitions}`,
        `${labels.consumers}: ${scenario.consumers}`,
        `${labels.peak}: ${scenario.peak} ${units.msgPerSec}`,
        `${labels.reservePct}: ${scenario.reservePct}%`,
        `${labels.writeRate}: ${scenario.writeRate} ${units.msgPerSec}`,
        ...buildRateInputLines(scenario, lang),
      ];
    case 'lag':
      return [
        `${labels.partitions}: ${scenario.partitions}`,
        `${labels.consumers}: ${scenario.consumers}`,
        `${labels.incomingRate}: ${scenario.peak} ${units.msgPerSec}`,
        ...buildRateInputLines(scenario, lang),
        scenario.lagInput === 'outage'
          ? `${labels.outageSeconds}: ${scenario.outageSeconds} ${units.sec}`
          : `${labels.lagMessages}: ${scenario.lagMessages} ${units.msg}`,
      ];
    case 'storage':
      return [
        `${labels.avgRate}: ${scenario.avgRate} ${units.msgPerSec}`,
        `${labels.messageSize}: ${scenario.messageSize} ${scenario.sizeUnit}`,
        `${labels.retentionDays}: ${scenario.retentionDays} ${units.days}`,
        `${labels.compressionPct}: ${scenario.compressionPct}%`,
        `${labels.rf}: ${scenario.rf}`,
        `${labels.brokers}: ${scenario.brokers}`,
      ];
  }
}

function formatSection(heading: string, lines: readonly string[]): string {
  return `## ${heading}\n${lines.map((line) => `- ${line}`).join('\n')}`;
}

export function formatScenarioMarkdown(input: MarkdownReportInput): string | null {
  if (!input || (input.lang !== 'en' && input.lang !== 'ru') || !input.scenario) {
    return null;
  }
  if (validateScenarioField('mode', input.scenario.mode) !== null) {
    return null;
  }
  for (const field of activeFieldsForMode(input.scenario)) {
    if (validateScenarioField(field, input.scenario[field]) !== null) {
      return null;
    }
  }

  const resultLines = input.resultLines.map((line) => line.trim()).filter(Boolean);
  if (resultLines.length === 0) return null;

  const warnings = (input.warnings ?? []).map((line) => line.trim()).filter(Boolean);
  const copy = MARKDOWN_COPY[input.lang];
  const extraAssumptions = (input.assumptions ?? []).map((line) => line.trim()).filter(Boolean);
  const assumptions = [...copy.assumptions[input.scenario.mode], ...extraAssumptions];

  const blocks = [
    `# ${copy.titlePrefix}: ${copy.modes[input.scenario.mode]}`,
    formatSection(copy.sections.inputs, buildInputLines(input.scenario, input.lang)),
    formatSection(copy.sections.result, resultLines),
  ];

  if (warnings.length > 0) {
    blocks.push(formatSection(copy.sections.warnings, warnings));
  }

  blocks.push(formatSection(copy.sections.assumptions, assumptions));

  return blocks.join('\n\n');
}
