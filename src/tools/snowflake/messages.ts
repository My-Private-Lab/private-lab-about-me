import type { PluralForms } from '../../i18n';

const en = {
  title: 'Snowflake ID Decoder',
  description:
    'Split a 64-bit Snowflake ID into timestamp, nodeId and counter with an adjustable bit layout.',
  inputLabel: 'Snowflake ID',
  placeholder: 'Snowflake ID, e.g. 4038663563538082816',
  save: 'Save',
  saveToHistory: 'Save ID to history',
  sampleId: 'Sample ID',
  clearId: 'Clear Snowflake ID',
  copyUrl: 'Copy link',
  copyUrlLabel: 'Copy link with this Snowflake ID',
  copyJson: 'Copy JSON',
  copyJsonLabel: 'Copy decoded result as JSON',
  outputRegionLabel: 'Decoded Snowflake ID',
  asideRegionLabel: 'Saved Snowflake IDs',
  emptyTitle: 'Enter a Snowflake ID',
  emptyHint:
    'Paste a 64-bit decimal ID to decode its timestamp, nodeId and counter, or load the sample ID.',
  errorTitle: 'Invalid Snowflake ID',
  invalid: 'Enter a whole number from 0 to 9223372036854775807 (Long.MAX_VALUE).',
  errorHint: 'Check for extra digits or load the sample ID to inspect a valid 64-bit layout.',
  layoutHeading: 'Bit layout',
  resetLayout: 'Reset (10 / 12)',
  resetLayoutLabel: 'Reset bit layout to 10 nodeId and 12 counter bits',
  // Rendered as: before <code>0</code>after.
  layoutNote: {
    before: '64 bits total: the sign bit is always',
    after: ', and timestamp gets the remaining bits.',
  },
  dateHeading: 'Creation date',
  dateUnit: 'Unix, s',
  utcLabel: 'UTC',
  dateOutOfRange: 'Outside JavaScript Date range for this bit layout.',
  binaryHeading: '64-bit binary',
  signLabel: 'sign',
  components: 'Components',
  timestampHint: (range: string) => `seconds · wraps after ~${range}`,
  perSecond: 'per second',
  formula: 'Generation formula',
  copyFormula: 'Copy formula',
  history: 'History',
  lastN: (count: number) => `last ${count}`,
  historyEmpty:
    'Saved IDs appear here (up to 5). Press Save to keep the current ID for quick lookup.',
  storageUnavailable:
    'Browser storage is unavailable: bit layout and history stay in this tab only.',
  clearAll: 'Clear all',
  decode: (id: string) => `Decode ${id}`,
  remove: (id: string) => `Remove ${id} from history`,
  bits: { one: 'bit', other: 'bits' } as PluralForms,
  fewerBits: (label: string) => `Fewer ${label} bits`,
  moreBits: (label: string) => `More ${label} bits`,
};

const ru: typeof en = {
  title: 'Декодер Snowflake ID',
  description:
    'Разбирает 64-битный Snowflake ID на timestamp, nodeId и counter с настраиваемой раскладкой битов.',
  inputLabel: 'Snowflake ID',
  placeholder: 'Snowflake ID, например 4038663563538082816',
  save: 'Сохранить',
  saveToHistory: 'Сохранить ID в историю',
  sampleId: 'Пример ID',
  clearId: 'Очистить Snowflake ID',
  copyUrl: 'Копировать ссылку',
  copyUrlLabel: 'Копировать ссылку с этим Snowflake ID',
  copyJson: 'Копировать JSON',
  copyJsonLabel: 'Копировать результат разбора в JSON',
  outputRegionLabel: 'Разобранный Snowflake ID',
  asideRegionLabel: 'История Snowflake ID',
  emptyTitle: 'Введите Snowflake ID',
  emptyHint:
    'Вставьте 64-битное десятичное число, чтобы увидеть timestamp, nodeId и counter, или подставьте пример.',
  errorTitle: 'Некорректный Snowflake ID',
  invalid: 'Введите целое число от 0 до 9223372036854775807 (Long.MAX_VALUE).',
  errorHint:
    'Проверьте количество цифр или подставьте пример, чтобы увидеть корректный 64-битный разбор.',
  layoutHeading: 'Раскладка битов',
  resetLayout: 'Сбросить (10 / 12)',
  resetLayoutLabel: 'Сбросить раскладку на 10 бит для nodeId и 12 бит для counter',
  layoutNote: {
    before: 'Всего 64 бита: знаковый бит всегда',
    after: ', а timestamp получает оставшиеся биты.',
  },
  dateHeading: 'Дата создания',
  dateUnit: 'Unix, сек',
  utcLabel: 'UTC',
  dateOutOfRange: 'Вне диапазона дат JavaScript для этой раскладки битов.',
  binaryHeading: '64-битная запись',
  signLabel: 'знак',
  components: 'Составные части',
  timestampHint: (range: string) => `секунды · переполнится через ~${range}`,
  perSecond: 'в секунду',
  formula: 'Формула генерации',
  copyFormula: 'Скопировать формулу',
  history: 'История',
  lastN: (count: number) => `последние ${count}`,
  historyEmpty:
    'Здесь появятся сохранённые ID (до 5 штук). Нажмите «Сохранить», чтобы быстро возвращаться к ним.',
  storageUnavailable:
    'Хранилище браузера недоступно: раскладка и история сохраняются только в текущей вкладке.',
  clearAll: 'Очистить всё',
  decode: (id: string) => `Декодировать ${id}`,
  remove: (id: string) => `Удалить ${id} из истории`,
  bits: { one: 'бит', few: 'бита', many: 'бит' },
  fewerBits: (label: string) => `Меньше битов для ${label}`,
  moreBits: (label: string) => `Больше битов для ${label}`,
};

export type SnowflakeMessages = typeof en;
export const messages = { en, ru };
