import { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useLang, type Lang } from '../../i18n';
import {
  ToolCopyButton,
  ToolEmptyState,
  ToolErrorState,
  ToolWorkspace,
  toolStyles,
} from '../../shared/ui/ToolWorkspace';
import {
  FIELD_DEFS,
  describeCron,
  describeCronError,
  describeField,
  expandMacro,
  nextRuns,
  parseCron,
  splitFields,
} from './cron';
import { describeCronErrorRu, describeCronRu, describeFieldRu } from './cron-ru';
import { messages } from './messages';
import styles from './CronPage.module.css';

const DEFAULT_EXPRESSION = '*/5 9-17 * * MON-FRI';
const NEXT_RUNS_COUNT = 5;

const PRESETS: { key: keyof typeof messages.en.presets; expression: string }[] = [
  { key: 'everyMinute', expression: '* * * * *' },
  { key: 'every5Minutes', expression: '*/5 * * * *' },
  { key: 'hourly', expression: '0 * * * *' },
  { key: 'dailyMidnight', expression: '0 0 * * *' },
  { key: 'weekdays9', expression: '0 9 * * MON-FRI' },
  { key: 'everyMonday', expression: '0 0 * * MON' },
  { key: 'firstOfMonth', expression: '0 0 1 * *' },
  { key: 'everyQuarter', expression: '0 0 1 */3 *' },
];

/** Descriptions and error messages in the page language. */
const CRON_TEXT = {
  en: { describeCron, describeField, describeError: describeCronError },
  ru: { describeCron: describeCronRu, describeField: describeFieldRu, describeError: describeCronErrorRu },
} satisfies Record<Lang, unknown>;

