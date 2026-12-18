// UI strings. `ru.ts` mirrors this shape (the `Messages` type keeps them in sync).
// Established tech terms (JWT, cron, Snowflake ID, claims, payload) stay in
// English in both languages.


export const en = {
  siteName: 'Igor Savin',
  pageTitle: (page: string) => `${page} | Igor Savin`,

  language: 'Language',
  languageNames: { en: 'English', ru: 'Русский' },
  theme: 'Theme',
  themeModes: { auto: 'System theme', light: 'Light theme', dark: 'Dark theme' },

  copy: 'Copy',
  copied: 'Copied',
  clear: 'Clear',
  backToHome: 'Back to Home',
  backToUtils: 'Back to Utils',

  home: {
    title: 'Igor Savin | Tech Lead & CTO',
    metaDescription:
      'Igor Savin: Tech Lead in fintech and CTO at CourtCount. Engineering projects and browser developer tools.',
    avatarAlt: 'Portrait of Igor Savin',
    name: 'Igor Savin',
    subtitle: 'Engineering Portal',
    identityLabel: 'Profile',
    aboutLabel: 'About',
    introLead:
      'I work as a Tech Lead in fintech. At CourtCount, I serve as CTO and lead the technology behind a platform for tennis tournaments.',
    introBody:
      'Software engineering connects both roles. Here I share the products I build and small tools for everyday development.',
    roles: {
      primaryLabel: 'Main role',
      primaryValue: 'Tech Lead in fintech',
      productLabel: 'Separate product',
      productValue: 'CTO at CourtCount',
    },
    contactsHeading: 'Contacts',
    email: 'Email',
    allProjects: 'All projects',
    openCase: 'Open case',
    howItWorks: 'How it works',
    allUtils: 'All utils',
  },

  nav: {
    label: 'Primary navigation',
    home: 'Home',
    projects: 'Projects',
    utils: 'Utils',
    lab: 'Lab',
    contacts: 'Contacts',
    menu: 'Menu',
    close: 'Close',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
  },

  footer: {
    author: 'Igor Savin',
    switchLanguage: (langName: string) => `Switch language to ${langName}`,
    themeModeShort: { auto: 'auto', light: 'light', dark: 'dark' },
    themeButtonLabel: (mode: string) => `Theme: ${mode}. Switch theme`,
  },

  utils: {
    title: 'Utils',
    description: 'Small tools for everyday development.',
  },

  projects: {
    title: 'Projects',
    lead: 'Independent products built outside my main work in fintech: from a tennis tournament platform to a personal reading tracker.',
    facts: {
      role: 'Role',
      audience: 'Built for',
      scope: 'Core workflows',
      website: 'Website',
    },
    courtcount: {
      subtitle: 'Tennis tournament operations platform',
      summary:
        'A platform for running tennis tournaments: draws, match scheduling, and live scoring for organizers, referees, and players.',
      facts: {
        role: 'CTO: product architecture and engineering',
        audience: 'Organizers, referees, and players',
        scope: 'Draws, match scheduling, and scoring',
      },
      overviewLead:
        'CourtCount brings everything that happens on tournament day into one workspace. Organizers build draws, assign matches to courts, and keep the schedule up to date without scattered spreadsheets or manual edits.',
      overviewBody:
        'Referees can record live scores quickly and accurately right on court, while players always see their next match time, assigned court, and progress through the draw. As CTO, I lead the technical direction of the product and keep the system simple and predictable during live competitions.',
      howTitle: 'How it works',
      stages: {
        brackets: {
          title: 'Draws',
          description:
            'Player registration, tournament draw setup, and smooth progression across rounds without rebuilding spreadsheets by hand.',
        },
        schedule: {
          title: 'Schedule',
          description:
            'Time and court allocation so organizers and players always see the current order of play.',
        },
        scoring: {
          title: 'Scoring',
          description:
            'Live match scoring by referees on court, with results immediately reflected in the draw and schedule.',
        },
      },
    },
    shelfly: {
      subtitle: 'Personal reading tracker',
      summary:
        'A personal bookshelf service for tracking reading progress and staying motivated to finish what you start.',
      description:
        'A compact service for regular readers: keep a shelf of your books, log reading progress, and finish what you start at your own pace.',
      openLink: 'Open shelfly.ru',
    },
  },

  data: {
    jwt: {
      title: 'JWT Decoder',
      description: 'Decode & verify JSON Web Tokens.',
    },
    cron: {
      title: 'Cron Expression Tool',
      description:
        'Explain any cron string in plain English, see its next runs, and build your own field by field.',
    },
    snowflake: {
      title: 'Snowflake ID Decoder',
      description: 'Split a Snowflake ID into timestamp, node and counter with an adjustable bit layout.',
    },
    'kafka-topic-calculator': {
      title: 'Kafka Topic Calculator',
      description: 'Estimate Kafka partitions, topic throughput, lag recovery, and retention storage.',
    },
  },
};

export type Messages = typeof en;
