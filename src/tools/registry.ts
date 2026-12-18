import { lazy, type ComponentType } from 'react';
import type { Messages } from '../i18n/en';
import { TOOL_IDS, toolPath, type ToolId } from './paths';

type ToolLoader = () => Promise<{ default: ComponentType }>;

const toolLoaders: Record<ToolId & keyof Messages['data'], ToolLoader> = {
  jwt: () => import('./jwt/JwtPage'),
  cron: () => import('./cron/CronPage'),
  snowflake: () => import('./snowflake/SnowflakePage'),
  'kafka-topic-calculator': () => import('./kafka-topic-calculator/KafkaPage'),
};

function tool(id: ToolId & keyof Messages['data'], load: ToolLoader) {
  const href = toolPath(id);
  return { id, href, linkLabel: `isavin.dev${href}`, internal: true, load, Page: lazy(load) };
}

export const tools = TOOL_IDS.map((id) => tool(id, toolLoaders[id]));
