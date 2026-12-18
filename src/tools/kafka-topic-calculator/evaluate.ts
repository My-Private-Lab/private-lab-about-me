import { plural, type Lang } from '../../i18n';
import {
  convertBytes,
  estimateStorage,
  evaluateGroupCapacity,
  outageLag,
  projectLag,
  rateFromBatch,
  type ByteUnit,
} from './capacity';
import { messages, type KafkaMessages } from './messages';
import {
  DEFAULT_SCENARIO,
  formatScenarioMarkdown,
  serializeScenarioToQuery,
  validateScenarioField,
  type CalculatorMode,
  type KafkaScenario,
  type ScenarioField,
} from './scenario';
import { sizeTopic } from './sizing';

export const MODE_ORDER: readonly CalculatorMode[] = ['partitions', 'fixed', 'storage', 'lag'];

export const RESERVE_SHORTCUTS = ['0', '25', '50'] as const;
export const COMPRESSION_SHORTCUTS = ['100', '50', '35'] as const;

export const REFERENCE_LINKS = {
  confluent: 'https://docs.confluent.io/kafka/operations-tools/partition-determination.html',
  apache: 'https://kafka.apache.org/41/operations/basic-kafka-operations/',
} as const;

export type StorageUnitBase = 'iec' | 'si';

export type FieldErrorKey =
  | 'required'
  | 'positiveNumber'
  | 'nonNegativeNumber'
  | 'positiveInt'
  | 'nonNegativeInt'
  | 'compressionRange'
  | 'rfExceedsBrokers';

export type ActiveFieldErrors = Partial<Record<ScenarioField, FieldErrorKey>>;

export interface BreakdownRow {
  label: string;
  value: string;
  hint?: string;
}

export interface ComparisonVariantRow {
  id: 'min' | 'recommended' | 'user';
  variant: string;
  partitions: string;
  consumers: string;
  capacity: string;
  highlighted?: boolean;
}

export interface ComparisonModel {
  assumption: string;
  rows: ComparisonVariantRow[];
}

export interface FormulaItem {
  label: string;
  expression: string;
}

export interface EvaluatedResult {
  headline: string;
  subheadline: string;
  badge?: string;
  tone?: 'normal' | 'warning';
  derivedConsumerRateText?: string;
  breakdown: BreakdownRow[];
  comparison?: ComparisonModel;
  warnings: string[];
  formulas: FormulaItem[];
  methodologyNote: string;
  markdown: string;
  shareParams: URLSearchParams | null;
}

export type ScenarioEvaluation =
  | {
      ok: true;
      errors: ActiveFieldErrors;
      normalized: KafkaScenario;
      derivedConsumerRateText?: string;
      result: EvaluatedResult;
    }
  | {
      ok: false;
      errors: ActiveFieldErrors;
      normalized: KafkaScenario;
      derivedConsumerRateText?: string;
    };

const ENUM_FIELDS = new Set<ScenarioField>(['mode', 'rateInput', 'rateBasis', 'lagInput', 'sizeUnit']);

const ALL_SCENARIO_FIELDS = Object.keys(DEFAULT_SCENARIO) as ScenarioField[];

const IEC_SCALE: readonly { unit: ByteUnit; factor: number }[] = [
  { unit: 'TiB', factor: 1024 ** 4 },
  { unit: 'GiB', factor: 1024 ** 3 },
  { unit: 'MiB', factor: 1024 ** 2 },
  { unit: 'KiB', factor: 1024 },
  { unit: 'B', factor: 1 },
];

const SI_SCALE: readonly { unit: ByteUnit; factor: number }[] = [
  { unit: 'TB', factor: 1e12 },
  { unit: 'GB', factor: 1e9 },
  { unit: 'MB', factor: 1e6 },
  { unit: 'kB', factor: 1e3 },
  { unit: 'B', factor: 1 },
];

export const MODE_EXAMPLES: Record<CalculatorMode, Partial<KafkaScenario>> = {
  partitions: {
    mode: 'partitions',
    peak: '18000',
    reservePct: '25',
    writeRate: '7500',
    rateInput: 'direct',
    consumerRate: '1500',
    rateBasis: 'measured',
    secondGroupRate: '900',
    partitions: '24',
  },
  fixed: {
    mode: 'fixed',
    partitions: '12',
    consumers: '8',
    peak: '12000',
    reservePct: '25',
    writeRate: '6000',
    rateInput: 'direct',
    consumerRate: '1500',
    rateBasis: 'measured',
  },
  storage: {
    mode: 'storage',
    avgRate: '8000',
    messageSize: '2',
    sizeUnit: 'KiB',
    retentionDays: '14',
    compressionPct: '40',
    rf: '3',
    brokers: '6',
  },
  lag: {
    mode: 'lag',
    partitions: '12',
    consumers: '12',
    peak: '12000',
    writeRate: '6000',
    rateInput: 'direct',
    consumerRate: '1500',
    rateBasis: 'measured',
    lagInput: 'outage',
    outageSeconds: '180',
  },
};

export function defaultBaseForSizeUnit(sizeUnit: KafkaScenario['sizeUnit']): StorageUnitBase {
  return sizeUnit === 'kB' || sizeUnit === 'MB' ? 'si' : 'iec';
}

