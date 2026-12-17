import type { Messages } from './en';

export const ru: Messages = {
  siteName: 'Igor Savin',
  pageTitle: (page: string) => `${page} — Igor Savin`,

  language: 'Язык',
  languageNames: { en: 'English', ru: 'Русский' },
  theme: 'Тема',
  themeModes: { auto: 'Как в системе', light: 'Светлая тема', dark: 'Тёмная тема' },

  copy: 'Копировать',
  copied: 'Скопировано',
  clear: 'Очистить',
  backToHome: 'На главную',
  backToUtils: 'К утилитам',
  logoAlt: (title: string) => `Логотип ${title}`,

  home: {
    title: 'Igor Savin — Software Engineer & Tech Lead',
    avatarAlt: 'Портрет Игоря Савина',
    description: 'Опыт в IT с 2009 года. Продолжение следует …',
    socialLinks: 'Соцсети',
    email: 'Почта',
    sections: 'Разделы сайта',
  },

  nav: {
    label: 'Основная навигация',
    home: 'Главная',
    projects: 'Проекты',
    utils: 'Утилиты',
    contacts: 'Контакты',
    menu: 'Меню',
    openMenu: 'Открыть меню навигации',
    closeMenu: 'Закрыть меню навигации',
  },

  footer: {
    author: 'Игорь Савин',
    switchLanguage: (langName: string) => `Переключить язык на ${langName}`,
    themeModeShort: { auto: 'авто', light: 'светлая', dark: 'тёмная' },
    themeButtonLabel: (mode: string) => `Тема: ${mode}. Переключить тему`,
  },

  utils: {
    title: 'Утилиты',
    description:
      'Небольшие инструменты для повседневной разработки. Все вычисления происходят локально в браузере.',
  },

  projects: {
    title: 'Пет-проекты',
    description:
      'В свободное время я с друзьями делаю сторонние проекты — чтобы разобраться в новых технологиях и решить интересные задачи. Вот над чем я работаю:',
  },

  jwt: {
    title: 'Декодер JWT',
    description:
      'Вставьте JSON Web Token, чтобы увидеть его header, payload и claims и проверить HMAC-подпись. Всё работает в браузере — никуда ничего не отправляется.',
    inputLabel: 'Закодированный токен',
    sampleToken: 'Пример токена',
    expiry: {
      valid: 'Не истёк',
      expired: 'Истёк',
      'not-yet-valid': 'Ещё не действует',
      unknown: 'Без срока',
    },
    becomesValid: (when: string) => `Начнёт действовать ${when}`,
    expiredWhen: (when: string) => `Истёк ${when}`,
    expires: (when: string) => `Истекает ${when}`,
    noExp: 'В токене нет claim exp',
    parts: { header: 'Header', payload: 'Payload', signature: 'Signature' },
    copyPart: (part: string) => `Скопировать ${part.toLowerCase()}`,
    empty: '(пусто)',
    registeredClaims: 'Зарегистрированные claims',
    claims: {
      iss: 'Издатель',
      sub: 'Субъект',
      aud: 'Аудитория',
      exp: 'Истекает',
      nbf: 'Действует с',
      iat: 'Выпущен',
      jti: 'ID токена',
    },
    errors: {
      empty: 'Вставьте токен, чтобы декодировать его',
      parts: (count: number) => `В JWT 3 части через точку, а в этом токене — ${count}`,
      base64: (part: string) => `${part} — некорректный base64url`,
      notObject: (part: string) => `${part} — не JSON-объект`,
      notJson: (part: string) => `${part} — некорректный JSON`,
      unknown: 'Не удалось декодировать токен',
    },
    unsupportedAlg: {
      before: 'Для проверки',
      middle: 'нужен публичный ключ, это пока не поддерживается — здесь можно проверить только HMAC-подписи',
      after: '.',
    },
    secretLabel: 'HMAC-секрет',
    secretPlaceholder: (alg: string) => `Секрет ${alg}`,
    verify: 'Проверить',
    verified: 'Подпись верна ✓',
    mismatch: 'Подпись не совпадает с этим секретом',
    malformed: 'Токен повреждён',
    verifyFailed: 'Не удалось проверить подпись',
  },

  snowflake: {
    title: 'Декодер Snowflake ID',
    description:
      'Разбирает Snowflake ID на timestamp, node и counter. Настройте раскладку битов под свой генератор. Всё работает в браузере.',
    placeholder: 'Snowflake ID, например 4038663563538082816',
    save: 'Сохранить',
    saveToHistory: 'Сохранить в историю',
    sampleId: 'Пример ID',
    invalid: 'Некорректный ID — введите целое число не больше 9223372036854775807 (Long.MAX_VALUE).',
    components: 'Составные части',
    timestampHint: (range: string) => `секунды · переполнится через ~${range}`,
    perSecond: 'в секунду',
    layoutNote: {
      before: 'Всего 64 бита: знаковый бит всегда',
      after: ', timestamp получает то, что осталось после node и counter.',
    },
    formula: 'Формула генерации',
    copyFormula: 'Скопировать формулу',
    history: 'История',
    lastN: (count: number) => `последние ${count}`,
    clearAll: 'Очистить всё',
    decode: (id: string) => `Декодировать ${id}`,
    remove: (id: string) => `Удалить ${id} из истории`,
    bits: { one: 'бит', few: 'бита', many: 'бит' },
    fewerBits: (label: string) => `Меньше битов для ${label}`,
    moreBits: (label: string) => `Больше битов для ${label}`,
  },

  data: {
    tennis: {
      title: 'Теннисная платформа',
      description: 'Упрощает подсчёт очков на теннисных турнирах для профессиональных судей',
    },
    shelfly: {
      description:
        'Отмечайте прогресс чтения, собирайте полку своих книг и не теряйте мотивацию дочитывать начатое',
    },
    cobee: {
      description: 'Приложение, которое объединяет малый бизнес и его клиентов в одном удобном месте',
    },
    jwt: {
      title: 'Декодер JWT',
      description: 'Декодирует и проверяет JSON Web Token прямо в браузере — ничего не покидает страницу',
    },
    cron: {
      title: 'Cron-выражения',
      description:
        'Объясняет любую cron-строку простыми словами, показывает ближайшие запуски и помогает собрать свою по полям',
    },
    snowflake: {
      title: 'Декодер Snowflake ID',
      description: 'Разбирает Snowflake ID на timestamp, node и counter — с настраиваемой раскладкой битов',
    },
  },
};
