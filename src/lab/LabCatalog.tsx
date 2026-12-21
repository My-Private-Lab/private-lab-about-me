import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import { useLang } from '../i18n';
import { ArrowRightIcon } from '../icons';
import { PageDescription } from '../shared/ui/PageDescription';
import { PageHeading } from '../shared/ui/PageHeading';
import { PageLayout } from '../shared/ui/PageLayout';
import { AgentPreview } from './ai-agents/AgentPreview';
import { getLabCatalog, type LabCatalogItem } from './catalog';
import { getLabCopy } from './copy';
import { TimelineGraphic } from './TimelineGraphic';
import styles from './Lab.module.css';

interface CatalogItemProps {
  href: LabCatalogItem['href'];
  title: string;
  topic: string;
  summary: string;
  action: string;
  children: ReactNode;
}

function CatalogItem({ href, title, topic, summary, action, children }: CatalogItemProps) {
  return (
    <Link to={href} className={styles.simCatalogCard}>
      <div className={styles.simCatalogInfo}>
        <h2 className={`type-headline-md ${styles.simCatalogTitle}`}>{title}</h2>
        <span className={`type-label-md ${styles.topicTag}`}>{topic}</span>
        <p className={`type-body-md ${styles.simCatalogSummary}`}>{summary}</p>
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
  const catalog = getLabCatalog(lang);
  const copy = getLabCopy(lang);

  usePageMeta({
    title: t.pageTitle(catalog.title),
    description: catalog.lead,
  });

  return (
    <PageLayout className={styles.page}>
      <div className={styles.intro}>
        <PageHeading title={catalog.title} backTo="/" backLabel={t.backToHome} />
        <PageDescription>{catalog.lead}</PageDescription>
      </div>

      <section className={styles.simCatalogList} aria-label={catalog.title}>
        {catalog.items.map((item) => (
          <CatalogItem
            key={item.id}
            href={item.href}
            title={item.title}
            topic={item.topic}
            summary={item.summary}
            action={item.action}
          >
            {item.id === 'ai-agents' ? (
              <AgentPreview lang={lang} />
            ) : (
              <TimelineGraphic
                mode="preview"
                copy={copy.kafka.svg}
                ariaLabel={catalog.kafkaPreviewAriaLabel}
              />
            )}
          </CatalogItem>
        ))}
      </section>
    </PageLayout>
  );
}
