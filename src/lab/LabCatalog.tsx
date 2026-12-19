import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import { useLang } from '../i18n';
import { ArrowRightIcon } from '../icons';
import { PageDescription } from '../shared/ui/PageDescription';
import { PageHeading } from '../shared/ui/PageHeading';
import { PageLayout } from '../shared/ui/PageLayout';
import { labPath } from '../tools/paths';
import { AgentPreview } from './ai-agents/AgentPreview';
import { overview } from './ai-agents/overview';
import { getLabCopy } from './copy';
import { TimelineGraphic } from './TimelineGraphic';
import styles from './Lab.module.css';

interface CatalogItemProps {
  href: ReturnType<typeof labPath>;
  title: string;
  topic: string;
  summary: string;
  meta: readonly string[];
  action: string;
  children: ReactNode;
}

function CatalogItem({ href, title, topic, summary, meta, action, children }: CatalogItemProps) {
  return (
    <Link to={href} className={styles.simCatalogCard}>
      <div className={styles.simCatalogInfo}>
        <h2 className={`type-headline-md ${styles.simCatalogTitle}`}>{title}</h2>
        <span className={`type-label-md ${styles.topicTag}`}>{topic}</span>
        <p className={`type-body-md ${styles.simCatalogSummary}`}>{summary}</p>
        <ul className={styles.specChips} aria-hidden="true">
          {meta.map(item => <li key={item} className={`type-mono-sm ${styles.specChip}`}>{item}</li>)}
        </ul>
        <span className={`type-label-lg ${styles.simCatalogAction}`}>
          <span>{action}</span>
          <ArrowRightIcon />
        </span>
      </div>
      <div className={styles.simCatalogPreview}>{children}</div>
    </Link>
  );
}

export default function LabCatalog() {
  const { lang, t } = useLang();
  const copy = getLabCopy(lang);
  const story = overview[lang];

  usePageMeta({
    title: t.pageTitle(copy.catalog.title),
    description: copy.catalog.lead,
  });

  return (
    <PageLayout className={styles.page}>
      <div className={styles.intro}>
        <PageHeading title={copy.catalog.title} backTo="/" backLabel={t.backToHome} />
        <PageDescription>{copy.catalog.lead}</PageDescription>
      </div>

      <section className={styles.simCatalogList} aria-label={copy.catalog.title}>
        <CatalogItem
          href={labPath('ai-agents')}
          title={story.title}
          topic={story.kind}
          summary={story.summary}
          meta={['LLM', 'RAG', 'MCP', 'Harness']}
          action={story.action}
        >
          <AgentPreview lang={lang} />
        </CatalogItem>
        <CatalogItem
          href={labPath('kafka-streams')}
          title={copy.catalog.itemTitle}
          topic={copy.catalog.topic}
          summary={copy.catalog.summary}
          meta={copy.catalog.meta}
          action={copy.catalog.action}
        >
          <TimelineGraphic mode="preview" copy={copy.kafka.svg} ariaLabel={copy.catalog.previewAriaLabel} />
        </CatalogItem>
      </section>
    </PageLayout>
  );
}
