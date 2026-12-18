import { describe, expect, test } from 'vitest';
import {
  CALCULATOR_MODES,
  DEFAULT_SCENARIO,
  SCENARIO_QUERY_KEYS,
  SCENARIO_VERSION,
  formatScenarioMarkdown,
  parseScenarioQuery,
  serializeScenarioToQuery,
  type CalculatorMode,
  type KafkaScenario,
} from './scenario';

const ALLOWED_KEYS = new Set<string>(SCENARIO_QUERY_KEYS);

describe('DEFAULT_SCENARIO', () => {
  test('matches plan baseline with P=12, C=12 and flat string inputs', () => {
    expect(CALCULATOR_MODES).toEqual(['partitions', 'fixed', 'lag', 'storage']);
    expect(DEFAULT_SCENARIO).toMatchObject({
      mode: 'partitions',
      peak: '12000',
      reservePct: '25',
      writeRate: '6000',
      rateInput: 'direct',
      consumerRate: '1500',
      rateBasis: 'estimate',
      secondGroupRate: '',
      partitions: '12',
      consumers: '12',
    });
    for (const value of Object.values(DEFAULT_SCENARIO)) {
      expect(typeof value).toBe('string');
    }
  });
});

describe('query serialization and parsing (v=1)', () => {
  test('round-trips the default scenario with v=1 and allowlisted keys only', () => {
    const params = serializeScenarioToQuery(DEFAULT_SCENARIO);
    expect(params).toBeInstanceOf(URLSearchParams);
    expect(params!.get('v')).toBe(SCENARIO_VERSION);
    expect(params!.has('secondGroupRate')).toBe(false);
    for (const key of params!.keys()) {
      expect(ALLOWED_KEYS.has(key)).toBe(true);
    }

    expect(parseScenarioQuery(params!)).toEqual({
      status: 'ok',
      scenario: DEFAULT_SCENARIO,
    });
  });

  test('round-trips custom scenarios across all four modes and input variants', () => {
    const scenarios: KafkaScenario[] = [
      {
        ...DEFAULT_SCENARIO,
        mode: 'partitions',
        peak: '1250.5',
        reservePct: '0',
        writeRate: '4500.25',
        rateInput: 'batch',
        batchSize: '200',
        batchMs: '50',
        batchParallelism: '2',
        rateBasis: 'measured',
        secondGroupRate: '800.5',
      },
      {
        ...DEFAULT_SCENARIO,
        mode: 'fixed',
        partitions: '16',
        consumers: '0',
      },
      {
        ...DEFAULT_SCENARIO,
        mode: 'lag',
        lagInput: 'outage',
        lagMessages: '0',
        outageSeconds: '90',
      },
      {
        ...DEFAULT_SCENARIO,
        mode: 'storage',
        avgRate: '3500',
        messageSize: '2.5',
        sizeUnit: 'MB',
        retentionDays: '14',
        compressionPct: '40',
        rf: '3',
        brokers: '6',
      },
    ];

    for (const scenario of scenarios) {
      const params = serializeScenarioToQuery(scenario);
      expect(params).toBeInstanceOf(URLSearchParams);
      expect(params!.get('v')).toBe(SCENARIO_VERSION);
      expect(parseScenarioQuery(params!)).toEqual({
        status: 'ok',
        scenario,
      });
    }
  });

  test('fills omitted optional v=1 parameters from DEFAULT_SCENARIO', () => {
    expect(parseScenarioQuery(new URLSearchParams('v=1&mode=fixed&partitions=16&consumers=8'))).toEqual({
      status: 'ok',
      scenario: {
        ...DEFAULT_SCENARIO,
        mode: 'fixed',
        partitions: '16',
        consumers: '8',
      },
    });
  });

  test('returns default status for an empty query string', () => {
    expect(parseScenarioQuery(new URLSearchParams(''))).toEqual({
      status: 'default',
      scenario: DEFAULT_SCENARIO,
    });
  });

  test('returns unsupported_version with default fallback for unknown schema versions', () => {
    for (const query of ['v=2', 'v=2&mode=partitions&peak=12000', 'v=99&mode=storage']) {
      expect(parseScenarioQuery(new URLSearchParams(query))).toEqual({
        status: 'unsupported_version',
        scenario: DEFAULT_SCENARIO,
      });
    }
  });

  test('rejects corrupted links including duplicates, non-allowlisted keys, HTML, and invalid values', () => {
    const corruptedQueries = [
      'v=1&v=1',
      'v=1&v=2',
      'v=1&peak=12000&peak=15000',
      'v=1&mode=fixed&mode=fixed',
      'v=&mode=partitions',
      'mode=fixed&partitions=16',
      'v=1&cluster=prod-kafka',
      'v=1&token=secret-value',
      'v=1&note=<b>raw-html</b>',
      'v=1&mode=unknown',
      'v=1&rateInput=custom',
      'v=1&rateBasis=guess',
      'v=1&lagInput=days',
      'v=1&sizeUnit=PB',
      'v=1&peak=0',
      'v=1&peak=-100',
      'v=1&peak=+12000',
      'v=1&peak=abc',
      'v=1&peak=<script>alert(1)</script>',
      'v=1&reservePct=-5',
      'v=1&writeRate=0',
      'v=1&consumerRate=NaN',
      'v=1&batchSize=1.5',
      'v=1&batchMs=0',
      'v=1&batchParallelism=0',
      'v=1&secondGroupRate=0',
      'v=1&partitions=0',
      'v=1&partitions=12.5',
      'v=1&consumers=-1',
      'v=1&lagMessages=-1',
      'v=1&outageSeconds=-10',
      'v=1&avgRate=0',
      'v=1&messageSize=0',
      'v=1&retentionDays=0',
      'v=1&compressionPct=0',
      'v=1&compressionPct=101',
      'v=1&rf=0',
      'v=1&brokers=0',
    ];

    for (const query of corruptedQueries) {
      expect(parseScenarioQuery(new URLSearchParams(query)), query).toEqual({
        status: 'invalid',
        scenario: DEFAULT_SCENARIO,
      });
    }
  });

  test('refuses to serialize disallowed or unsafe scenario values', () => {
    const invalidScenarios: KafkaScenario[] = [
      { ...DEFAULT_SCENARIO, peak: '<script>alert(1)</script>' },
      { ...DEFAULT_SCENARIO, peak: 'prod-cluster' },
      { ...DEFAULT_SCENARIO, partitions: '0' },
      { ...DEFAULT_SCENARIO, compressionPct: '120' },
      { ...DEFAULT_SCENARIO, mode: 'other' as CalculatorMode },
    ];

    for (const scenario of invalidScenarios) {
      expect(serializeScenarioToQuery(scenario)).toBeNull();
    }
  });
});

