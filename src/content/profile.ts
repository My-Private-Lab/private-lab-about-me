export type ContactId = 'email' | 'telegram' | 'linkedin' | 'github';

export interface ProfileContact {
  id: ContactId;
  href: string;
  external?: boolean;
  /** Fixed brand label when the link name stays in English across locales. */
  label?: string;
}

export const PORTRAIT_SRC = '/avatar.png';

export const profileContacts: readonly ProfileContact[] = [
  {
    id: 'email',
    href: 'mailto:costonied@gmail.com',
  },
  {
    id: 'telegram',
    href: 'https://telegram.me/IgorSavin',
    external: true,
    label: 'Telegram',
  },
  {
    id: 'linkedin',
    href: 'https://www.linkedin.com/in/igor-savin-75045a52/',
    external: true,
    label: 'LinkedIn',
  },
  {
    id: 'github',
    href: 'https://github.com/Costonied',
    external: true,
    label: 'GitHub',
  },
];
