import { useState, type KeyboardEvent } from 'react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useLang } from '../i18n';
import { ChevronLeftIcon } from '../icons';
import { PortalBackLink } from '../shared/ui/PortalBackLink';
import { getLabCopy, type LabCopy } from './copy';
import {
  ANSWER_CHOICES,
  CORRECT_ANSWER,
  KAFKA_EVENTS,
  type AnswerChoice,
  type EventOutcome,
} from './kafkaStreamsModel';
import { TimelineGraphic } from './TimelineGraphic';
import styles from './Lab.module.css';

function outcomeBadgeClass(outcome: EventOutcome): string {
  switch (outcome) {
    case 'counted':
    case 'accepted_late':
      return `${styles.outcomeBadge} ${styles.outcomeAccepted}`;
    case 'dropped_late':
      return `${styles.outcomeBadge} ${styles.outcomeDropped}`;
    case 'closes_grace':
      return `${styles.outcomeBadge} ${styles.outcomeBoundary}`;
    case 'other_window':
      return `${styles.outcomeBadge} ${styles.outcomeNeutral}`;
  }
}

function stepDotClass(outcome: EventOutcome): string {
  switch (outcome) {
    case 'counted':
    case 'accepted_late':
      return `${styles.stepStatusDot} ${styles.stepStatusAccepted}`;
    case 'dropped_late':
      return `${styles.stepStatusDot} ${styles.stepStatusDropped}`;
    case 'closes_grace':
      return `${styles.stepStatusDot} ${styles.stepStatusBoundary}`;
    case 'other_window':
      return `${styles.stepStatusDot} ${styles.stepStatusNeutral}`;
  }
}

interface LegendProps {
  legend: LabCopy['kafka']['legend'];
  revealed: boolean;
}

function TimelineLegend({ legend, revealed }: LegendProps) {
  return (
    <ul className={styles.legend} aria-hidden="true">
      <li className={`type-label-md ${styles.legendItem}`}>
        <span className={`${styles.legendSwatch} ${styles.swatchWindow}`} />
        <span>{legend.window}</span>
      </li>
      <li className={`type-label-md ${styles.legendItem}`}>
        <span className={`${styles.legendSwatch} ${styles.swatchGrace}`} />
        <span>{legend.grace}</span>
      </li>
      <li className={`type-label-md ${styles.legendItem}`}>
        <span className={`${styles.legendSwatch} ${styles.swatchStream}`} />
        <span>{legend.streamTime}</span>
      </li>
      {revealed && (
        <>
          <li className={`type-label-md ${styles.legendItem}`}>
            <span className={`${styles.legendDot} ${styles.dotAccepted}`} />
            <span>{legend.accepted}</span>
          </li>
          <li className={`type-label-md ${styles.legendItem}`}>
            <span className={`${styles.legendDot} ${styles.dotNeutral}`} />
            <span>{legend.otherWindow}</span>
          </li>
          <li className={`type-label-md ${styles.legendItem}`}>
            <span className={`${styles.legendDot} ${styles.dotDropped}`} />
            <span>{legend.dropped}</span>
          </li>
        </>
      )}
    </ul>
  );
}

