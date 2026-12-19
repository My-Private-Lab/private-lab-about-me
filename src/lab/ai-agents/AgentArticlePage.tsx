import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useLang, type Lang } from '../../i18n';
import { ChevronLeftIcon } from '../../icons';
import { PageDescription } from '../../shared/ui/PageDescription';
import { PageHeading } from '../../shared/ui/PageHeading';
import { PageLayout } from '../../shared/ui/PageLayout';
import { articles, chapterIds, type ChapterId } from './article';
import { Experiment } from './Experiment';
import { overview } from './overview';
import { sources } from './sources';
import styles from './AgentArticlePage.module.css';

const labels = {
  ru: {
    back: 'В лабораторию', contents: 'Оглавление', sources: 'Источники',
    counter: (n: number) => `Глава ${n} из ${chapterIds.length}`,
    conclusion: 'Так почему упала сборка #184?',
  },
  en: {
    back: 'Back to Lab', contents: 'Contents', sources: 'Sources',
    counter: (n: number) => `Chapter ${n} of ${chapterIds.length}`,
    conclusion: 'So why did build #184 fail?',
  },
};

function Contents({ lang }: { lang: Lang }) {
  const [active, setActive] = useState<ChapterId>(chapterIds[0]);
  const dropdown = useRef<HTMLDetailsElement>(null);
  const copy = labels[lang];
  const { search } = useLocation();

  useEffect(() => {
    const sections = chapterIds.map(id => document.getElementById(id));
    function update() {
      let current: ChapterId = chapterIds[0];
      sections.forEach((section, index) => {
        if (section && section.getBoundingClientRect().top <= window.innerHeight * 0.25) {
          current = chapterIds[index];
        }
      });
      setActive(current);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [lang]);

  const list = (
    <ol>
      {chapterIds.map((id, i) => (
        <li key={id}>
          <Link
            to={{ search, hash: `#${id}` }}
            aria-current={active === id ? 'location' : undefined}
            onClick={() => { if (dropdown.current) dropdown.current.open = false; }}
          >
            <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            {articles[lang].chapters[id].short}
          </Link>
        </li>
      ))}
    </ol>
  );
  return (
    <nav className={styles.contents} aria-label={copy.contents}>
      <div className={styles.wide}>
        <h2 className="type-title-md">{copy.contents}</h2>
        {list}
      </div>
      <details className={styles.narrow} ref={dropdown}>
        <summary className="type-label-lg">
          {copy.contents}<ChevronLeftIcon />
          <span>{copy.counter(chapterIds.indexOf(active) + 1)}</span>
        </summary>
        {list}
      </details>
    </nav>
  );
}

function References({ ids, lang }: { ids: readonly number[]; lang: Lang }) {
  return (
    <details className={styles.references}>
      <summary className="type-label-lg">{labels[lang].sources} ({ids.length})</summary>
      <ul>
        {ids.map(index => {
          const [name, url] = sources[index];
          return (
            <li key={index}>
              <a className="type-body-sm" href={url} target="_blank" rel="noreferrer" lang="en">{name}</a>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

export default function AgentArticlePage() {
  const { lang, t } = useLang();
  const { hash, key } = useLocation();
  const previousChapter = useRef<ChapterId>();
  const story = overview[lang];
  const { chapters, conclusion } = articles[lang];
  usePageMeta({ title: t.pageTitle(story.title), description: story.lead, article: true });

  // On direct entry the lazy article and its fonts may arrive after the initial hash scroll.
  useEffect(() => {
    const id = chapterIds.find(candidate => `#${candidate}` === hash);
    const previous = previousChapter.current;
    previousChapter.current = id;
    if (!id && previous) {
      const targets = document.querySelectorAll<HTMLElement>(
        `.${styles.wide} a[href$="#${previous}"], .${styles.narrow} summary`,
      );
      Array.from(targets).find(el => el.getClientRects().length)?.focus({ preventScroll: true });
    }
    if (!id) return;
    const section = document.getElementById(id);
    if (!section) return;
    let cancelled = false;
    let frame = 0;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      // On Back/Forward the browser restores its saved scroll position after popstate.
      frame = requestAnimationFrame(() => {
        section.scrollIntoView({ block: 'start' });
        section.focus({ preventScroll: true });
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [hash, key]);

  return (
    <PageLayout>
      <header className={styles.intro}>
        <PageHeading title={story.title} backTo="/lab" backLabel={labels[lang].back} tags={[story.kind]} />
        <PageDescription className={styles.lead}>{story.lead}</PageDescription>
      </header>
      <div className={styles.reading}>
        <Contents lang={lang} />
        <article className={`type-body-lg ${styles.story}`}>
          {chapterIds.map((id, index) => {
            const chapter = chapters[id];
            return (
              <section key={id} id={id} aria-labelledby={`${id}-title`} tabIndex={-1}>
                <h2 id={`${id}-title`} className="type-headline-md">{index + 1}. {chapter.title}</h2>
                <p>{chapter.intro}</p>
                <Experiment id={id} lang={lang} />
                <div className={styles.prose}>{chapter.body}</div>
                <References ids={chapter.refs} lang={lang} />
              </section>
            );
          })}
          <section className={styles.conclusion}>
            <h2 className="type-headline-md">{labels[lang].conclusion}</h2>
            <div className={styles.prose}>{conclusion}</div>
          </section>
        </article>
      </div>
    </PageLayout>
  );
}
