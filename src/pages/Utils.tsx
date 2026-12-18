import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import { useLang } from '../i18n';
import { ArrowRightIcon } from '../icons';
import { PageDescription } from '../shared/ui/PageDescription';
import { PageHeading } from '../shared/ui/PageHeading';
import { PageLayout } from '../shared/ui/PageLayout';
import { tools } from '../tools/registry';
import styles from './Utils.module.css';

export default function Utils() {
  const { t } = useLang();
  usePageMeta({ title: t.pageTitle(t.utils.title) });

  return (
    <PageLayout>
      <div className={styles.intro}>
        <PageHeading title={t.utils.title} backTo="/" backLabel={t.backToHome} />
        <PageDescription>{t.utils.description}</PageDescription>
      </div>

      <ul className={styles.list}>
        {tools.map(({ id, href }) => {
          const texts = t.data[id];
          const title = 'title' in texts ? texts.title : id;

          return (
            <li key={id} className={styles.item}>
              <Link to={href} className={styles.row}>
                <span className={`type-title-lg ${styles.rowTitle}`}>{title}</span>
                <span className={`type-body-md ${styles.rowDescription}`}>{texts.description}</span>
                <span className={styles.rowArrow} aria-hidden="true">
                  <ArrowRightIcon />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </PageLayout>
  );
}
