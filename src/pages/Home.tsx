import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PORTRAIT_SRC, profileContacts, type ContactId } from '../content/profile';
import { courtCountProject, shelflyProject } from '../content/projects';
import { usePageMeta } from '../hooks/usePageMeta';
import { useLang } from '../i18n';
import {
  ArrowRightIcon,
  EmailIcon,
  ExternalLinkIcon,
  GitHubIcon,
  LinkedInIcon,
  TelegramIcon,
} from '../icons';
import { PageLayout } from '../shared/ui/PageLayout';
import { getLabCatalog } from '../lab/catalog';
import { toolPath } from '../tools/paths';
import styles from './Home.module.css';

const homeToolIds = ['kafka-topic-calculator', 'snowflake'] as const;

function ContactIcon({ id }: { id: ContactId }) {
  switch (id) {
    case 'email':
      return <EmailIcon />;
    case 'telegram':
      return <TelegramIcon />;
    case 'linkedin':
      return <LinkedInIcon />;
    case 'github':
      return <GitHubIcon />;
  }
}

export default function Home() {
  const { lang, t } = useLang();
  const labCatalog = getLabCatalog(lang);
  const location = useLocation();
  const contactsRef = useRef<HTMLElement>(null);

  usePageMeta({
    title: t.home.title,
    description: t.home.metaDescription,
  });

  useEffect(() => {
    if (location.hash !== '#contacts') return;
    const el = contactsRef.current;
    if (!el) return;
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
    }
    el.focus({ preventScroll: true });
  }, [location.hash, location.key]);

  return (
    <PageLayout className={styles.page}>
      <div className={styles.layout}>
          <section className={styles.identity} aria-label={t.home.identityLabel}>
            <img
              src={PORTRAIT_SRC}
              alt={t.home.avatarAlt}
              width={104}
              height={104}
              fetchPriority="high"
              className={styles.portrait}
            />
            <div className={styles.identityText}>
              <h1 className="type-display-lg">{t.home.name}</h1>
              <p className={`type-body-md ${styles.subtitle}`}>{t.home.subtitle}</p>
            </div>
          </section>

          <section className={styles.intro} aria-label={t.home.aboutLabel}>
            <div className={styles.prose}>
              <p className="type-body-lg">{t.home.introLead}</p>
              <p className="type-body-lg">{t.home.introBody}</p>
            </div>
          </section>

          <nav
            id="contacts"
            ref={contactsRef}
            tabIndex={-1}
            className={styles.contacts}
            aria-label={t.home.contactsHeading}
          >
            <div className={`type-label-md ${styles.contactsHeading}`}>{t.home.contactsHeading}</div>
            <div className={styles.contactsList}>
              {profileContacts.map((contact) => {
                const label = contact.label ?? t.home.email;
                return (
                  <a
                    key={contact.id}
                    href={contact.href}
                    target={contact.external ? '_blank' : undefined}
                    rel={contact.external ? 'noopener noreferrer' : undefined}
                    className={`type-label-lg ${styles.contactLink}`}
                  >
                    <ContactIcon id={contact.id} />
                    <span>{label}</span>
                  </a>
                );
              })}
            </div>
          </nav>

          <section className={styles.projects} aria-labelledby="home-projects-title">
            <div className={styles.sectionHead}>
              <h2 id="home-projects-title" className="type-headline-md">
                {t.projects.title}
              </h2>
              <Link to="/projects" className={`type-label-lg ${styles.actionLink}`}>
                <span>{t.home.allProjects}</span>
                <ArrowRightIcon />
              </Link>
            </div>

            <article className={styles.featuredCard}>
              <div className={styles.featuredTop}>
                <h3 className="type-title-lg">{courtCountProject.name}</h3>
                <a
                  href={courtCountProject.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`type-label-md ${styles.actionLink}`}
                >
                  <span>{courtCountProject.domain}</span>
                  <ExternalLinkIcon />
                </a>
              </div>
              <p className={`type-body-md ${styles.muted}`}>{t.projects.courtcount.summary}</p>
              <div className={styles.featuredActions}>
                <Link to={courtCountProject.casePath} className={`type-label-lg ${styles.actionLink}`}>
                  <span>{t.home.openCase}</span>
                  <ArrowRightIcon />
                </Link>
                <Link to={courtCountProject.howPath} className={`type-label-lg ${styles.actionLink}`}>
                  <span>{t.home.howItWorks}</span>
                  <ArrowRightIcon />
                </Link>
              </div>
            </article>

            <article className={styles.shelflyRow}>
              <div className={styles.shelflyCopy}>
                <h3 className="type-title-md">{shelflyProject.name}</h3>
                <p className={`type-body-sm ${styles.shelflyDesc}`}>{t.projects.shelfly.summary}</p>
              </div>
              <a
                href={shelflyProject.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`type-label-md ${styles.actionLink}`}
              >
                <span>{shelflyProject.domain}</span>
                <ExternalLinkIcon />
              </a>
            </article>
          </section>

          <section className={styles.tools} aria-labelledby="home-tools-title">
            <div className={styles.sectionHead}>
              <h2 id="home-tools-title" className="type-headline-md">
                {t.utils.title}
              </h2>
              <Link to="/utils" className={`type-label-lg ${styles.actionLink}`}>
                <span>{t.home.allUtils}</span>
                <ArrowRightIcon />
              </Link>
            </div>
            <ul className={styles.toolList}>
              {homeToolIds.map((id) => {
                const texts = t.data[id];

                return (
                  <li key={id}>
                    <Link to={toolPath(id)} className={styles.toolRow}>
                      <span className={`type-title-md ${styles.toolTitle}`}>{texts.title}</span>
                      <span className={`type-body-sm ${styles.toolDesc}`}>{texts.description}</span>
                      <span className={styles.toolArrow} aria-hidden="true">
                        <ArrowRightIcon />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className={styles.lab} aria-labelledby="home-lab-title">
            <div className={styles.sectionHead}>
              <h2 id="home-lab-title" className="type-headline-md">
                {labCatalog.title}
              </h2>
              <Link to="/lab" className={`type-label-lg ${styles.actionLink}`}>
                <span>{t.home.allLab}</span>
                <ArrowRightIcon />
              </Link>
            </div>
            <ul className={styles.toolList}>
              {labCatalog.items.map(({ id, href, title, summary }) => (
                <li key={id}>
                  <Link to={href} className={styles.toolRow}>
                    <span className={`type-title-md ${styles.toolTitle}`}>{title}</span>
                    <span className={`type-body-sm ${styles.toolDesc}`}>{summary}</span>
                    <span className={styles.toolArrow} aria-hidden="true">
                      <ArrowRightIcon />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
      </div>
    </PageLayout>
  );
}
