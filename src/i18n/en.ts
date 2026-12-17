// UI strings. `ru.ts` mirrors this shape (the `Messages` type keeps them in sync).
// Established tech terms (JWT, cron, Snowflake ID, claims, payload…) and the
// roles in the home-page ticker stay in English in both languages.

import type { PluralForms } from './plural';

export const en = {
  siteName: 'Igor Savin',
  pageTitle: (page: string) => `${page} — Igor Savin`,

  language: 'Language',
  languageNames: { en: 'English', ru: 'Русский' },
  theme: 'Theme',
  themeModes: { auto: 'System theme', light: 'Light theme', dark: 'Dark theme' },

  copy: 'Copy',
  copied: 'Copied',
  clear: 'Clear',
  backToHome: 'Back to Home',
  backToUtils: 'Back to Utils',
  logoAlt: (title: string) => `${title} logo`,

  home: {
    title: 'Igor Savin — Software Engineer & Tech Lead',
    avatarAlt: 'Portrait of Igor Savin',
    description: 'Experience in IT since 2009. To be continued …',
    socialLinks: 'Social links',
    email: 'Email',
    sections: 'Site sections',
  },

  nav: {
    label: 'Primary navigation',
    home: 'Home',
    projects: 'Projects',
    utils: 'Utils',
    contacts: 'Contacts',
    menu: 'Menu',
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
    description: 'Small tools for everyday development. All calculations run locally in your browser.',
  },

  projects: {
    title: 'Pet-projects',
    description:
      "In my free time, I enjoy working on side projects with my friends to explore new technologies and solve interesting problems. Here are a couple of projects I've been working on:",
  },

  jwt: {
    title: 'JWT Decoder',
    description:
      'Paste a JSON Web Token to see its header, payload and claims, and verify an HMAC signature. Everything happens in your browser — nothing is sent anywhere.',
    inputLabel: 'Encoded token',
    sampleToken: 'Sample token',
    expiry: {
      valid: 'Not expired',
      expired: 'Expired',
      'not-yet-valid': 'Not yet valid',
      unknown: 'No expiry',
    },
    becomesValid: (when: string) => `Becomes valid ${when}`,
    expiredWhen: (when: string) => `Expired ${when}`,
    expires: (when: string) => `Expires ${when}`,
    noExp: 'The token has no exp claim',
    parts: { header: 'Header', payload: 'Payload', signature: 'Signature' },
    copyPart: (part: string) => `Copy ${part.toLowerCase()}`,
    empty: '(empty)',
    registeredClaims: 'Registered claims',
    claims: {
      iss: 'Issuer',
      sub: 'Subject',
      aud: 'Audience',
      exp: 'Expiration time',
      nbf: 'Not before',
      iat: 'Issued at',
      jti: 'JWT ID',
    },
    errors: {
      empty: 'Paste a token to decode',
      parts: (count: number) => `A JWT has 3 dot-separated parts, this one has ${count}`,
      base64: (part: string) => `${part} is not valid base64url`,
      notObject: (part: string) => `${part} is not a JSON object`,
      notJson: (part: string) => `${part} is not valid JSON`,
      unknown: 'Failed to decode the token',
    },
    // Rendered as: before <code>alg</code> middle (<code>HS256</code>, …)after.
    unsupportedAlg: {
      before: 'Verifying',
      middle: 'needs a public key and isn’t supported yet — only HMAC signatures',
      after: ' can be checked here.',
    },
    secretLabel: 'HMAC secret',
    secretPlaceholder: (alg: string) => `${alg} secret`,
    verify: 'Verify',
    verified: 'Signature verified ✓',
    mismatch: 'Signature doesn’t match this secret',
    malformed: 'Token is malformed',
    verifyFailed: 'Verification failed',
  },

  snowflake: {
    title: 'Snowflake ID Decoder',
    description:
      'Split a Snowflake ID into its timestamp, node and counter. Adjust the bit layout to match your generator. Everything happens in your browser.',
    placeholder: 'Snowflake ID, e.g. 4038663563538082816',
    save: 'Save',
    saveToHistory: 'Save to history',
    sampleId: 'Sample ID',
    invalid: 'Not a valid ID — enter a whole number up to 9223372036854775807 (Long.MAX_VALUE).',
    components: 'Components',
    timestampHint: (range: string) => `seconds · wraps after ~${range}`,
    perSecond: 'per second',
    // Rendered as: before <code>0</code>after.
    layoutNote: {
      before: '64 bits in total: the sign bit is always',
      after: ', the timestamp gets what the node and counter leave.',
    },
    formula: 'Generation formula',
    copyFormula: 'Copy formula',
    history: 'History',
    lastN: (count: number) => `last ${count}`,
    clearAll: 'Clear all',
    decode: (id: string) => `Decode ${id}`,
    remove: (id: string) => `Remove ${id} from history`,
    bits: { one: 'bit', other: 'bits' } as PluralForms,
    fewerBits: (label: string) => `Fewer ${label} bits`,
    moreBits: (label: string) => `More ${label} bits`,
  },

  data: {
    tennis: {
      title: 'Tennis platform',
      description: 'Simplifying tennis tournament scoring for professional referees',
    },
    shelfly: {
      description:
        'Track your reading progress, keep a shelf of your books, and stay motivated to finish what you start',
    },
    cobee: {
      description:
        'An app that brings small businesses and their customers together in one convenient place',
    },
    jwt: {
      title: 'JWT Decoder',
      description: 'Decode & verify JSON Web Tokens right in your browser — nothing leaves the page',
    },
    cron: {
      title: 'Cron Expression Tool',
      description:
        'Explain any cron string in plain English, see its next runs, and build your own field by field',
    },
    snowflake: {
      title: 'Snowflake ID Decoder',
      description:
        'Split a Snowflake ID into timestamp, node and counter — with an adjustable bit layout',
    },
  },
};

export type Messages = typeof en;