function runFormatter(lang: Lang) {
  return new Intl.DateTimeFormat(lang, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

function buildShareUrl(expression: string): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  const trimmed = expression.trim();
  if (trimmed === '') {
    url.searchParams.delete('expr');
  } else {
    url.searchParams.set('expr', trimmed);
  }
  return url.toString();
}

function LinkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

export default function Cron() {
  const { lang, t } = useLang();
  const labels = messages[lang];
  usePageMeta({ title: t.pageTitle(labels.title), description: labels.description });

  const text = CRON_TEXT[lang];
  const formatRun = useMemo(() => runFormatter(lang), [lang]);
  const inputRef = useRef<HTMLInputElement>(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const [expression, setExpression] = useState(
    () => searchParams.get('expr') ?? DEFAULT_EXPRESSION,
  );

  const trimmedExpression = expression.trim();
  const isEmpty = trimmedExpression === '';
  const result = useMemo(() => parseCron(expression), [expression]);
  const hasError = !isEmpty && !result.ok;

  const description = useMemo(
    () => (result.ok ? text.describeCron(result.cron) : ''),
    [result, text],
  );

  // Recomputed on every edit so "next runs" always start from the current time.
  const runs = useMemo(
    () => (result.ok ? nextRuns(result.cron, new Date(), NEXT_RUNS_COUNT) : []),
    [result],
  );

  /** The five raw field tokens driving the per-field inputs. */
  const tokens = useMemo(() => {
    const expanded = expandMacro(expression);
    const parts = splitFields(expanded ?? expression);
    return FIELD_DEFS.map((_, index) => parts[index] ?? '');
  }, [expression]);

  const shareUrl = useMemo(() => buildShareUrl(expression), [expression]);

  function update(next: string) {
    setExpression(next);
    const trimmed = next.trim();
    setSearchParams(trimmed === '' ? {} : { expr: trimmed }, { replace: true });
  }

  function updateField(index: number, value: string) {
    const next = tokens.map((token) => (token === '' ? '*' : token));
    next[index] = value.trim() === '' ? '*' : value.trim();
    update(next.join(' '));
  }

  function clearExpression() {
    update('');
    inputRef.current?.focus();
  }

  const errorField = hasError && !result.ok ? result.error.field : undefined;
  const normalizedExpression = result.ok
    ? result.cron.expression.toUpperCase()
    : trimmedExpression.toUpperCase();

  const controls = (
    <>
      <div className={toolStyles.controlBlock}>
        <label htmlFor="cron-expression" className={`type-label-lg ${toolStyles.sectionLabel}`}>
          {labels.inputLabel}
        </label>
        <input
          id="cron-expression"
          ref={inputRef}
          className={`${toolStyles.input} ${styles.expressionInput}${hasError ? ` ${toolStyles.inputInvalid}` : ''}`}
          value={expression}
          onChange={(event) => update(event.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          enterKeyHint="done"
          aria-invalid={hasError}
          aria-describedby={hasError ? 'cron-error' : undefined}
          placeholder="* * * * *"
        />
        <div className={toolStyles.actions}>
          <ToolCopyButton
            value={trimmedExpression}
            ariaLabel={labels.copyExpression}
            disabled={isEmpty}
          />
          <button
            type="button"
            className={toolStyles.ghostButton}
            onClick={clearExpression}
            disabled={expression === ''}
            aria-label={labels.clearExpression}
          >
            {t.clear}
          </button>
        </div>
      </div>

      <div className={toolStyles.controlBlock}>
        <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.fieldsHeading}</h2>
        <div className={styles.fieldsGrid}>
          {FIELD_DEFS.map((def, index) => (
            <label className={styles.field} key={def.key}>
              <span className={`type-label-md ${styles.fieldLabel}`}>{labels.fields[def.key]}</span>
              <input
                className={`${toolStyles.input} ${styles.fieldInput}${errorField === def.key ? ` ${toolStyles.inputInvalid}` : ''}`}
                value={tokens[index]}
                onChange={(event) => updateField(index, event.target.value)}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                enterKeyHint="done"
                aria-label={labels.fields[def.key]}
                aria-invalid={errorField === def.key}
              />
              <span className={`type-mono-sm ${styles.fieldHint}`}>
                {def.min}-{def.max}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className={toolStyles.controlBlock}>
        <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.presetsHeading}</h2>
        <div className={styles.presets}>
          {PRESETS.map((preset) => {
            const isActive = !isEmpty && normalizedExpression === preset.expression;
            return (
              <button
                type="button"
                key={preset.expression}
                className={`${styles.presetChip}${isActive ? ` ${styles.presetChipActive}` : ''}`}
                aria-pressed={isActive}
                onClick={() => update(preset.expression)}
              >
                {labels.presets[preset.key]}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const output = isEmpty ? (
    <ToolEmptyState
      title={labels.emptyTitle}
      hint={labels.emptyHint}
      actionLabel={labels.loadExample}
      onAction={() => update(DEFAULT_EXPRESSION)}
    />
  ) : result.ok ? (
    <>
      <div className={toolStyles.outputSection}>
        <div className={toolStyles.blockHead}>
          <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.summaryHeading}</h2>
          <ToolCopyButton
            value={description}
            ariaLabel={labels.copyDescription}
            variant="surface"
          />
        </div>
        <p className={`type-headline-md ${styles.summaryText}`}>{description}</p>
        {result.cron.macro && (
          <p className={`type-body-sm ${toolStyles.calloutNote}`}>
            <code className={`type-mono-md ${toolStyles.inlineCode}`}>{result.cron.macro}</code>{' '}
            {labels.expandsTo}{' '}
            <code className={`type-mono-md ${toolStyles.inlineCode}`}>
              {result.cron.expression}
            </code>
          </p>
        )}
        {result.cron.dayOr && (
          <p className={`type-body-sm ${toolStyles.calloutNote}`}>
            {labels.dayOr.before} <em>{labels.dayOr.either}</em> {labels.dayOr.after}
          </p>
        )}
      </div>

      <div className={toolStyles.outputBlock}>
        <div className={toolStyles.blockHead}>
          <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.nextRuns}</h2>
          {localTimeZone && (
            <span className={`type-mono-sm ${toolStyles.metaTag}`}>{localTimeZone}</span>
          )}
        </div>
        {runs.length > 0 ? (
          <ol className={styles.runsList}>
            {runs.map((run, index) => (
              <li key={run.toISOString()}>
                <span className={styles.runIndex} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>{formatRun.format(run)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className={`type-body-sm ${toolStyles.muted}`}>{labels.neverFires}</p>
        )}
      </div>

      <div className={toolStyles.outputBlock}>
        <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.fieldByField}</h2>
        <ul className={styles.breakdownList}>
          {FIELD_DEFS.map((def) => {
            const field = result.cron.fields[def.key];
            return (
              <li key={def.key}>
                <code className={`type-mono-md ${styles.breakdownToken}`}>{field.raw}</code>
                <span className={`type-label-md ${styles.breakdownLabel}`}>
                  {labels.fields[def.key]}
                </span>
                <span className={`type-body-sm ${styles.breakdownValue}`}>
                  {text.describeField(field)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  ) : (
    <ToolErrorState
      id="cron-error"
      title={labels.errorTitle}
      message={text.describeError(result.error)}
      hint={labels.errorHint}
      actionLabel={labels.loadExample}
      onAction={() => update(DEFAULT_EXPRESSION)}
    />
  );

  const syntax = (
    <>
      <h2 id="cron-syntax-heading" className={`type-label-lg ${toolStyles.sectionLabel}`}>
        {labels.syntaxHeading}
      </h2>
      <dl className={styles.syntaxList}>
        {Object.values(labels.syntax).map((entry) => (
          <div className={styles.syntaxRow} key={entry.symbol}>
            <dt>
              <code className={`type-mono-md ${styles.syntaxSymbol}`}>{entry.symbol}</code>
            </dt>
            <dd>
              <span className={`type-body-sm ${styles.syntaxMeaning}`}>{entry.meaning}</span>
              <span className={`type-mono-sm ${styles.syntaxExample}`}>{entry.example}</span>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );

  return (
    <ToolWorkspace
      title={labels.title}
      description={labels.description}
      badge={labels.localBadge}
      backLabel={t.backToUtils}
      headerActions={
        <ToolCopyButton
          value={shareUrl}
          label={labels.copyUrl}
          ariaLabel={labels.copyUrlLabel}
          icon={<LinkIcon />}
          disabled={isEmpty}
        />
      }
      controls={controls}
      controlsLabel={labels.inputLabel}
      output={output}
      outputLabel={labels.outputRegionLabel}
      aside={syntax}
      asideLabelledBy="cron-syntax-heading"
    />
  );
}
