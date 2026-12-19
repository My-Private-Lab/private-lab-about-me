import { lazy, type ComponentType } from 'react';
import { LAB_IDS, labPath, type LabId } from '../tools/paths';

type LabLoader = () => Promise<{ default: ComponentType }>;

export const loadLabCatalog: LabLoader = () => import('./LabCatalog');
export const LabCatalogPage = lazy(loadLabCatalog);

const labLoaders: Record<LabId, LabLoader> = {
  'ai-agents': () => import('./ai-agents/AgentArticlePage'),
  'kafka-streams': () => import('./LabKafkaStreams'),
};

function labEntry(id: LabId, load: LabLoader) {
  const href = labPath(id);
  return { id, href, load, Page: lazy(load) };
}

export const labEntries = LAB_IDS.map((id) => labEntry(id, labLoaders[id]));