export default function LabKafkaStreams() {
  const { lang, t } = useLang();
  const copy = getLabCopy(lang);

  const [selectedChoice, setSelectedChoice] = useState<AnswerChoice | null>(null);
  const [checked, setChecked] = useState(false);
  const [activeStep, setActiveStep] = useState(1);

  usePageMeta({
    title: t.pageTitle(copy.kafka.pageTitle),
    description: copy.kafka.problemStatement,
  });

  const isCorrect = checked && selectedChoice === CORRECT_ANSWER;
  const activeEvent = KAFKA_EVENTS[activeStep - 1];

  const handleSelectChoice = (choice: AnswerChoice) => {
    setSelectedChoice(choice);
    if (checked) {
      setChecked(false);
    }
  };

  const handleChoiceKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = (index + 1) % ANSWER_CHOICES.length;
      handleSelectChoice(ANSWER_CHOICES[nextIndex]);
      const nextButton = event.currentTarget.parentElement?.children.item(nextIndex);
      if (nextButton instanceof HTMLElement) nextButton.focus();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIndex = (index - 1 + ANSWER_CHOICES.length) % ANSWER_CHOICES.length;
      handleSelectChoice(ANSWER_CHOICES[prevIndex]);
      const prevButton = event.currentTarget.parentElement?.children.item(prevIndex);
      if (prevButton instanceof HTMLElement) prevButton.focus();
    }
  };

  const handleCheck = () => {
    if (selectedChoice === null) return;
    setChecked(true);
  };

  const handleReset = () => {
    setSelectedChoice(null);
    setChecked(false);
    setActiveStep(1);
  };

  return (
    <main className={`portal ${styles.page}`}>
      <div className="portal-container">
        <header className={styles.taskHeader}>
          <span className={`type-label-md ${styles.topicEyebrow}`}>{copy.kafka.topicLabel}</span>
          <h1 className={`type-display-lg ${styles.heading}`}>
            <PortalBackLink to="/lab" label={copy.backToLab} />
            <span>{copy.kafka.title}</span>
          </h1>
          <p className={`type-body-lg ${styles.problemStatement}`}>{copy.kafka.problemStatement}</p>
          <p className={`type-title-lg ${styles.problemQuestion}`}>{copy.kafka.question}</p>
        </header>

        <section className={styles.simStage} aria-label={copy.kafka.svg.ariaLabel}>
          <div className={styles.simToolbar}>
            <div className={styles.stepperControls}>
              <button
                type="button"
                className={styles.iconStepButton}
                aria-label={copy.kafka.stepper.prevLabel}
                disabled={activeStep <= 1}
                onClick={() => setActiveStep((prev) => Math.max(1, prev - 1))}
              >
                <ChevronLeftIcon />
              </button>
              <span className={`type-mono-md ${styles.stepCounter}`}>
                {copy.kafka.stepper.stepCounter(activeStep, KAFKA_EVENTS.length)}
              </span>
              <button
                type="button"
                className={styles.iconStepButton}
                aria-label={copy.kafka.stepper.nextLabel}
                disabled={activeStep >= KAFKA_EVENTS.length}
                onClick={() => setActiveStep((prev) => Math.min(KAFKA_EVENTS.length, prev + 1))}
              >
                <span className={styles.flipIcon} aria-hidden="true">
                  <ChevronLeftIcon />
                </span>
              </button>
            </div>

            <dl className={styles.telemetry}>
              <div className={styles.telemetryItem}>
                <dt className="type-label-md">{copy.kafka.stepper.arrivedLabel}</dt>
                <dd className="type-mono-md">{`#${activeEvent.order} · ${activeEvent.timestamp}`}</dd>
              </div>
              <div className={styles.telemetryItem}>
                <dt className="type-label-md">{copy.kafka.stepper.streamTimeLabel}</dt>
                <dd className={`type-mono-md ${styles.telemetryStrong}`}>{activeEvent.streamTimeLabel}</dd>
              </div>
              {checked && (
                <div className={styles.telemetryItem}>
                  <dt className="type-label-md">{copy.kafka.walkthrough.countCol(activeEvent.windowCountAfter)}</dt>
                  <dd>
                    <span className={`type-label-md ${outcomeBadgeClass(activeEvent.outcome)}`}>
                      {copy.kafka.walkthrough.outcomes[activeEvent.outcome]}
                    </span>
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className={styles.simCanvasWrap}>
            <TimelineLegend legend={copy.kafka.legend} revealed={checked} />
            <TimelineGraphic
              mode="interactive"
              copy={copy.kafka.svg}
              revealed={checked}
              activeStep={activeStep}
              onSelectStep={setActiveStep}
            />
          </div>

          <div className={styles.stepRailWrap}>
            <div className={styles.stepRail} role="group" aria-label={copy.kafka.stepper.stepHint}>
              {KAFKA_EVENTS.map((ev) => {
                const isCurrent = ev.order === activeStep;
                const isFuture = ev.order > activeStep;
                return (
                  <button
                    key={ev.order}
                    type="button"
                    aria-pressed={isCurrent}
                    className={`${styles.stepPill} ${isCurrent ? styles.stepPillActive : ''} ${
                      isFuture ? styles.stepPillFuture : ''
                    }`}
                    onClick={() => setActiveStep(ev.order)}
                  >
                    <span className={`type-mono-sm ${styles.stepPillOrder}`}>{`#${ev.order}`}</span>
                    <span className={`type-mono-md ${styles.stepPillTime}`}>{ev.timestamp}</span>
                    {checked && <span className={stepDotClass(ev.outcome)} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            {!checked && (
              <p className={`type-body-sm ${styles.stepperNote}`}>{copy.kafka.stepper.noSpoilersNote}</p>
            )}
          </div>
        </section>

        <section className={styles.simAnswerDock} aria-labelledby="lab-answer-title">
          <div className={styles.simQuestionCol}>
            <h2 id="lab-answer-title" className={`type-title-lg ${styles.answerDockTitle}`}>
              {copy.kafka.answerHeading}
            </h2>
            {!checked && (
              <p className={`type-body-sm ${styles.answerDockHint}`}>{copy.kafka.preCheckHint}</p>
            )}
          </div>

          <div className={styles.simControlsCol}>
            <div
              className={styles.choiceGroup}
              role="radiogroup"
              aria-label={copy.kafka.choiceGroupLabel}
            >
              {ANSWER_CHOICES.map((choice, index) => {
                const isSelected = selectedChoice === choice;
                let stateClass = '';
                if (checked && choice === CORRECT_ANSWER) {
                  stateClass = styles.choiceCorrect;
                } else if (checked && isSelected && choice !== CORRECT_ANSWER) {
                  stateClass = styles.choiceWrong;
                } else if (isSelected) {
                  stateClass = styles.choiceSelected;
                }

                return (
                  <button
                    key={choice}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={copy.kafka.choiceAria(choice)}
                    className={`${styles.choiceButton} ${stateClass}`}
                    onClick={() => handleSelectChoice(choice)}
                    onKeyDown={(e) => handleChoiceKeyDown(e, index)}
                  >
                    <span className="type-title-lg">{choice}</span>
                  </button>
                );
              })}
            </div>

            <div className={styles.actionRow}>
              <button
                type="button"
                className={`type-label-lg ${styles.primaryButton}`}
                disabled={selectedChoice === null || checked}
                onClick={handleCheck}
              >
                {copy.kafka.checkButton}
              </button>
              <button
                type="button"
                className={`type-label-lg ${styles.secondaryButton}`}
                disabled={selectedChoice === null && !checked && activeStep === 1}
                onClick={handleReset}
              >
                {copy.kafka.resetButton}
              </button>
            </div>
          </div>

          {checked && (
            <div className={styles.simVerdictSpan}>
              <div
                role="status"
                aria-live="polite"
                className={`${styles.verdict} ${isCorrect ? styles.verdictOk : styles.verdictBad}`}
              >
                <strong className="type-title-md">
                  {isCorrect ? copy.kafka.verdictCorrect : copy.kafka.verdictWrong}
                </strong>{' '}
                <span className="type-body-sm">{copy.kafka.verdictAnswer}</span>
              </div>
            </div>
          )}
        </section>

        {checked && (
          <section className={styles.simExplanationGrid} aria-labelledby="lab-explanation-title">
            <div className={styles.simStepsPanel}>
              <div className={styles.activeStepCard}>
                <div className={styles.activeStepHead}>
                  <span className={`type-label-md ${styles.answerHeading}`}>
                    {copy.kafka.walkthrough.selectedStepHeading}
                  </span>
                  <span className={`type-label-md ${outcomeBadgeClass(activeEvent.outcome)}`}>
                    {copy.kafka.walkthrough.outcomes[activeEvent.outcome]}
                  </span>
                </div>
                <div className={`type-mono-md ${styles.activeStepMetrics}`}>
                  <span>{`#${activeEvent.order} · ${activeEvent.timestamp}`}</span>
                  <span>{`${copy.kafka.walkthrough.streamTimeCol} ${activeEvent.streamTimeLabel}`}</span>
                  <span>{copy.kafka.walkthrough.countCol(activeEvent.windowCountAfter)}</span>
                </div>
                <p className={`type-body-md ${styles.activeStepText}`}>
                  {copy.kafka.walkthrough.reasons[activeStep - 1]}
                </p>
              </div>

              <h2 id="lab-explanation-title" className={`type-title-md ${styles.allStepsTitle}`}>
                {copy.kafka.walkthrough.allStepsHeading}
              </h2>

              <ol className={styles.simSummaryList}>
                {KAFKA_EVENTS.map((ev, index) => {
                  const isCurrent = ev.order === activeStep;
                  return (
                    <li key={ev.order} className={styles.simSummaryItem}>
                      <button
                        type="button"
                        aria-pressed={isCurrent}
                        className={`${styles.simSummaryButton} ${isCurrent ? styles.simSummaryButtonActive : ''}`}
                        onClick={() => setActiveStep(ev.order)}
                      >
                        <div className={styles.simSummaryTop}>
                          <span className="type-mono-md">{`#${ev.order} · ${ev.timestamp}`}</span>
                          <span className={`type-mono-sm ${styles.walkthroughStream}`}>
                            {`${copy.kafka.walkthrough.streamTimeCol} ${ev.streamTimeLabel}`}
                          </span>
                          <span className={`type-label-md ${outcomeBadgeClass(ev.outcome)}`}>
                            {copy.kafka.walkthrough.outcomes[ev.outcome]}
                          </span>
                        </div>
                        <p className={`type-body-sm ${styles.simSummaryReason}`}>
                          {copy.kafka.walkthrough.reasons[index]}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <aside className={styles.simTradeoffCard}>
              <h3 className={`type-title-md ${styles.tradeoffHeading}`}>{copy.kafka.tradeoff.heading}</h3>
              <p className={`type-body-md ${styles.tradeoffBody}`}>{copy.kafka.tradeoff.body}</p>
            </aside>
          </section>
        )}
      </div>
    </main>
  );
}
