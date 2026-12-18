import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import { useLang } from '../i18n';
import { ArrowRightIcon } from '../icons';
import { PageDescription } from '../shared/ui/PageDescription';
import { PageHeading } from '../shared/ui/PageHeading';
import { PageLayout } from '../shared/ui/PageLayout';
import { labPath } from '../tools/paths';
import { getLabCopy } from './copy';
import { TimelineGraphic } from './TimelineGraphic';
import styles from './Lab.module.css';

export default function LabCatalog() {
  const { lang, t } = useLang();
  const copy = getLabCopy(lang);
  const taskHref = labPath('kafka-streams');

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
        <Link to={taskHref} className={styles.simCatalogCard}>
          <div className={styles.simCatalogInfo}>
            <h2 className={`type-headline-md ${styles.simCatalogTitle}`}>{copy.catalog.itemTitle}</h2>
            <span className={`type-label-md ${styles.topicTag}`}>{copy.catalog.topic}</span>
            <p className={`type-body-md ${styles.simCatalogSummary}`}>{copy.catalog.summary}</p>

            <ul className={styles.specChips} aria-hidden="true">
              {copy.catalog.meta.map((item) => (
                <li key={item} className={`type-mono-sm ${styles.specChip}`}>
                  {item}
                </li>
              ))}
            </ul>

            <span className={`type-label-lg ${styles.simCatalogAction}`}>
              <span>{copy.catalog.action}</span>
              <ArrowRightIcon />
            </span>
          </div>

          <div className={styles.simCatalogPreview}>
            <TimelineGraphic
              mode="preview"
              copy={copy.kafka.svg}
              ariaLabel={copy.catalog.previewAriaLabel}
            />
          </div>
        </Link>
      </section>
    </PageLayout>
  );
}
