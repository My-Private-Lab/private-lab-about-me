import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import { useLang } from '../i18n';
import { ArrowRightIcon } from '../icons';
import { PortalBackLink } from '../shared/ui/PortalBackLink';
import { tools } from '../tools/registry';
import styles from './Utils.module.css';

export default function Utils() {
  const { t } = useLang();
  usePageMeta({ title: t.pageTitle(t.utils.title) });

  return (
    <main className={`portal ${styles.page}`}>
      <div className="portal-container">
        <div className={styles.intro}>
          <h1 className={`type-display-lg ${styles.heading}`}>
            <PortalBackLink to="/" label={t.backToHome} />
            <span>{t.utils.title}</span>
          </h1>
          <p className={`type-body-lg ${styles.lead}`}>{t.utils.description}</p>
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
      </div>
    </main>
  );
}
