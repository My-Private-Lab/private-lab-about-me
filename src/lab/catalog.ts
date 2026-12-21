import type { Lang } from '../i18n';
import { labPath, type LabId } from '../tools/paths';
import { overview } from './ai-agents/overview';

export interface LabCatalogItem {
  id: LabId;
  href: ReturnType<typeof labPath>;
  title: string;
  topic: string;
  summary: string;
  action: string;
}

export interface LabCatalogData {
  title: string;
  lead: string;
  kafkaPreviewAriaLabel: string;
  items: readonly [LabCatalogItem, LabCatalogItem];
}

const catalogByLang: Record<Lang, LabCatalogData> = {
  ru: {
    title: 'Лаборатория',
    lead: 'Статьи, эксперименты и практические задачи для инженеров.',
    kafkaPreviewAriaLabel:
      'Мини-график окна [10:00, 10:05), зоны grace 2 минуты и пяти событий',
    items: [
      {
        id: 'ai-agents',
        href: labPath('ai-agents'),
        title: overview.ru.title,
        topic: overview.ru.kind,
        summary: overview.ru.summary,
        action: overview.ru.action,
      },
      {
        id: 'kafka-streams',
        href: labPath('kafka-streams'),
        title: 'Окно и grace period в Kafka Streams',
        topic: 'Kafka Streams',
        summary:
          'Проследите за движением stream time по пяти событиям и проверьте, какие опоздавшие покупки примет окно [10:00, 10:05).',
        action: 'Открыть симуляцию',
      },
    ],
  },
  en: {
    title: 'Lab',
    lead: 'Articles, experiments and practical exercises for engineers.',
    kafkaPreviewAriaLabel:
      'Mini timeline preview of [10:00, 10:05) window, 2 min grace region, and five events',
    items: [
      {
        id: 'ai-agents',
        href: labPath('ai-agents'),
        title: overview.en.title,
        topic: overview.en.kind,
        summary: overview.en.summary,
        action: overview.en.action,
      },
      {
        id: 'kafka-streams',
        href: labPath('kafka-streams'),
        title: 'Tumbling window and grace period in Kafka Streams',
        topic: 'Kafka Streams',
        summary:
          'Step through partition stream time across five events and check which late purchases [10:00, 10:05) accepts.',
        action: 'Open simulation',
      },
    ],
  },
};

export function getLabCatalog(lang: Lang): LabCatalogData {
  return catalogByLang[lang];
}
