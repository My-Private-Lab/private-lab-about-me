import { useState } from 'react';
import type { Lang } from '../../i18n';
import type { ChapterId } from './article';
import { initial, simulate, type Actor, type Link } from './experiments';
import styles from './Experiment.module.css';

export interface ExperimentProps {
  id: ChapterId;
  lang: Lang;
}

const icons = {
  chat: <path d="M5 5h22a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H13l-7 5v-5H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M9 12h14 M9 17h9" />,
  model: (
    <>
      <path d="M8 9l5.5 5M8 23l5.5-5M18.5 14 24 9M18.5 18l5.5 5M9 7h14M9 25h14" />
      <circle cx="6" cy="7" r="3" /><circle cx="6" cy="25" r="3" />
      <circle cx="26" cy="7" r="3" /><circle cx="26" cy="25" r="3" />
      <circle cx="16" cy="16" r="3.5" />
    </>
  ),
  log: (
    <>
      <path d="M14 28H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10l7 7v4M17 3v7h7M10 14h6M10 19h4M20 21v-2a3.5 3.5 0 0 1 7 0v2" />
      <rect x="18" y="21" width="11" height="8" rx="1.5" />
    </>
  ),
  harness: (
    <>
      <path d="M3 7h4m6 0h16M3 16h16m6 0h4M3 25h7m6 0h13" />
      <circle cx="10" cy="7" r="3" /><circle cx="22" cy="16" r="3" /><circle cx="13" cy="25" r="3" />
    </>
  ),
  box: <path d="m16 2 12 7v14l-12 7-12-7V9Zm0 28V16L4 9m12 7 12-7M10 5.5l12 7V17" />,
  stop: <path d="m8 8 16 16M8 24 24 8" />,
  flask: <path d="M11 3h10m-8 0v9L4 26q-1 3 2 3h20q3 0 2-3l-9-14V3M10 18h12" />,
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {icons[name]}
    </svg>
  );
}

function Participant({ actor, offline }: { actor: Actor; offline?: boolean }) {
  return (
    <div className={`type-title-md ${styles.actor}`} data-offline={offline}>
      <Icon name={actor.icon} />
      <span>{actor.name}</span>
    </div>
  );
}

function Connection({ link }: { link: Link }) {
  return (
    <div className={`type-body-sm ${styles.link}`}>
      {'blocked' in link ? (
        <>
          <span>{link.blocked}</span>
          <div className={styles.stop}><Icon name="stop" /></div>
        </>
      ) : (
        <>
          <span>{link[0].text}</span>
          <div className={styles.wires}>
            {link.map(({ reverse }, i) => <i key={i} className={reverse ? styles.reverse : undefined} />)}
          </div>
          {link[1] && <span>{link[1].text}</span>}
        </>
      )}
    </div>
  );
}

function describe(left: Actor, link: Link, right: Actor, lang: Lang) {
  if ('blocked' in link) return `${left.name}, ${right.name}: ${link.blocked}.`;
  return link.map(({ text, reverse }) => {
    const [from, to] = reverse ? [right, left] : [left, right];
    return lang === 'ru'
      ? `Отправитель: ${from.name}. Получатель: ${to.name}. Сообщение: ${text}.`
      : `From ${from.name} to ${to.name}: ${text}.`;
  }).join(' ');
}

export function Experiment({ id, lang }: ExperimentProps) {
  const [on, setOn] = useState(initial[id]);
  const { toggle, flow, result } = simulate(id, lang, on);
  const [left, first, center, second, right] = flow;
  const ru = lang === 'ru';
  return (
    <figure className={styles.experiment}>
      <figcaption>
        <span className={`type-label-lg ${styles.simulation}`}>
          <Icon name="flask" />{ru ? 'Симуляция' : 'Simulation'}
        </span>
        <button
          className={`type-label-lg ${styles.toggle}`}
          type="button"
          role="switch"
          aria-checked={on}
          onClick={() => setOn(value => !value)}
        >
          {toggle}<span aria-hidden="true" />
        </button>
      </figcaption>
      <div
        className={styles.flow}
        role="img"
        aria-label={`${describe(left, first, center, lang)} ${describe(center, second, right, lang)}`}
      >
        <Participant actor={left} offline={'blocked' in first} />
        <Connection link={first} />
        <Participant actor={center} />
        <Connection link={second} />
        <Participant actor={right} offline={'blocked' in second} />
      </div>
      <div className={`type-body-md ${styles.outcome}`} aria-live="polite" aria-atomic="true">
        <strong className="type-title-md">
          {id === 'prompt' ? (ru ? 'Ответ модели' : 'Model reply') : (ru ? 'Результат' : 'Result')}
        </strong>
        <span>{result}</span>
      </div>
    </figure>
  );
}
