import type { Messages } from './en';

export const ru: Messages = {
  siteName: 'Igor Savin',
  pageTitle: (page: string) => `${page} | Игорь Савин`,

  language: 'Язык',
  languageNames: { en: 'English', ru: 'Русский' },
  theme: 'Тема',
  themeModes: { auto: 'Как в системе', light: 'Светлая тема', dark: 'Тёмная тема' },

  copy: 'Копировать',
  copied: 'Скопировано',
  clear: 'Очистить',
  backToHome: 'На главную',
  backToUtils: 'К утилитам',

  home: {
    title: 'Игорь Савин | Tech Lead и CTO',
    metaDescription:
      'Игорь Савин: Tech Lead в финтехе и CTO в CourtCount. Проекты и браузерные утилиты для разработки.',
    avatarAlt: 'Портрет Игоря Савина',
    name: 'Игорь Савин',
    subtitle: 'Инженерный портал',
    identityLabel: 'Профиль',
    aboutLabel: 'О себе',
    introLead:
      'Я работаю техническим лидером в финтехе. В CourtCount я CTO и отвечаю за технологии платформы для теннисных турниров.',
    introBody:
      'Обе роли объединяет программная инженерия. Здесь я рассказываю о своих проектах и делюсь инструментами для разработки.',
    roles: {
      primaryLabel: 'Основная работа',
      primaryValue: 'Tech Lead в финтехе',
      productLabel: 'Отдельный продукт',
      productValue: 'CTO в CourtCount',
    },
    contactsHeading: 'Контакты',
    email: 'Email',
    allProjects: 'Все проекты',
    openCase: 'Открыть кейс',
    howItWorks: 'Как устроено',
    allUtils: 'Все утилиты',
  },

  nav: {
    label: 'Основная навигация',
    home: 'Главная',
    projects: 'Проекты',
    utils: 'Утилиты',
    contacts: 'Контакты',
    menu: 'Меню',
    close: 'Закрыть',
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
    title: 'Проекты',
    lead: 'Самостоятельные продукты вне основной работы в финтехе: от турнирной платформы для тенниса до личного книжного сервиса.',
    facts: {
      role: 'Роль',
      audience: 'Для кого',
      scope: 'Основные задачи',
      website: 'Сайт',
    },
    courtcount: {
      subtitle: 'Платформа для проведения теннисных турниров',
      summary:
        'Платформа для организации теннисных турниров: сетки, расписание матчей и ведение счёта для организаторов, судей и игроков.',
      facts: {
        role: 'CTO: архитектура и разработка продукта',
        audience: 'Организаторы, судьи и игроки',
        scope: 'Сетки, расписание и счёт матчей',
      },
      overviewLead:
        'CourtCount объединяет в одном рабочем пространстве всё, что происходит в день теннисного турнира. Организаторы собирают сетки, распределяют матчи по кортам и поддерживают расписание в актуальном состоянии без разрозненных таблиц и ручных правок.',
      overviewBody:
        'Судьям платформа помогает быстро и точно фиксировать счёт прямо на корте, а игрокам удобно в любой момент видеть время следующего матча, свой корт и движение по турнирной сетке. Как CTO я отвечаю за техническое развитие продукта и за то, чтобы система оставалась простой и предсказуемой во время соревнований.',
      howTitle: 'Как устроено',
      stages: {
        brackets: {
          title: 'Сетка',
          description:
            'Сбор участников, формирование турнирной сетки и последовательные переходы по раундам без ручной пересборки таблиц.',
        },
        schedule: {
          title: 'Расписание',
          description:
            'Распределение матчей по времени и кортам так, чтобы организаторы и игроки сразу видели актуальный порядок игр.',
        },
        scoring: {
          title: 'Счёт',
          description:
            'Фиксация хода встречи и результата судьёй прямо во время матча с отражением итогов в сетке и расписании.',
        },
      },
    },
    shelfly: {
      subtitle: 'Личный книжный трекер',
      summary:
        'Сервис для личной книжной полки: помогает отмечать прогресс чтения и не терять мотивацию дочитывать начатое.',
      description:
        'Небольшой сервис для тех, кто регулярно читает: позволяет вести полку своих книг, отмечать прогресс чтения и спокойно дочитывать начатое.',
      openLink: 'Открыть shelfly.ru',
    },
  },

  jwt: {
    title: 'Декодер JWT',
    description:
      'Вставьте JSON Web Token, чтобы увидеть его header, payload и claims и проверить HMAC-подпись. Всё работает в браузере: данные никуда не отправляются.',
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
      parts: (count: number) => `В JWT 3 части через точку, а в этом токене их ${count}`,
      base64: (part: string) => `${part}: некорректный base64url`,
      notObject: (part: string) => `${part}: не JSON-объект`,
      notJson: (part: string) => `${part}: некорректный JSON`,
      unknown: 'Не удалось декодировать токен',
    },
    unsupportedAlg: {
      before: 'Для проверки',
      middle: 'нужен публичный ключ, это пока не поддерживается. Здесь можно проверить только HMAC-подписи',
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
    invalid: 'Некорректный ID: введите целое число не больше 9223372036854775807 (Long.MAX_VALUE).',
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
    jwt: {
      title: 'Декодер JWT',
      description: 'Декодирует и проверяет JSON Web Token прямо в браузере: данные не покидают страницу.',
    },
    cron: {
      title: 'Cron-выражения',
      description:
        'Объясняет любую cron-строку простыми словами, показывает ближайшие запуски и помогает собрать свою по полям.',
    },
    snowflake: {
      title: 'Декодер Snowflake ID',
      description: 'Разбирает Snowflake ID на timestamp, node и counter с настраиваемой раскладкой битов.',
    },
  },
};
