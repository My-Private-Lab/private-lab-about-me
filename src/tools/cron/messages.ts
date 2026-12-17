const en = {
  title: 'Cron Expression Tool',
  description:
    'Paste a cron string to see what it means and when it runs next, or build one field by field. Everything happens in your browser — nothing is sent anywhere.',
  inputLabel: 'Cron expression',
  copyExpression: 'Copy expression',
  fields: {
    minute: 'Minute',
    hour: 'Hour',
    dayOfMonth: 'Day of month',
    month: 'Month',
    dayOfWeek: 'Day of week',
  },
  expandsTo: 'expands to',
  // Rendered as: before <em>either</em> after.
  dayOr: {
    before: 'Both day fields are restricted, so cron fires when',
    either: 'either',
    after: 'of them matches.',
  },
  fieldByField: 'Field by field',
  nextRuns: 'Next runs',
  neverFires: 'This expression never fires — check the day-of-month and month combination.',
  presetsHeading: 'Presets',
  presets: {
    everyMinute: 'Every minute',
    every5Minutes: 'Every 5 minutes',
    hourly: 'Hourly',
    dailyMidnight: 'Daily at midnight',
    weekdays9: 'Weekdays at 09:00',
    everyMonday: 'Every Monday',
    firstOfMonth: '1st of the month',
    everyQuarter: 'Every quarter',
  },
  syntaxHeading: 'Syntax',
  syntax: {
    any: { symbol: '*', meaning: 'any value', example: '* * * * * → every minute' },
    list: { symbol: ',', meaning: 'list of values', example: '0 9,18 * * * → at 09:00 and 18:00' },
    range: { symbol: '-', meaning: 'range of values', example: '0 9-17 * * * → hourly, 09:00–17:00' },
    step: { symbol: '/', meaning: 'step', example: '*/15 * * * * → every 15 minutes' },
    names: { symbol: 'names', meaning: 'JAN–DEC, SUN–SAT', example: '0 0 * * SUN → every Sunday' },
    macros: {
      symbol: '@macros',
      meaning: '@hourly, @daily, @weekly, @monthly, @yearly',
      example: '@daily → 0 0 * * *',
    },
  },
};

const ru: typeof en = {
  title: 'Cron-выражения',
  description:
    'Вставьте cron-строку, чтобы узнать, что она означает и когда сработает, или соберите её по полям. Всё работает в браузере — никуда ничего не отправляется.',
  inputLabel: 'Cron-выражение',
  copyExpression: 'Скопировать выражение',
  fields: {
    minute: 'Минута',
    hour: 'Час',
    dayOfMonth: 'День месяца',
    month: 'Месяц',
    dayOfWeek: 'День недели',
  },
  expandsTo: 'раскрывается в',
  dayOr: {
    before: 'Заданы оба поля дней, поэтому cron срабатывает, когда совпадает',
    either: 'любое',
    after: 'из них.',
  },
  fieldByField: 'По полям',
  nextRuns: 'Ближайшие запуски',
  neverFires: 'Это выражение никогда не сработает — проверьте сочетание дня месяца и месяца.',
  presetsHeading: 'Шаблоны',
  presets: {
    everyMinute: 'Каждую минуту',
    every5Minutes: 'Каждые 5 минут',
    hourly: 'Каждый час',
    dailyMidnight: 'Каждый день в полночь',
    weekdays9: 'По будням в 09:00',
    everyMonday: 'Каждый понедельник',
    firstOfMonth: '1-го числа месяца',
    everyQuarter: 'Раз в квартал',
  },
  syntaxHeading: 'Синтаксис',
  syntax: {
    any: { symbol: '*', meaning: 'любое значение', example: '* * * * * → каждую минуту' },
    list: { symbol: ',', meaning: 'список значений', example: '0 9,18 * * * → в 09:00 и 18:00' },
    range: { symbol: '-', meaning: 'диапазон значений', example: '0 9-17 * * * → каждый час, 09:00–17:00' },
    step: { symbol: '/', meaning: 'шаг', example: '*/15 * * * * → каждые 15 минут' },
    names: { symbol: 'names', meaning: 'JAN–DEC, SUN–SAT', example: '0 0 * * SUN → каждое воскресенье' },
    macros: {
      symbol: '@macros',
      meaning: '@hourly, @daily, @weekly, @monthly, @yearly',
      example: '@daily → 0 0 * * *',
    },
  },
};

export const messages = { en, ru };