export function normalizeFieldInput(field: ScenarioField, raw: string): string {
  if (typeof raw !== 'string') return '';
  if (ENUM_FIELDS.has(field)) return raw;
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  const commaMatch = /^(\d+),(\d+)$/.exec(trimmed);
  if (commaMatch) {
    return `${commaMatch[1]}.${commaMatch[2]}`;
  }
  return trimmed;
}

export function normalizeScenario(raw: KafkaScenario): KafkaScenario {
  const next = { ...raw };
  for (const field of ALL_SCENARIO_FIELDS) {
    (next as Record<ScenarioField, string>)[field] = normalizeFieldInput(field, raw[field]);
  }
  return next;
}

export function getActiveFields(scenario: KafkaScenario): ScenarioField[] {
  const rateFields: ScenarioField[] =
    scenario.rateInput === 'batch'
      ? ['rateInput', 'batchSize', 'batchMs', 'batchParallelism', 'rateBasis']
      : ['rateInput', 'consumerRate', 'rateBasis'];

  switch (scenario.mode) {
    case 'partitions':
      return ['mode', 'peak', 'reservePct', 'writeRate', ...rateFields, 'secondGroupRate', 'partitions'];
    case 'fixed':
      return ['mode', 'partitions', 'consumers', 'peak', 'reservePct', 'writeRate', ...rateFields];
    case 'lag':
      return [
        'mode',
        'partitions',
        'consumers',
        'peak',
        'writeRate',
        ...rateFields,
        'lagInput',
        scenario.lagInput === 'outage' ? 'outageSeconds' : 'lagMessages',
      ];
    case 'storage':
      return ['mode', 'avgRate', 'messageSize', 'sizeUnit', 'retentionDays', 'compressionPct', 'rf', 'brokers'];
  }
}

export function getSecondaryFieldsForMode(scenario: KafkaScenario): ScenarioField[] {
  if (scenario.mode === 'storage') return [];
  const base: ScenarioField[] =
    scenario.rateInput === 'batch'
      ? ['rateInput', 'batchSize', 'batchMs', 'batchParallelism', 'rateBasis']
      : ['rateInput', 'rateBasis'];
  if (scenario.mode === 'partitions') {
    base.push('secondGroupRate', 'partitions');
  }
  return base;
}

function mapInvalidFieldError(field: ScenarioField): FieldErrorKey {
  switch (field) {
    case 'batchSize':
    case 'batchParallelism':
    case 'partitions':
    case 'rf':
    case 'brokers':
      return 'positiveInt';
    case 'consumers':
      return 'nonNegativeInt';
    case 'reservePct':
    case 'lagMessages':
    case 'outageSeconds':
      return 'nonNegativeNumber';
    case 'compressionPct':
      return 'compressionRange';
    default:
      return 'positiveNumber';
  }
}

export function validateActiveFields(normalized: KafkaScenario): ActiveFieldErrors {
  const errors: ActiveFieldErrors = {};
  const active = getActiveFields(normalized);

  for (const field of active) {
    const err = validateScenarioField(field, normalized[field]);
    if (err === 'required') {
      errors[field] = 'required';
    } else if (err === 'invalid') {
      errors[field] = mapInvalidFieldError(field);
    }
  }

  if (normalized.mode === 'storage' && !errors.rf && !errors.brokers) {
    const rf = Number(normalized.rf);
    const brokers = Number(normalized.brokers);
    if (rf > brokers) {
      errors.rf = 'rfExceedsBrokers';
    }
  }

  if (
    normalized.mode !== 'storage' &&
    normalized.rateInput === 'batch' &&
    !errors.batchSize &&
    !errors.batchMs &&
    !errors.batchParallelism
  ) {
    const derived = rateFromBatch(
      Number(normalized.batchSize),
      Number(normalized.batchMs),
      Number(normalized.batchParallelism),
    );
    if (derived === null || derived <= 0) {
      errors.batchMs = 'positiveNumber';
    }
  }

  return errors;
}

export function buildShareableScenario(normalized: KafkaScenario, errors: ActiveFieldErrors): KafkaScenario | null {
  if (Object.keys(errors).length > 0) return null;
  const activeSet = new Set<ScenarioField>(getActiveFields(normalized));
  const sanitized: Record<ScenarioField, string> = { ...normalized };

  for (const field of ALL_SCENARIO_FIELDS) {
    if (activeSet.has(field)) continue;
    if (validateScenarioField(field, sanitized[field]) !== null) {
      sanitized[field] = DEFAULT_SCENARIO[field];
    }
  }

  return sanitized as KafkaScenario;
}

