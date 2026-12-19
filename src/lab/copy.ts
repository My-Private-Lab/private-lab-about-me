import type { Lang } from '../i18n';
import type { AnswerChoice, EventOutcome } from './kafkaStreamsModel';

export interface LabCopy {
  backToLab: string;
  catalog: {
    title: string;
    lead: string;
    topic: string;
    itemTitle: string;
    summary: string;
    meta: readonly string[];
    action: string;
    previewAriaLabel: string;
  };
  kafka: {
    pageTitle: string;
    title: string;
    topicLabel: string;
    problemStatement: string;
    question: string;
    answerHeading: string;
    choiceGroupLabel: string;
    choiceAria: (n: AnswerChoice) => string;
    checkButton: string;
    resetButton: string;
    preCheckHint: string;
    verdictCorrect: string;
    verdictWrong: string;
    verdictAnswer: string;
    legend: {
      window: string;
      grace: string;
      streamTime: string;
      accepted: string;
      otherWindow: string;
      dropped: string;
    };
    svg: {
      ariaLabel: string;
      windowTag: string;
      graceTag: string;
      streamTimeShort: string;
      rowAria: (order: number, timestamp: string, streamTime: string) => string;
    };
    stepper: {
      prevLabel: string;
      nextLabel: string;
      stepCounter: (step: number, total: number) => string;
      arrivedLabel: string;
      streamTimeLabel: string;
      noSpoilersNote: string;
      stepHint: string;
    };
    walkthrough: {
      selectedStepHeading: string;
      allStepsHeading: string;
      streamTimeCol: string;
      countCol: (count: number) => string;
      outcomes: Record<EventOutcome, string>;
      reasons: readonly [string, string, string, string, string];
    };
    tradeoff: {
      heading: string;
      body: string;
    };
  };
}

const ruCopy: LabCopy = {
  backToLab: 'В лабораторию',
  catalog: {
    title: 'Лаборатория',
    lead: 'Интерактивные статьи и задачи для инженеров. Меняйте условия и смотрите, как ведёт себя система.',
    topic: 'Kafka Streams',
    itemTitle: 'Окно и grace period в Kafka Streams',
    summary:
      'Проследите за движением stream time по пяти событиям и проверьте, какие опоздавшие покупки примет окно [10:00, 10:05).',
    meta: ['1 партиция', '1 state store', 'окно 5 мин', 'grace 2 мин'],
    action: 'Открыть симуляцию',
    previewAriaLabel: 'Мини-график окна [10:00, 10:05), зоны grace 2 минуты и пяти событий',
  },
  kafka: {
    pageTitle: 'Окно и grace period в Kafka Streams',
    title: 'Окно и grace period в Kafka Streams',
    topicLabel: 'Kafka Streams',
    problemStatement:
      'В Kafka Streams в одну партицию с одним state store по очереди приходят пять покупок с одним ключом и метками времени 10:01, 10:06, 10:04, 10:07 и 10:03. Для подсчёта настроено 5-минутное tumbling-окно [10:00, 10:05) с grace period 2 минуты.',
    question: 'Сколько покупок окажется в окне [10:00, 10:05)?',
    answerHeading: 'Ваш ответ',
    choiceGroupLabel: 'Количество покупок в окне [10:00, 10:05)',
    choiceAria: (n) => (n === 1 ? '1 покупка' : n === 5 ? '5 покупок' : `${n} покупки`),
    checkButton: 'Проверить',
    resetButton: 'Сбросить',
    preCheckHint: 'Выберите вариант и нажмите «Проверить», чтобы открыть разбор по каждому событию.',
    verdictCorrect: 'Верно.',
    verdictWrong: 'Не совсем.',
    verdictAnswer: 'В окне [10:00, 10:05) окажется 2 покупки.',
    legend: {
      window: 'Окно [10:00, 10:05)',
      grace: 'Grace 2 мин (до 10:07)',
      streamTime: 'Stream time',
      accepted: 'В окне',
      otherWindow: 'Другое окно',
      dropped: 'Отброшено',
    },
    svg: {
      ariaLabel: 'Временная шкала окна [10:00, 10:05), зоны grace 2 минуты и пяти покупок по порядку поступления',
      windowTag: '[10:00, 10:05)',
      graceTag: 'grace 2m',
      streamTimeShort: 'stream',
      rowAria: (order, timestamp, streamTime) =>
        `Событие ${order}, метка ${timestamp}, stream time ${streamTime}`,
    },
    stepper: {
      prevLabel: 'Предыдущее событие',
      nextLabel: 'Следующее событие',
      stepCounter: (step, total) => `Шаг ${step} из ${total}`,
      arrivedLabel: 'Событие',
      streamTimeLabel: 'Stream time',
      noSpoilersNote: 'Шаги показывают порядок поступления и stream time без подсказок по итогу.',
      stepHint: 'Нажмите на шаг или точку на графике',
    },
    walkthrough: {
      selectedStepHeading: 'Разбор выбранного шага',
      allStepsHeading: 'Все пять событий',
      streamTimeCol: 'stream time',
      countCol: (count) => `счёт: ${count}`,
      outcomes: {
        counted: 'Учтено',
        other_window: 'Другое окно',
        accepted_late: 'Принято в grace',
        closes_grace: 'Закрывает grace',
        dropped_late: 'Отброшено',
      },
      reasons: [
        'Первая покупка задаёт stream time = 10:01. Метка 10:01 лежит внутри [10:00, 10:05), окно открыто. Счётчик окна: 1.',
        'Метка 10:06 относится к следующему окну [10:05, 10:10), но продвигает stream time партиции до 10:06. Первое окно остаётся открытым до 10:07.',
        'Событие приходит с опозданием, но stream time (максимум по партиции) остаётся 10:06. Порог закрытия равен 10:05 + 2 мин = 10:07. Так как 10:06 < 10:07, покупка принята. Счётчик: 2.',
        'Метка 10:07 попадает в [10:05, 10:10) и поднимает stream time до 10:07. Достигнуто равенство 10:07 = 10:05 + 2 мин: окно [10:00, 10:05) больше не принимает поздние записи.',
        'Метка 10:03 относится к [10:00, 10:05), но stream time уже 10:07. При равенстве stream time = windowEnd + grace (10:07) Kafka Streams отбрасывает запись. Итог: 2.',
      ],
    },
    tradeoff: {
      heading: 'Grace period: stream time, а не настенные часы',
      body: 'Grace отсчитывается по stream time партиции (бегущему максимуму меток событий), а не по системным часам сервера. Более длинный grace захватывает больше опоздавших записей и повышает полноту агрегата, но задерживает финальный результат окна и дольше держит состояние в state store.',
    },
  },
};

