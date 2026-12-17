import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { courtCountProject, shelflyProject } from '../content/projects';
import { usePageMeta } from '../hooks/usePageMeta';
import { useLang } from '../i18n';
import { ExternalLinkIcon } from '../icons';
import { PortalBackLink } from '../shared/ui/PortalBackLink';
import styles from './Projects.module.css';

const PROJECT_ANCHORS = new Set<string>([
  courtCountProject.id,
  courtCountProject.howAnchorId,
  shelflyProject.id,
]);

export default function Projects() {
  const { t } = useLang();
  const location = useLocation();

  usePageMeta({
    title: t.pageTitle(t.projects.title),
    description: t.projects.lead,
  });

  useEffect(() => {
    const hash = location.hash.slice(1);
    if (!hash || !PROJECT_ANCHORS.has(hash)) return;
    const el = document.getElementById(hash);
    if (!el) return;
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
    el.focus({ preventScroll: true });
  }, [location.hash, location.key]);

  const courtcount = t.projects.courtcount;
  const shelfly = t.projects.shelfly;

  return (
    <main className={`portal ${styles.page}`}>
      <div className="portal-container">
        <div className={styles.intro}>
          <h1 className={`type-display-lg ${styles.heading}`}>
            <PortalBackLink to="/" label={t.backToHome} />
            <span>{t.projects.title}</span>
          </h1>
          <p className={`type-body-lg ${styles.lead}`}>{t.projects.lead}</p>
        </div>

        <section
          id={courtCountProject.id}
          tabIndex={-1}
          className={styles.caseSection}
          aria-labelledby="project-courtcount-title"
        >
          <aside className={styles.rail}>
            <div className={styles.titleGroup}>
              <h2 id="project-courtcount-title" className="type-headline-lg">
                {courtCountProject.name}
              </h2>
              <span className={`type-label-md ${styles.tag}`}>{courtCountProject.badge}</span>
            </div>
            <p className={`type-body-sm ${styles.railSubtitle}`}>{courtcount.subtitle}</p>

            <dl className={styles.facts}>
              <div className={styles.fact}>
                <dt className="type-label-md">{t.projects.facts.role}</dt>
                <dd className="type-body-md">{courtcount.facts.role}</dd>
              </div>
              <div className={styles.fact}>
                <dt className="type-label-md">{t.projects.facts.audience}</dt>
                <dd className="type-body-md">{courtcount.facts.audience}</dd>
              </div>
              <div className={styles.fact}>
                <dt className="type-label-md">{t.projects.facts.scope}</dt>
                <dd className="type-body-md">{courtcount.facts.scope}</dd>
              </div>
              <div className={styles.fact}>
                <dt className="type-label-md">{t.projects.facts.website}</dt>
                <dd>
                  <a
                    href={courtCountProject.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`type-label-lg ${styles.factLink}`}
                  >
                    <span>{courtCountProject.domain}</span>
                    <ExternalLinkIcon />
                  </a>
                </dd>
              </div>
            </dl>
          </aside>

          <div className={styles.narrative}>
            <div className={styles.prose}>
              <p className="type-body-lg">{courtcount.overviewLead}</p>
              <p className={`type-body-md ${styles.muted}`}>{courtcount.overviewBody}</p>
            </div>

            <div id={courtCountProject.howAnchorId} tabIndex={-1} className={styles.howPanel}>
              <h3 className="type-title-lg">{courtcount.howTitle}</h3>
              <ul className={styles.howList}>
                {courtCountProject.stageIds.map((stageId) => {
                  const stage = courtcount.stages[stageId];
                  return (
                    <li key={stageId}>
                      <span className="type-title-md">{stage.title}</span>
                      <span className={`type-body-sm ${styles.muted}`}>{stage.description}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        <section
          id={shelflyProject.id}
          tabIndex={-1}
          className={styles.shelflySection}
          aria-labelledby="project-shelfly-title"
        >
          <div className={styles.rail}>
            <h2 id="project-shelfly-title" className="type-headline-md">
              {shelflyProject.name}
            </h2>
            <p className={`type-body-sm ${styles.shelflySubtitle}`}>{shelfly.subtitle}</p>
          </div>
          <div className={styles.narrative}>
            <p className={`type-body-md ${styles.shelflyBody}`}>{shelfly.description}</p>
            <div className={styles.shelflyActions}>
              <a
                href={shelflyProject.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`type-label-lg ${styles.actionLink}`}
              >
                <span>{shelfly.openLink}</span>
                <ExternalLinkIcon />
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