describe('formatScenarioMarkdown', () => {
  test('formats localized EN report with inputs, units, results, warnings, and assumptions', () => {
    const scenario: KafkaScenario = {
      ...DEFAULT_SCENARIO,
      mode: 'partitions',
      secondGroupRate: '1000',
      rateBasis: 'estimate',
    };
    const resultLines = [
      'Target throughput: 15,000 msg/s',
      'Recommended partitions: 15 (minimum without reserve: 12)',
    ];
    const warnings = ['Consumer rate is an estimate, not a benchmark.'];

    const md = formatScenarioMarkdown({ lang: 'en', scenario, resultLines, warnings });
    expect(md).not.toBeNull();
    expect(md!).toContain('# ');
    expect(md!).toContain('12000');
    expect(md!).toContain('25%');
    expect(md!).toContain('6000');
    expect(md!).toContain('1500');
    expect(md!).toContain('1000');
    expect(md!).toContain('msg/s');
    expect(md!.toLowerCase()).toContain('estimate');
    expect(md!).toContain(resultLines[0]);
    expect(md!).toContain(resultLines[1]);
    expect(md!).toContain(warnings[0]);
    expect(md!.toLowerCase()).toContain('assumption');
  });

  test('renders batch parameters when rateInput is batch and omits warnings section when none exist', () => {
    const scenario: KafkaScenario = {
      ...DEFAULT_SCENARIO,
      mode: 'partitions',
      rateInput: 'batch',
      batchSize: '200',
      batchMs: '50',
      batchParallelism: '2',
      rateBasis: 'measured',
    };
    const resultLines = ['Derived consumer rate: 8,000 msg/s', 'Recommended partitions: 3'];

    const md = formatScenarioMarkdown({ lang: 'en', scenario, resultLines });
    expect(md).not.toBeNull();
    expect(md!).toContain('200');
    expect(md!).toContain('50');
    expect(md!).toContain('ms');
    expect(md!).toContain('2');
    expect(md!.toLowerCase()).toContain('measured');
    expect(md!).toContain(resultLines[0]);
    expect(md!).not.toMatch(/^##\s+Warnings/im);
  });

  test('formats localized RU report for fixed and storage modes', () => {
    const fixedMd = formatScenarioMarkdown({
      lang: 'ru',
      scenario: { ...DEFAULT_SCENARIO, mode: 'fixed', partitions: '12', consumers: '12' },
      resultLines: ['Устойчивый поток: 18 000 сообщ./с'],
      warnings: ['Глобальный порядок невозможен при N > 1.'],
    });
    expect(fixedMd).not.toBeNull();
    expect(fixedMd!).toContain('12');
    expect(fixedMd!).toContain('Устойчивый поток: 18 000 сообщ./с');
    expect(fixedMd!).toContain('Глобальный порядок невозможен при N > 1.');
    expect(fixedMd!).toMatch(/допущ/i);

    const storageMd = formatScenarioMarkdown({
      lang: 'ru',
      scenario: {
        ...DEFAULT_SCENARIO,
        mode: 'storage',
        avgRate: '6000',
        messageSize: '2',
        sizeUnit: 'MiB',
        retentionDays: '7',
        compressionPct: '50',
        rf: '3',
        brokers: '6',
      },
      resultLines: ['Физический объём: 10.2 TiB'],
    });
    expect(storageMd).not.toBeNull();
    expect(storageMd!).toContain('6000');
    expect(storageMd!).toContain('2 MiB');
    expect(storageMd!).toContain('7');
    expect(storageMd!).toContain('50%');
    expect(storageMd!).toContain('3');
    expect(storageMd!).toContain('6');
    expect(storageMd!).toContain('Физический объём: 10.2 TiB');
    expect(storageMd!).toMatch(/delete|ретенш|хранен/i);
  });

  test('formats lag report according to lagInput (outage vs accumulated messages)', () => {
    const outageMd = formatScenarioMarkdown({
      lang: 'en',
      scenario: { ...DEFAULT_SCENARIO, mode: 'lag', lagInput: 'outage', outageSeconds: '90' },
      resultLines: ['Estimated recovery: 180 s'],
    });
    expect(outageMd).not.toBeNull();
    expect(outageMd!).toContain('90');
    expect(outageMd!).toContain('Estimated recovery: 180 s');

    const messagesMd = formatScenarioMarkdown({
      lang: 'en',
      scenario: { ...DEFAULT_SCENARIO, mode: 'lag', lagInput: 'messages', lagMessages: '360000' },
      resultLines: ['Estimated recovery: 120 s'],
    });
    expect(messagesMd).not.toBeNull();
    expect(messagesMd!).toContain('360000');
    expect(messagesMd!).toContain('Estimated recovery: 120 s');
  });
});
