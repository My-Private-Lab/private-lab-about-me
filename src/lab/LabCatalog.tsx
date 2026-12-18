import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import { useLang } from '../i18n';
import { ArrowRightIcon } from '../icons';
import { PortalBackLink } from '../shared/ui/PortalBackLink';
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
    <main className={`portal ${styles.page}`}>
      <div className="portal-container">
        <div className={styles.intro}>
          <h1 className={`type-display-lg ${styles.heading}`}>
            <PortalBackLink to="/" label={t.backToHome} />
            <span>{copy.catalog.title}</span>
          </h1>
          <p className={`type-body-lg ${styles.lead}`}>{copy.catalog.lead}</p>
        </div>

        <section className={styles.simCatalogList} aria-label={copy.catalog.title}>
          <Link to={taskHref} className={styles.simCatalogCard}>
            <div className={styles.simCatalogInfo}>
              <span className={`type-label-md ${styles.topicTag}`}>{copy.catalog.topic}</span>
              <h2 className={`type-headline-md ${styles.simCatalogTitle}`}>{copy.catalog.itemTitle}</h2>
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
      </div>
    </main>
  );
}