const enCopy: LabCopy = {
  backToLab: 'Back to Lab',
  catalog: {
    title: 'Lab',
    lead: 'Interactive articles and exercises for engineers. Change the inputs and see how a system behaves.',
    topic: 'Kafka Streams',
    itemTitle: 'Tumbling window and grace period in Kafka Streams',
    summary:
      'Step through partition stream time across five events and check which late purchases [10:00, 10:05) accepts.',
    meta: ['1 partition', '1 state store', '5 min window', '2 min grace'],
    action: 'Open simulation',
    previewAriaLabel: 'Mini timeline preview of [10:00, 10:05) window, 2 min grace region, and five events',
  },
  kafka: {
    pageTitle: 'Tumbling window and grace period in Kafka Streams',
    title: 'Tumbling window and grace period in Kafka Streams',
    topicLabel: 'Kafka Streams',
    problemStatement:
      'In Kafka Streams, five purchases with the same key arrive in order on one partition backed by one state store with timestamps 10:01, 10:06, 10:04, 10:07, and 10:03. They are aggregated using a 5-minute tumbling window [10:00, 10:05) with a 2-minute grace period.',
    question: 'How many purchases end up in window [10:00, 10:05)?',
    answerHeading: 'Your answer',
    choiceGroupLabel: 'Number of purchases in window [10:00, 10:05)',
    choiceAria: (n) => (n === 1 ? '1 purchase' : `${n} purchases`),
    checkButton: 'Check',
    resetButton: 'Reset',
    preCheckHint: 'Pick an option and click Check to reveal the per-event walkthrough.',
    verdictCorrect: 'Correct.',
    verdictWrong: 'Not quite.',
    verdictAnswer: 'Window [10:00, 10:05) counts 2 purchases.',
    legend: {
      window: 'Window [10:00, 10:05)',
      grace: 'Grace 2 min (to 10:07)',
      streamTime: 'Stream time',
      accepted: 'Counted',
      otherWindow: 'Other window',
      dropped: 'Dropped',
    },
    svg: {
      ariaLabel: 'Timeline of window [10:00, 10:05), 2 minute grace region, and five purchases in arrival order',
      windowTag: '[10:00, 10:05)',
      graceTag: 'grace 2m',
      streamTimeShort: 'stream',
      rowAria: (order, timestamp, streamTime) =>
        `Event ${order}, timestamp ${timestamp}, stream time ${streamTime}`,
    },
    stepper: {
      prevLabel: 'Previous event',
      nextLabel: 'Next event',
      stepCounter: (step, total) => `Step ${step} of ${total}`,
      arrivedLabel: 'Event',
      streamTimeLabel: 'Stream time',
      noSpoilersNote: 'Steps show arrival order and running stream time without revealing the final count.',
      stepHint: 'Click a step or plot point to inspect',
    },
    walkthrough: {
      selectedStepHeading: 'Highlighted step reasoning',
      allStepsHeading: 'All five events',
      streamTimeCol: 'stream time',
      countCol: (count) => `count: ${count}`,
      outcomes: {
        counted: 'Counted',
        other_window: 'Other window',
        accepted_late: 'Accepted in grace',
        closes_grace: 'Closes grace',
        dropped_late: 'Dropped',
      },
      reasons: [
        'First purchase sets stream time to 10:01. Timestamp 10:01 is inside [10:00, 10:05) and the window is open. Window count: 1.',
        'Timestamp 10:06 belongs to the next window [10:05, 10:10), while advancing partition stream time to 10:06. The first window stays open until 10:07.',
        'Arrives out of order, yet running-max stream time stays at 10:06. Close threshold is 10:05 + 2 min = 10:07. Since 10:06 < 10:07, this purchase is accepted. Count: 2.',
        'Timestamp 10:07 falls in [10:05, 10:10) and advances stream time to 10:07. Equality 10:07 = 10:05 + 2 min is reached: window [10:00, 10:05) now closes to late records.',
        'Timestamp 10:03 targets [10:00, 10:05), but stream time is already 10:07. At equality stream time = windowEnd + grace (10:07), Kafka Streams drops the record. Final count: 2.',
      ],
    },
    tradeoff: {
      heading: 'Grace period: stream time, not wall-clock time',
      body: 'Grace is tracked using partition stream time (the running maximum of observed event timestamps), never server wall-clock time. A wider grace captures more late records and improves completeness, but increases latency to final results and keeps window state in the store longer.',
    },
  },
};

export function getLabCopy(lang: Lang): LabCopy {
  return lang === 'ru' ? ruCopy : enCopy;
}
