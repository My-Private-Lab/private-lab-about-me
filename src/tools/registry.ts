import { lazy, type ComponentType } from 'react';
import type { Messages } from '../i18n/en';

function tool(id: keyof Messages['data'], load: () => Promise<{ default: ComponentType }>) {
  const href = `/utils/${id}`;
  return { id, href, linkLabel: `isavin.dev${href}`, internal: true, load, Page: lazy(load) };
}

export const tools = [
  tool('jwt', () => import('./jwt/JwtPage')),
  tool('cron', () => import('./cron/CronPage')),
  tool('snowflake', () => import('./snowflake/SnowflakePage')),
];