function formatNum(value: number, lang: Lang, maxDecimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat(lang, {
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

function formatRate(value: number, lang: Lang, copy: KafkaMessages): string {
  return `${formatNum(value, lang, 2)} ${copy.units.msgPerSec}`;
}

function formatCount(count: number, lang: Lang, forms: KafkaMessages['plurals']['partitions']): string {
  return `${formatNum(count, lang, 0)} ${plural(lang, count, forms)}`;
}

export function formatBytesDirect(rawBytes: number, base: StorageUnitBase, lang: Lang): string {
  const scale = base === 'si' ? SI_SCALE : IEC_SCALE;
  let chosen: ByteUnit = 'B';
  if (rawBytes > 0) {
    for (const item of scale) {
      if (rawBytes >= item.factor) {
        chosen = item.unit;
        break;
      }
    }
  }
  const converted = convertBytes(rawBytes, chosen, 'B') ?? 0;
  const formatted = formatNum(converted, lang, chosen === 'B' ? 0 : 2);
  return `${formatted} ${chosen}`;
}

function formatDuration(seconds: number, lang: Lang, copy: KafkaMessages): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return `0 ${copy.units.sec}`;
  }
  if (seconds < 60) {
    return `${formatNum(seconds, lang, seconds < 10 ? 2 : 1)} ${copy.units.sec}`;
  }
  const rounded = Math.ceil(seconds);
  const mins = Math.floor(rounded / 60);
  const remSec = rounded % 60;
  if (mins < 60) {
    const human =
      lang === 'ru'
        ? remSec > 0
          ? `${mins} мин ${remSec} с`
          : `${mins} мин`
        : remSec > 0
          ? `${mins}m ${remSec}s`
          : `${mins}m`;
    return `${human} (${formatNum(seconds, lang, 1)} ${copy.units.sec})`;
  }
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  const human =
    lang === 'ru'
      ? remMins > 0
        ? `${hours} ч ${remMins} мин`
        : `${hours} ч`
      : remMins > 0
        ? `${hours}h ${remMins}m`
        : `${hours}h`;
  return `${human} (${formatNum(seconds, lang, 0)} ${copy.units.sec})`;
}

function resolveEffectiveConsumerRate(normalized: KafkaScenario): number | null {
  if (normalized.rateInput === 'batch') {
    const batchSize = Number(normalized.batchSize);
    const batchMs = Number(normalized.batchMs);
    const parallelism = Number(normalized.batchParallelism);
    if (
      validateScenarioField('batchSize', normalized.batchSize) !== null ||
      validateScenarioField('batchMs', normalized.batchMs) !== null ||
      validateScenarioField('batchParallelism', normalized.batchParallelism) !== null
    ) {
      return null;
    }
    return rateFromBatch(batchSize, batchMs, parallelism);
  }
  if (validateScenarioField('consumerRate', normalized.consumerRate) !== null) {
    return null;
  }
  return Number(normalized.consumerRate);
}

function buildRateFormula(
  normalized: KafkaScenario,
  effectiveRate: number,
  lang: Lang,
  copy: KafkaMessages,
): FormulaItem | null {
  if (normalized.rateInput !== 'batch') return null;
  return {
    label: copy.fields.derivedConsumerRate,
    expression: `rate = 1000 * ${normalized.batchSize} * ${normalized.batchParallelism} / ${normalized.batchMs} = ${formatRate(effectiveRate, lang, copy)}`,
  };
}

export function evaluateScenario(
  raw: KafkaScenario,
  lang: Lang,
  storageBase: StorageUnitBase,
): ScenarioEvaluation {
  const copy = messages[lang];
  const normalized = normalizeScenario(raw);
  const errors = validateActiveFields(normalized);

  const previewRate =
    normalized.mode !== 'storage' && normalized.rateInput === 'batch'
      ? resolveEffectiveConsumerRate(normalized)
      : null;
  const derivedConsumerRateText =
    previewRate !== null && previewRate > 0 ? formatRate(previewRate, lang, copy) : undefined;

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, normalized, derivedConsumerRateText };
  }

  const shareableScenario = buildShareableScenario(normalized, errors);
  const shareParams = shareableScenario ? serializeScenarioToQuery(shareableScenario) : null;

  if (normalized.mode === 'partitions') {
    const peak = Number(normalized.peak);
    const reservePct = Number(normalized.reservePct);
    const writeRate = Number(normalized.writeRate);
    const rate1 = resolveEffectiveConsumerRate(normalized);
    const hasGroup2 = normalized.secondGroupRate !== '';
    const rate2 = hasGroup2 ? Number(normalized.secondGroupRate) : null;

    if (rate1 === null || (hasGroup2 && (rate2 === null || !Number.isFinite(rate2) || rate2 <= 0))) {
      return {
        ok: false,
        errors: { consumerRate: 'positiveNumber' },
        normalized,
        derivedConsumerRateText,
      };
    }

    const rates = rate2 !== null ? [rate1, rate2] : [rate1];
    const sizing = sizeTopic(peak, reservePct, writeRate, rates);
    if (!sizing) {
      return {
        ok: false,
        errors: { peak: 'positiveNumber' },
        normalized,
        derivedConsumerRateText,
      };
    }

    const r1 = sizing.reads[0];
    const r2 = sizing.reads.length > 1 ? sizing.reads[1] : null;
    const maxRead = r2 !== null ? Math.max(r1, r2) : r1;

    let subheadline: string;
    if (sizing.write > maxRead) {
      subheadline = copy.sizing.bottleneckWrite(sizing.write, maxRead);
    } else if (sizing.write === maxRead) {
      subheadline = copy.sizing.bottleneckTie(sizing.recommended);
    } else if (r2 !== null && r2 > r1) {
      subheadline = copy.sizing.bottleneckGroup2(r2, r1, sizing.write);
    } else if (r2 !== null && r2 === r1) {
      subheadline = copy.sizing.bottleneckBothGroups(r1, sizing.write);
    } else {
      subheadline = copy.sizing.bottleneckGroup1(r1, sizing.write);
    }

    const headline = formatCount(sizing.recommended, lang, copy.plurals.partitions);
    const minText = formatCount(sizing.minimum, lang, copy.plurals.partitions);

    const breakdown: BreakdownRow[] = [];
    if (normalized.rateInput === 'batch') {
      breakdown.push({
        label: copy.fields.derivedConsumerRate,
        value: formatRate(rate1, lang, copy),
      });
    }
    breakdown.push(
      {
        label: copy.sizing.targetStream,
        value: formatRate(sizing.target, lang, copy),
      },
      {
        label: copy.sizing.writePartitions,
        value: formatCount(sizing.write, lang, copy.plurals.partitions),
      },
      {
        label: copy.sizing.group1Partitions,
        value: formatCount(r1, lang, copy.plurals.partitions),
      },
    );
    if (r2 !== null) {
      breakdown.push({
        label: copy.sizing.group2Partitions,
        value: formatCount(r2, lang, copy.plurals.partitions),
      });
    }
    breakdown.push(
      {
        label: copy.sizing.minWithoutReserve,
        value: minText,
      },
      {
        label: copy.sizing.recommendedWithReserve(formatNum(reservePct, lang, 2)),
        value: headline,
      },
      {
        label: copy.sizing.peakPerPartition,
        value: formatRate(peak / sizing.recommended, lang, copy),
      },
      {
        label: copy.sizing.targetPerPartition,
        value: formatRate(sizing.target / sizing.recommended, lang, copy),
      },
    );

    const minEffectiveRate = rate2 !== null ? Math.min(rate1, rate2) : rate1;
    const perPartitionLimit = Math.min(writeRate, minEffectiveRate);
    const userP = Number(normalized.partitions);
    const userCapacity = userP * perPartitionLimit;
    if (!Number.isFinite(userCapacity)) {
      return {
        ok: false,
        errors: { partitions: 'positiveInt' },
        normalized,
        derivedConsumerRateText,
      };
    }

    const describePartitionsConsumers = (count: number) =>
      rate2 !== null
        ? copy.comparison.twoGroupsOnePerPartition(count)
        : copy.comparison.onePerPartition(formatCount(count, lang, copy.plurals.consumers));

    const comparisonRows: ComparisonVariantRow[] = [
      {
        id: 'min',
        variant: copy.comparison.minLabel,
        partitions: formatNum(sizing.minimum, lang, 0),
        consumers: describePartitionsConsumers(sizing.minimum),
        capacity: formatRate(sizing.minimum * perPartitionLimit, lang, copy),
      },
      {
        id: 'recommended',
        variant: copy.comparison.recLabel(formatNum(reservePct, lang, 2)),
        partitions: formatNum(sizing.recommended, lang, 0),
        consumers: describePartitionsConsumers(sizing.recommended),
        capacity: formatRate(sizing.recommended * perPartitionLimit, lang, copy),
        highlighted: true,
      },
      {
        id: 'user',
        variant: copy.comparison.userPartitionsLabel(userP),
        partitions: formatNum(userP, lang, 0),
        consumers: describePartitionsConsumers(userP),
        capacity: formatRate(userCapacity, lang, copy),
      },
    ];

    const warnings: string[] = [];
    if (normalized.rateBasis === 'estimate') {
      warnings.push(copy.warnings.estimateBasis);
    }
    if (normalized.rateInput === 'batch' && Number(normalized.batchParallelism) > 1) {
      warnings.push(copy.warnings.batchParallelism(normalized.batchParallelism));
    }
    if (sizing.recommended > 1) {
      warnings.push(copy.warnings.globalOrderAndSkew);
    }
    warnings.push(copy.warnings.noBrokerRounding);

    const formulas: FormulaItem[] = [];
    const batchFormula = buildRateFormula(normalized, rate1, lang, copy);
    if (batchFormula) formulas.push(batchFormula);
    formulas.push(
      {
        label: 'T',
        expression: `T = ${formatNum(peak, lang)} * (1 + ${formatNum(reservePct, lang)} / 100) = ${formatRate(sizing.target, lang, copy)}`,
      },
      {
        label: 'W',
        expression: `W = ceil(${formatNum(sizing.target, lang)} / ${formatNum(writeRate, lang)}) = ${sizing.write}`,
      },
      {
        label: 'R1',
        expression: `R1 = ceil(${formatNum(sizing.target, lang)} / ${formatNum(rate1, lang)}) = ${r1}`,
      },
    );
    if (rate2 !== null && r2 !== null) {
      formulas.push({
        label: 'R2',
        expression: `R2 = ceil(${formatNum(sizing.target, lang)} / ${formatNum(rate2, lang)}) = ${r2}`,
      });
    }
    formulas.push(
      {
        label: 'N_min',
        expression:
          rate2 !== null
            ? `N_min = max(ceil(${formatNum(peak, lang)} / ${formatNum(writeRate, lang)}), ceil(${formatNum(peak, lang)} / ${formatNum(rate1, lang)}), ceil(${formatNum(peak, lang)} / ${formatNum(rate2, lang)})) = ${sizing.minimum}`
            : `N_min = max(ceil(${formatNum(peak, lang)} / ${formatNum(writeRate, lang)}), ceil(${formatNum(peak, lang)} / ${formatNum(rate1, lang)})) = ${sizing.minimum}`,
      },
      {
        label: 'N',
        expression:
          r2 !== null
            ? `N = max(${sizing.write}, ${r1}, ${r2}) = ${sizing.recommended}`
            : `N = max(${sizing.write}, ${r1}) = ${sizing.recommended}`,
      },
    );

    const resultLines = [
      `${copy.sections.primaryAnswer}: ${headline}`,
      subheadline,
      ...breakdown.map((row) => `${row.label}: ${row.value}`),
    ];

    const comparisonAssumption = copy.comparison.assumptionNotePartitions(
      formatRate(rate1, lang, copy),
      rate2 !== null ? formatRate(rate2, lang, copy) : null,
    );

    const markdown =
      formatScenarioMarkdown({
        lang,
        scenario: normalized,
        resultLines,
        warnings,
        assumptions: [comparisonAssumption],
      }) ?? '';

    return {
      ok: true,
      errors,
      normalized,
      derivedConsumerRateText,
      result: {
        headline,
        subheadline,
        badge: copy.sizing.minBadge(minText),
        derivedConsumerRateText,
        breakdown,
        comparison: {
          assumption: comparisonAssumption,
          rows: comparisonRows,
        },
        warnings,
        formulas,
        methodologyNote: copy.methodology.partitionsNote,
        markdown,
        shareParams,
      },
    };
  }

  if (normalized.mode === 'fixed') {
    const partitions = Number(normalized.partitions);
    const consumers = Number(normalized.consumers);
    const peak = Number(normalized.peak);
    const reservePct = Number(normalized.reservePct);
    const writeRate = Number(normalized.writeRate);
    const rate = resolveEffectiveConsumerRate(normalized);

    if (rate === null) {
      return {
        ok: false,
        errors: { consumerRate: 'positiveNumber' },
        normalized,
        derivedConsumerRateText,
      };
    }

    const cap = evaluateGroupCapacity(partitions, consumers, rate, writeRate, peak);
    const sizing = sizeTopic(peak, reservePct, writeRate, [rate]);
    if (!cap || !sizing) {
      return {
        ok: false,
        errors: { peak: 'positiveNumber' },
        normalized,
        derivedConsumerRateText,
      };
    }

    const effectiveCapacity = Math.min(cap.writeCapacity, cap.sustainableRate);
    const headline =
      consumers === 0 ? copy.fixed.stoppedHeadline : formatRate(effectiveCapacity, lang, copy);

    let subheadline: string;
    if (consumers === 0) {
      subheadline = copy.fixed.bottleneckStopped;
    } else if (cap.writeCapacity < cap.sustainableRate) {
      subheadline = copy.fixed.bottleneckWrite(
        formatRate(cap.writeCapacity, lang, copy),
        formatRate(cap.sustainableRate, lang, copy),
      );
    } else if (cap.sustainableRate < cap.writeCapacity) {
      subheadline = copy.fixed.bottleneckRead(cap.maxAssignedPartitions, partitions);
    } else {
      subheadline = copy.fixed.bottleneckBalanced;
    }

    const deficit = peak - effectiveCapacity;
    const badge =
      deficit > 0
        ? copy.fixed.peakDeficitBadge(formatRate(deficit, lang, copy))
        : copy.fixed.peakCoveredBadge(formatRate(peak, lang, copy));

    const minWorkersText =
      cap.writeCapacity < peak
        ? copy.fixed.minConsumersWriteLimited
        : cap.minConsumersForPeak === null
          ? copy.fixed.minConsumersInsufficientP
          : formatCount(cap.minConsumersForPeak, lang, copy.plurals.consumers);

    const utilizationText =
      consumers === 0 || cap.sustainableRate === 0
        ? copy.fixed.peakUtilizationStopped
        : `${formatNum((peak / cap.sustainableRate) * 100, lang, 1)}%`;

    const breakdown: BreakdownRow[] = [];
    if (normalized.rateInput === 'batch') {
      breakdown.push({
        label: copy.fields.derivedConsumerRate,
        value: formatRate(rate, lang, copy),
      });
    }
    breakdown.push(
      {
        label: copy.fixed.writeCeiling,
        value: formatRate(cap.writeCapacity, lang, copy),
      },
      {
        label: copy.fixed.sustainableRead,
        value: formatRate(cap.sustainableRate, lang, copy),
      },
      {
        label: copy.fixed.busiestConsumer,
        value:
          consumers === 0
            ? '0'
            : copy.fixed.busiestConsumerValue(
                cap.maxAssignedPartitions,
                formatRate(rate / cap.maxAssignedPartitions, lang, copy),
              ),
      },
      {
        label: copy.fixed.idleConsumers,
        value: formatCount(cap.idleConsumers, lang, copy.plurals.consumers),
      },
      {
        label: copy.fixed.peakUtilization,
        value: utilizationText,
      },
      {
        label: copy.fixed.minConsumersForPeak,
        value: minWorkersText,
      },
    );

    const perPartitionLimit = Math.min(writeRate, rate);
    const currentConsumersDesc =
      consumers === 0
        ? copy.comparison.fixedConsumersStopped
        : copy.comparison.fixedConsumersAssigned(
            formatCount(consumers, lang, copy.plurals.consumers),
            cap.maxAssignedPartitions,
            cap.idleConsumers,
          );

    const comparisonRows: ComparisonVariantRow[] = [
      {
        id: 'min',
        variant: copy.comparison.minLabel,
        partitions: formatNum(sizing.minimum, lang, 0),
        consumers: copy.comparison.onePerPartition(
          formatCount(sizing.minimum, lang, copy.plurals.consumers),
        ),
        capacity: formatRate(sizing.minimum * perPartitionLimit, lang, copy),
      },
      {
        id: 'recommended',
        variant: copy.comparison.recLabel(formatNum(reservePct, lang, 2)),
        partitions: formatNum(sizing.recommended, lang, 0),
        consumers: copy.comparison.onePerPartition(
          formatCount(sizing.recommended, lang, copy.plurals.consumers),
        ),
        capacity: formatRate(sizing.recommended * perPartitionLimit, lang, copy),
      },
      {
        id: 'user',
        variant: copy.comparison.currentTopicLabel(partitions, consumers),
        partitions: formatNum(partitions, lang, 0),
        consumers: currentConsumersDesc,
        capacity: formatRate(effectiveCapacity, lang, copy),
        highlighted: true,
      },
    ];

    const warnings: string[] = [];
    if (consumers === 0) {
      warnings.push(copy.warnings.consumersZero);
    }
    if (cap.idleConsumers > 0) {
      warnings.push(copy.warnings.idleConsumers(cap.idleConsumers, partitions));
    }
    if (consumers > 0 && consumers < partitions && partitions % consumers !== 0) {
      warnings.push(copy.warnings.unevenAssignment(partitions, consumers, cap.maxAssignedPartitions));
    }
    if (effectiveCapacity < peak) {
      warnings.push(
        copy.warnings.peakExceedsCapacity(
          formatRate(peak, lang, copy),
          formatRate(effectiveCapacity, lang, copy),
        ),
      );
    }
    if (partitions > sizing.recommended) {
      warnings.push(copy.warnings.noInPlaceShrink(partitions, sizing.recommended));
    }
    if (partitions > 1) {
      warnings.push(copy.warnings.globalOrderAndSkew);
    }
    if (normalized.rateBasis === 'estimate') {
      warnings.push(copy.warnings.estimateBasis);
    }
    if (normalized.rateInput === 'batch' && Number(normalized.batchParallelism) > 1) {
      warnings.push(copy.warnings.batchParallelism(normalized.batchParallelism));
    }

    const formulas: FormulaItem[] = [];
    const batchFormula = buildRateFormula(normalized, rate, lang, copy);
    if (batchFormula) formulas.push(batchFormula);
    formulas.push({
      label: 'W_cap',
      expression: `W_cap = ${partitions} * ${formatNum(writeRate, lang)} = ${formatRate(cap.writeCapacity, lang, copy)}`,
    });
    if (consumers === 0) {
      formulas.push({
        label: 'R_cap',
        expression: `R_cap = 0 (C = 0)`,
      });
    } else {
      formulas.push(
        {
          label: 'm',
          expression: `m = ceil(${partitions} / ${consumers}) = ${cap.maxAssignedPartitions}`,
        },
        {
          label: 'R_cap',
          expression: `R_cap = ${partitions} * ${formatNum(rate, lang)} / ${cap.maxAssignedPartitions} = ${formatRate(cap.sustainableRate, lang, copy)}`,
        },
      );
    }
    formulas.push({
      label: 'Cap',
      expression: `Cap = min(${formatNum(cap.writeCapacity, lang)}, ${formatNum(cap.sustainableRate, lang)}) = ${formatRate(effectiveCapacity, lang, copy)}`,
    });

    const comparisonAssumption = copy.comparison.assumptionNoteFixed(formatRate(rate, lang, copy));
    const resultLines = [
      `${copy.sections.primaryAnswer}: ${headline}`,
      subheadline,
      ...breakdown.map((row) => `${row.label}: ${row.value}`),
    ];

    const markdown =
      formatScenarioMarkdown({
        lang,
        scenario: normalized,
        resultLines,
        warnings,
        assumptions: [comparisonAssumption],
      }) ?? '';

    return {
      ok: true,
      errors,
      normalized,
      derivedConsumerRateText,
      result: {
        headline,
        subheadline,
        badge,
        tone: deficit > 0 || consumers === 0 ? 'warning' : 'normal',
        derivedConsumerRateText,
        breakdown,
        comparison: {
          assumption: comparisonAssumption,
          rows: comparisonRows,
        },
        warnings,
        formulas,
        methodologyNote: copy.methodology.fixedNote,
        markdown,
        shareParams,
      },
    };
  }

  if (normalized.mode === 'storage') {
    const avgRate = Number(normalized.avgRate);
    const messageSize = Number(normalized.messageSize);
    const sizeUnit = normalized.sizeUnit;
    const retentionDays = Number(normalized.retentionDays);
    const retentionSeconds = retentionDays * 86400;
    const compressionPct = Number(normalized.compressionPct);
    const compressionRatio = compressionPct / 100;
    const rf = Number(normalized.rf);
    const brokers = Number(normalized.brokers);

    const est = estimateStorage({
      avgRate,
      messageSize,
      sizeUnit,
      retentionSeconds,
      compressionRatio,
      rf,
      brokers,
    });

    if (!est) {
      return {
        ok: false,
        errors: { avgRate: 'positiveNumber' },
        normalized,
      };
    }

    const altBase: StorageUnitBase = storageBase === 'iec' ? 'si' : 'iec';
    const headline = formatBytesDirect(est.physicalBytes, storageBase, lang);
    const altTotal = formatBytesDirect(est.physicalBytes, altBase, lang);
    const perBrokerText = formatBytesDirect(est.bytesPerBroker, storageBase, lang);
    const streamText = `${formatBytesDirect(est.bytesPerSec, storageBase, lang)}${copy.units.bytesPerSecSuffix}`;
    const dailyText = formatBytesDirect(est.bytesPerDay, storageBase, lang);
    const logicalText = formatBytesDirect(est.logicalBytes, storageBase, lang);

    const subheadline = copy.storage.subtitle(
      formatNum(rf, lang, 0),
      formatCount(brokers, lang, copy.plurals.brokers),
      altTotal,
    );

    const breakdown: BreakdownRow[] = [
      {
        label: copy.storage.compressedStream,
        value: streamText,
      },
      {
        label: copy.storage.dailyVolume,
        value: dailyText,
      },
      {
        label: copy.storage.logicalVolume,
        value: logicalText,
      },
      {
        label: copy.storage.physicalVolume,
        value: `${headline} (${altTotal})`,
      },
      {
        label: copy.storage.averagePerBroker,
        value: perBrokerText,
      },
    ];

    const warnings: string[] = [copy.warnings.storageDeleteOnly];
    if (rf === 1) {
      warnings.push(copy.warnings.rfOne);
    } else if (rf === 2) {
      warnings.push(copy.warnings.rfTwo);
    }

    const rawBytesPerMsg = convertBytes(messageSize, 'B', sizeUnit) ?? 0;
    const formulas: FormulaItem[] = [
      {
        label: 'msg_B',
        expression: `${formatNum(messageSize, lang, 4)} ${sizeUnit} = ${formatNum(rawBytesPerMsg, lang, 2)} B`,
      },
      {
        label: 'stream',
        expression: `${formatNum(avgRate, lang)} * ${formatNum(rawBytesPerMsg, lang, 2)} B * (${formatNum(compressionPct, lang)} / 100) = ${streamText}`,
      },
      {
        label: 'logical',
        expression: `stream * (${formatNum(retentionDays, lang)} * 86400) = ${logicalText}`,
      },
      {
        label: 'physical',
        expression: `logical * ${rf} = ${headline}`,
      },
      {
        label: 'broker',
        expression: `physical / ${brokers} = ${perBrokerText}`,
      },
    ];

    const resultLines = [
      `${copy.sections.primaryAnswer}: ${headline}`,
      ...breakdown.map((row) => `${row.label}: ${row.value}`),
    ];

    const markdown =
      formatScenarioMarkdown({
        lang,
        scenario: normalized,
        resultLines,
        warnings,
      }) ?? '';

    return {
      ok: true,
      errors,
      normalized,
      result: {
        headline,
        subheadline,
        badge: copy.storage.perBrokerBadge(perBrokerText),
        breakdown,
        warnings,
        formulas,
        methodologyNote: copy.methodology.storageNote,
        markdown,
        shareParams,
      },
    };
  }

  // Mode: 'lag'
  const partitions = Number(normalized.partitions);
  const consumers = Number(normalized.consumers);
  const incomingRate = Number(normalized.peak);
  const writeRate = Number(normalized.writeRate);
  const rate = resolveEffectiveConsumerRate(normalized);

  if (rate === null) {
    return {
      ok: false,
      errors: { consumerRate: 'positiveNumber' },
      normalized,
      derivedConsumerRateText,
    };
  }

  const writeCapacity = partitions * writeRate;
  if (!Number.isFinite(writeCapacity)) {
    return {
      ok: false,
      errors: { writeRate: 'positiveNumber' },
      normalized,
      derivedConsumerRateText,
    };
  }

  const outageSec = normalized.lagInput === 'outage' ? Number(normalized.outageSeconds) : null;
  const initialLag =
    outageSec !== null ? outageLag(incomingRate, outageSec) : Number(normalized.lagMessages);

  if (initialLag === null || !Number.isFinite(initialLag)) {
    return {
      ok: false,
      errors: {
        [normalized.lagInput === 'outage' ? 'outageSeconds' : 'lagMessages']: 'nonNegativeNumber',
      },
      normalized,
      derivedConsumerRateText,
    };
  }

  const proj = projectLag(partitions, consumers, rate, incomingRate, initialLag);
  if (!proj) {
    return {
      ok: false,
      errors: { peak: 'positiveNumber' },
      normalized,
      derivedConsumerRateText,
    };
  }

  const maxAssigned = consumers === 0 ? 0 : Math.ceil(partitions / consumers);
  const sustainableRead = consumers === 0 ? 0 : (partitions * rate) / maxAssigned;
  const netMargin = Math.max(0, sustainableRead - incomingRate);

  let headline: string;
  let subheadline: string;
  let tone: 'normal' | 'warning' = 'normal';

  if (proj.growthPerSec > 0) {
    const growthText = formatRate(proj.growthPerSec, lang, copy);
    headline = copy.lag.growingHeadline(growthText);
    subheadline =
      consumers === 0 ? copy.lag.statusStopped(growthText) : copy.lag.statusDeficit(growthText);
    tone = 'warning';
  } else if (initialLag === 0) {
    headline = copy.lag.noBacklogHeadline;
    subheadline = copy.lag.statusNoBacklog(formatRate(netMargin, lang, copy));
  } else if (proj.recoverySeconds === null) {
    headline = copy.lag.steadyHeadline;
    subheadline = copy.lag.statusSteady(formatRate(sustainableRead, lang, copy));
    tone = 'warning';
  } else {
    headline = formatDuration(proj.recoverySeconds, lang, copy);
    subheadline = copy.lag.statusRecovering(formatRate(netMargin, lang, copy), maxAssigned);
  }

  if (incomingRate > writeCapacity) {
    tone = 'warning';
  }

  const initialBacklogValue = `${formatNum(initialLag, lang, 0)} ${copy.units.msg}`;
  const breakdown: BreakdownRow[] = [];
  if (normalized.rateInput === 'batch') {
    breakdown.push({
      label: copy.fields.derivedConsumerRate,
      value: formatRate(rate, lang, copy),
    });
  }
  breakdown.push(
    {
      label: copy.lag.initialBacklog,
      value: initialBacklogValue,
      hint:
        outageSec !== null
          ? copy.lag.derivedFromOutage(formatNum(outageSec, lang, 1))
          : undefined,
    },
    {
      label: copy.lag.incomingStream,
      value: formatRate(incomingRate, lang, copy),
    },
    {
      label: copy.lag.sustainableRead,
      value: formatRate(sustainableRead, lang, copy),
    },
  );
  if (proj.growthPerSec > 0) {
    breakdown.push({
      label: copy.lag.lagGrowth,
      value: `+${formatRate(proj.growthPerSec, lang, copy)}`,
    });
  } else {
    breakdown.push({
      label: copy.lag.netDrain,
      value: formatRate(netMargin, lang, copy),
    });
  }
  breakdown.push(
    {
      label: copy.lag.writeCeiling,
      value: formatRate(writeCapacity, lang, copy),
    },
    {
      label: copy.lag.recoveryTime,
      value:
        proj.recoverySeconds !== null
          ? formatDuration(proj.recoverySeconds, lang, copy)
          : copy.lag.notRecovering,
    },
  );

  const warnings: string[] = [];
  if (incomingRate > writeCapacity) {
    warnings.push(
      copy.warnings.writeDeficitInLag(
        formatRate(incomingRate, lang, copy),
        formatRate(writeCapacity, lang, copy),
      ),
    );
  }
  if (consumers === 0) {
    warnings.push(copy.warnings.consumersZero);
  } else if (consumers > partitions) {
    warnings.push(copy.warnings.idleConsumers(consumers - partitions, partitions));
  } else if (partitions % consumers !== 0) {
    warnings.push(copy.warnings.unevenAssignment(partitions, consumers, maxAssigned));
  }
  if (normalized.rateBasis === 'estimate') {
    warnings.push(copy.warnings.estimateBasis);
  }
  if (normalized.rateInput === 'batch' && Number(normalized.batchParallelism) > 1) {
    warnings.push(copy.warnings.batchParallelism(normalized.batchParallelism));
  }

  const formulas: FormulaItem[] = [];
  const batchFormula = buildRateFormula(normalized, rate, lang, copy);
  if (batchFormula) formulas.push(batchFormula);
  formulas.push({
    label: 'W_cap',
    expression: `W_cap = ${partitions} * ${formatNum(writeRate, lang)} = ${formatRate(writeCapacity, lang, copy)}`,
  });
  if (outageSec !== null) {
    formulas.push({
      label: 'L',
      expression: `L = ${formatNum(incomingRate, lang)} * ${formatNum(outageSec, lang)} = ${initialBacklogValue}`,
    });
  } else {
    formulas.push({
      label: 'L',
      expression: `L = ${initialBacklogValue}`,
    });
  }
  if (consumers === 0) {
    formulas.push({
      label: 'μ',
      expression: `μ = 0 (C = 0), +${formatRate(proj.growthPerSec, lang, copy)}`,
    });
  } else {
    formulas.push({
      label: 'μ',
      expression: `μ = ${partitions} * ${formatNum(rate, lang)} / ceil(${partitions} / ${consumers}) = ${formatRate(sustainableRead, lang, copy)}`,
    });
    if (proj.recoverySeconds !== null && initialLag > 0) {
      formulas.push({
        label: 't',
        expression: `t = ${formatNum(initialLag, lang)} / (${formatNum(sustainableRead, lang)} - ${formatNum(incomingRate, lang)}) = ${formatNum(proj.recoverySeconds, lang, 2)} ${copy.units.sec}`,
      });
    } else if (proj.growthPerSec > 0) {
      formulas.push({
        label: 'Δlag',
        expression: `Δlag = +${formatRate(proj.growthPerSec, lang, copy)}`,
      });
    }
  }

  const resultLines = [
    `${copy.sections.primaryAnswer}: ${headline}`,
    subheadline,
    ...breakdown.map((row) => `${row.label}: ${row.value}`),
  ];

  const markdown =
    formatScenarioMarkdown({
      lang,
      scenario: normalized,
      resultLines,
      warnings,
    }) ?? '';

  return {
    ok: true,
    errors,
    normalized,
    derivedConsumerRateText,
    result: {
      headline,
      subheadline,
      badge: initialBacklogValue,
      tone,
      derivedConsumerRateText,
      breakdown,
      warnings,
      formulas,
      methodologyNote: copy.methodology.lagNote,
      markdown,
      shareParams,
    },
  };
}
