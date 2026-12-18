import { useEffect, useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useLang } from '../../i18n';
import { FieldHelp } from '../../shared/ui/FieldHelp';
import { fieldHelp, type HelpField } from './fieldHelp';
import { ExternalLinkIcon } from '../../icons';
import {
  ToolCopyButton,
  ToolErrorState,
  ToolWorkspace,
  toolStyles,
} from '../../shared/ui/ToolWorkspace';
import {
  COMPRESSION_SHORTCUTS,
  MODE_EXAMPLES,
  MODE_ORDER,
  REFERENCE_LINKS,
  RESERVE_SHORTCUTS,
  defaultBaseForSizeUnit,
  evaluateScenario,
  getSecondaryFieldsForMode,
  type ActiveFieldErrors,
  type FieldErrorKey,
  type StorageUnitBase,
} from './evaluate';
import { messages, type KafkaMessages } from './messages';
import {
  DEFAULT_SCENARIO,
  LAG_INPUT_MODES,
  MESSAGE_SIZE_UNITS,
  RATE_BASES,
  RATE_INPUT_MODES,
  parseScenarioQuery,
  type CalculatorMode,
  type KafkaScenario,
  type MessageSizeUnit,
  type ScenarioField,
  type ScenarioQueryStatus,
} from './scenario';
import styles from './KafkaPage.module.css';

const COMPACT_MEDIA_QUERY = '(max-width: 959px)';

function useIsCompactViewport(): boolean {
  const [compact, setCompact] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia(COMPACT_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(COMPACT_MEDIA_QUERY);
    const onChange = () => setCompact(mq.matches);
    setCompact(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return compact;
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

function FieldLabel({ field, id }: { field: HelpField; id?: string }) {
  const { lang } = useLang();
  const title = messages[lang].fields[field];
  const [meaning, method, example] = fieldHelp[lang][field];
  return (
    <div className={styles.labelRow}>
      {id ? <label className="type-label-md" htmlFor={id}>{title}</label> : <span className="type-label-md">{title}</span>}
      <FieldHelp title={title} note={example}>
        <p>{meaning}</p>
        <p><strong>{lang === 'ru' ? 'Как определить. ' : 'How to decide. '}</strong>{method}</p>
      </FieldHelp>
    </div>
  );
}

interface NumericFieldProps {
  id: string;
  field: HelpField;
  value: string;
  onChange: (next: string) => void;
  unit?: string;
  integer?: boolean;
  placeholder?: string;
  hint?: string;
  errorKey?: FieldErrorKey;
  errorsCopy: KafkaMessages['errors'];
}

function NumericField({
  id,
  field,
  value,
  onChange,
  unit,
  integer = false,
  placeholder,
  hint,
  errorKey,
  errorsCopy,
}: NumericFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [errorKey ? errorId : '', hint ? hintId : ''].filter(Boolean).join(' ') || undefined;

  return (
    <div className={styles.fieldGroup}>
      <FieldLabel id={id} field={field} />
      <div className={styles.inputWrap}>
        <input
          id={id}
          type="text"
          inputMode={integer ? 'numeric' : 'decimal'}
          enterKeyHint="done"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          className={`${toolStyles.input} ${unit ? styles.inputWithUnit : ''}${errorKey ? ` ${toolStyles.inputInvalid}` : ''}`}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(errorKey)}
          aria-describedby={describedBy}
        />
        {unit && (
          <span className={`type-mono-sm ${styles.unitBadge}`} aria-hidden="true">
            {unit}
          </span>
        )}
      </div>
      {errorKey && (
        <p id={errorId} className={`type-body-sm ${styles.fieldError}`} role="alert">
          {errorsCopy[errorKey]}
        </p>
      )}
      {hint && !errorKey && (
        <p id={hintId} className={`type-body-sm ${styles.fieldHint}`}>
          {hint}
        </p>
      )}
    </div>
  );
}

function hasNonDefaultSecondary(scenario: KafkaScenario): boolean {
  return (
    scenario.rateInput === 'batch' ||
    scenario.rateBasis !== DEFAULT_SCENARIO.rateBasis ||
    (scenario.mode === 'partitions' &&
      (scenario.secondGroupRate !== '' || scenario.partitions !== DEFAULT_SCENARIO.partitions))
  );
}

function hasSecondaryErrors(scenario: KafkaScenario, errors: ActiveFieldErrors): boolean {
  return getSecondaryFieldsForMode(scenario).some((field) => Boolean(errors[field]));
}

export default function KafkaPage() {
  const { lang, t } = useLang();
  const copy = messages[lang];
  usePageMeta({ title: t.pageTitle(copy.title), description: copy.description });

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isCompact = useIsCompactViewport();

  const initialParsed = useMemo(() => parseScenarioQuery(searchParams), []);
  const [scenario, setScenario] = useState<KafkaScenario>(() => initialParsed.scenario);
  const [queryNotice, setQueryNotice] = useState<ScenarioQueryStatus>(() => initialParsed.status);
  const [storageBase, setStorageBase] = useState<StorageUnitBase>(() =>
    defaultBaseForSizeUnit(initialParsed.scenario.sizeUnit),
  );
  const [detailsOpen, setDetailsOpen] = useState<boolean>(() =>
    hasNonDefaultSecondary(initialParsed.scenario),
  );

  const evaluation = useMemo(
    () => evaluateScenario(scenario, lang, storageBase),
    [scenario, lang, storageBase],
  );

  const secondaryHasError = hasSecondaryErrors(evaluation.normalized, evaluation.errors);
  const effectiveDetailsOpen = detailsOpen || secondaryHasError;

  const shareUrl = useMemo(() => {
    if (!evaluation.ok || !evaluation.result.shareParams) return '';
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://isavin.dev';
    const pathname =
      location.pathname ||
      (typeof window !== 'undefined' ? window.location.pathname : '/utils/kafka-topic-calculator');
    return `${origin}${pathname}?${evaluation.result.shareParams.toString()}`;
  }, [evaluation, location.pathname]);

  function setField<K extends ScenarioField>(field: K, value: KafkaScenario[K]) {
    setQueryNotice('default');
    setScenario((prev) => ({ ...prev, [field]: value }));
    if (field === 'sizeUnit') {
      setStorageBase(defaultBaseForSizeUnit(value as MessageSizeUnit));
    }
    if (field === 'rateInput' && value === 'batch') {
      setDetailsOpen(true);
    }
  }

  function setMode(nextMode: CalculatorMode) {
    setQueryNotice('default');
    setScenario((prev) => ({ ...prev, mode: nextMode }));
  }

  function resetScenario() {
    const next: KafkaScenario = { ...DEFAULT_SCENARIO, mode: scenario.mode };
    setScenario(next);
    setStorageBase(defaultBaseForSizeUnit(next.sizeUnit));
    setQueryNotice('default');
    setDetailsOpen(false);
    if (searchParams.toString() !== '') {
      setSearchParams({}, { replace: true });
    }
  }

  function loadExample() {
    const preset = MODE_EXAMPLES[scenario.mode];
    const next: KafkaScenario = { ...scenario, ...preset, mode: scenario.mode };
    setScenario(next);
    setStorageBase(defaultBaseForSizeUnit(next.sizeUnit));
    setQueryNotice('default');
    if (hasNonDefaultSecondary(next)) {
      setDetailsOpen(true);
    }
  }

  function syncUrlOnShare() {
    if (evaluation.ok && evaluation.result.shareParams) {
      setSearchParams(evaluation.result.shareParams, { replace: true });
    }
  }

  const reserveField = (
    <div className={styles.fieldWithChips}>
      <NumericField
        id="kafka-reserve"
        field="reservePct"
        value={scenario.reservePct}
        onChange={(v) => setField('reservePct', v)}
        unit={copy.units.pct}
        errorKey={evaluation.errors.reservePct}
        errorsCopy={copy.errors}
      />
      <div className={styles.chipRow} role="group" aria-label={copy.fields.reserveShortcutsLabel}>
        {RESERVE_SHORTCUTS.map((pct) => {
          const active = evaluation.normalized.reservePct === pct;
          return (
            <button
              key={pct}
              type="button"
              className={`${styles.chip}${active ? ` ${styles.chipActive}` : ''}`}
              aria-pressed={active}
              onClick={() => setField('reservePct', pct)}
            >
              {pct}%
            </button>
          );
        })}
      </div>
    </div>
  );

  const consumerMainSlot =
    scenario.rateInput === 'direct' ? (
      <NumericField
        id="kafka-consumer-rate"
        field="consumerRate"
        value={scenario.consumerRate}
        onChange={(v) => setField('consumerRate', v)}
        unit={copy.units.msgPerSec}
        hint={copy.fieldHints.consumerRate}
        errorKey={evaluation.errors.consumerRate}
        errorsCopy={copy.errors}
      />
    ) : (
      <div className={styles.derivedRateBox}>
        <div className={styles.derivedRateRow}>
          <span className={`type-label-md ${styles.fieldLabel}`}>
            {copy.fields.derivedConsumerRate}
          </span>
          <code className={`type-mono-md ${styles.derivedRateValue}`}>
            {evaluation.derivedConsumerRateText ?? '-'}
          </code>
        </div>
        <button
          type="button"
          className={styles.inlineLinkButton}
          onClick={() => setDetailsOpen(true)}
        >
          {copy.editInAdvanced}
        </button>
      </div>
    );

  const advancedDetails = scenario.mode !== 'storage' && (
    <details className={styles.disclosure} open={effectiveDetailsOpen}>
      <summary
        className={`type-label-lg ${styles.disclosureSummary}`}
        onClick={(event) => {
          event.preventDefault();
          if (secondaryHasError) {
            setDetailsOpen(true);
          } else {
            setDetailsOpen(!effectiveDetailsOpen);
          }
        }}
      >
        <span>{copy.advancedSummary}</span>
      </summary>

      <div className={styles.disclosureBody}>
        <div className={styles.fieldGroup}>
          <FieldLabel field="rateInput" />
          <div className={styles.subSegment} role="group" aria-label={copy.fields.rateInput}>
            {RATE_INPUT_MODES.map((rm) => {
              const active = scenario.rateInput === rm;
              return (
                <button
                  key={rm}
                  type="button"
                  className={`${styles.subSegmentBtn}${active ? ` ${styles.subSegmentBtnActive}` : ''}`}
                  aria-pressed={active}
                  onClick={() => setField('rateInput', rm)}
                >
                  {copy.fields.rateInputModes[rm]}
                </button>
              );
            })}
          </div>
        </div>

        {scenario.rateInput === 'batch' && (
          <div className={styles.batchGrid}>
            <NumericField
              id="kafka-batch-size"
              field="batchSize"
              value={scenario.batchSize}
              onChange={(v) => setField('batchSize', v)}
              unit={copy.units.msg}
              integer
              errorKey={evaluation.errors.batchSize}
              errorsCopy={copy.errors}
            />
            <NumericField
              id="kafka-batch-ms"
              field="batchMs"
              value={scenario.batchMs}
              onChange={(v) => setField('batchMs', v)}
              unit={copy.units.ms}
              hint={copy.fieldHints.batchRate}
              errorKey={evaluation.errors.batchMs}
              errorsCopy={copy.errors}
            />
            <NumericField
              id="kafka-batch-parallelism"
              field="batchParallelism"
              value={scenario.batchParallelism}
              onChange={(v) => setField('batchParallelism', v)}
              integer
              errorKey={evaluation.errors.batchParallelism}
              errorsCopy={copy.errors}
            />
          </div>
        )}

        <div className={styles.fieldGroup}>
          <FieldLabel field="rateBasis" />
          <div className={styles.subSegment} role="group" aria-label={copy.fields.rateBasis}>
            {RATE_BASES.map((rb) => {
              const active = scenario.rateBasis === rb;
              return (
                <button
                  key={rb}
                  type="button"
                  className={`${styles.subSegmentBtn}${active ? ` ${styles.subSegmentBtnActive}` : ''}`}
                  aria-pressed={active}
                  onClick={() => setField('rateBasis', rb)}
                >
                  {copy.fields.rateBases[rb]}
                </button>
              );
            })}
          </div>
        </div>

        {scenario.mode === 'partitions' && (
          <>
            <NumericField
              id="kafka-second-group"
              field="secondGroupRate"
              value={scenario.secondGroupRate}
              onChange={(v) => setField('secondGroupRate', v)}
              unit={copy.units.msgPerSec}
              placeholder={copy.fields.secondGroupPlaceholder}
              hint={copy.fieldHints.secondGroupRate}
              errorKey={evaluation.errors.secondGroupRate}
              errorsCopy={copy.errors}
            />
            <NumericField
              id="kafka-partitions"
              field="comparisonPartitions"
              value={scenario.partitions}
              onChange={(v) => setField('partitions', v)}
              integer
              hint={copy.fieldHints.comparisonPartitions}
              errorKey={evaluation.errors.partitions}
              errorsCopy={copy.errors}
            />
          </>
        )}
      </div>
    </details>
  );

  const primaryAnswerCard = evaluation.ok ? (
    <div
      className={`${styles.heroCard}${evaluation.result.tone === 'warning' ? ` ${styles.heroCardWarning}` : ''}`}
      aria-live="polite"
    >
      <div className={styles.heroTop}>
        <span className={`type-label-md ${toolStyles.sectionLabel}`}>
          {copy.sections.primaryAnswer}
        </span>
        {evaluation.result.badge && (
          <span className={`type-mono-sm ${toolStyles.metaTag}`}>{evaluation.result.badge}</span>
        )}
      </div>
      <p className={`type-headline-lg ${styles.heroValue}`}>{evaluation.result.headline}</p>
      <p className={`type-body-sm ${styles.heroSubtitle}`}>{evaluation.result.subheadline}</p>
    </div>
  ) : (
    <div className={styles.compactErrorBanner} role="alert">
      <p className="type-label-lg">{copy.errors.summaryTitle}</p>
      <p className="type-body-sm">{copy.errors.summaryMessage}</p>
    </div>
  );

  const controls = (
    <>
      <div className={styles.modeHeader}>
        <div className={styles.modeSegment} role="group" aria-label={copy.modeGroupLabel}>
          {MODE_ORDER.map((m) => {
            const active = scenario.mode === m;
            return (
              <button
                key={m}
                type="button"
                className={`${styles.modeBtn}${active ? ` ${styles.modeBtnActive}` : ''}`}
                aria-pressed={active}
                onClick={() => setMode(m)}
              >
                {copy.modeTabs[m]}
              </button>
            );
          })}
        </div>
        <p className={`type-body-sm ${styles.modeHint}`}>{copy.modeDescriptions[scenario.mode]}</p>
      </div>

      {(queryNotice === 'invalid' || queryNotice === 'unsupported_version') && (
        <p className={`type-body-sm ${styles.queryNotice}`} role="status">
          {queryNotice === 'unsupported_version'
            ? copy.queryNotices.unsupportedVersion
            : copy.queryNotices.invalid}
        </p>
      )}

      {isCompact && (
        <div aria-label={copy.compactSummaryRegionLabel}>{primaryAnswerCard}</div>
      )}

      {scenario.mode === 'partitions' && (
        <div className={styles.fieldsStack}>
          <NumericField
            id="kafka-peak"
            field="peak"
            value={scenario.peak}
            onChange={(v) => setField('peak', v)}
            unit={copy.units.msgPerSec}
            errorKey={evaluation.errors.peak}
            errorsCopy={copy.errors}
          />
          <NumericField
            id="kafka-write-rate"
            field="writeRate"
            value={scenario.writeRate}
            onChange={(v) => setField('writeRate', v)}
            unit={copy.units.msgPerSec}
            errorKey={evaluation.errors.writeRate}
            errorsCopy={copy.errors}
          />
          {consumerMainSlot}
          {reserveField}
        </div>
      )}

      {scenario.mode === 'fixed' && (
        <div className={styles.fieldsStack}>
          <div className={styles.twoColGrid}>
            <NumericField
              id="kafka-partitions"
              field="partitions"
              value={scenario.partitions}
              onChange={(v) => setField('partitions', v)}
              integer
              errorKey={evaluation.errors.partitions}
              errorsCopy={copy.errors}
            />
            <NumericField
              id="kafka-consumers"
              field="consumers"
              value={scenario.consumers}
              onChange={(v) => setField('consumers', v)}
              integer
              errorKey={evaluation.errors.consumers}
              errorsCopy={copy.errors}
            />
          </div>
          <NumericField
            id="kafka-peak"
            field="peak"
            value={scenario.peak}
            onChange={(v) => setField('peak', v)}
            unit={copy.units.msgPerSec}
            errorKey={evaluation.errors.peak}
            errorsCopy={copy.errors}
          />
          <NumericField
            id="kafka-write-rate"
            field="writeRate"
            value={scenario.writeRate}
            onChange={(v) => setField('writeRate', v)}
            unit={copy.units.msgPerSec}
            errorKey={evaluation.errors.writeRate}
            errorsCopy={copy.errors}
          />
          {consumerMainSlot}
          {reserveField}
        </div>
      )}

      {scenario.mode === 'storage' && (
        <div className={styles.fieldsStack}>
          <NumericField
            id="kafka-avg-rate"
            field="avgRate"
            value={scenario.avgRate}
            onChange={(v) => setField('avgRate', v)}
            unit={copy.units.msgPerSec}
            errorKey={evaluation.errors.avgRate}
            errorsCopy={copy.errors}
          />

          <div className={styles.sizeRow}>
            <NumericField
              id="kafka-message-size"
              field="messageSize"
              value={scenario.messageSize}
              onChange={(v) => setField('messageSize', v)}
              errorKey={evaluation.errors.messageSize}
              errorsCopy={copy.errors}
            />
            <div className={styles.fieldGroup}>
              <FieldLabel id="kafka-size-unit" field="sizeUnit" />
              <select
                id="kafka-size-unit"
                className={`${toolStyles.input} ${styles.unitSelect}`}
                value={scenario.sizeUnit}
                onChange={(event) => setField('sizeUnit', event.target.value as MessageSizeUnit)}
              >
                {MESSAGE_SIZE_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {copy.sizeUnitLabels[u]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className={`type-body-sm ${styles.fieldHint}`}>{copy.fieldHints.sizeUnit}</p>

          <NumericField
            id="kafka-retention-days"
            field="retentionDays"
            value={scenario.retentionDays}
            onChange={(v) => setField('retentionDays', v)}
            unit={copy.units.days}
            errorKey={evaluation.errors.retentionDays}
            errorsCopy={copy.errors}
          />

          <div className={styles.fieldWithChips}>
            <NumericField
              id="kafka-compression"
              field="compressionPct"
              value={scenario.compressionPct}
              onChange={(v) => setField('compressionPct', v)}
              unit={copy.units.pct}
              hint={copy.fieldHints.compressionPct}
              errorKey={evaluation.errors.compressionPct}
              errorsCopy={copy.errors}
            />
            <div
              className={styles.chipRow}
              role="group"
              aria-label={copy.fields.compressionShortcutsLabel}
            >
              {COMPRESSION_SHORTCUTS.map((pct) => {
                const active = evaluation.normalized.compressionPct === pct;
                return (
                  <button
                    key={pct}
                    type="button"
                    className={`${styles.chip}${active ? ` ${styles.chipActive}` : ''}`}
                    aria-pressed={active}
                    onClick={() => setField('compressionPct', pct)}
                  >
                    {pct}%
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.twoColGrid}>
            <NumericField
              id="kafka-rf"
              field="rf"
              value={scenario.rf}
              onChange={(v) => setField('rf', v)}
              integer
              errorKey={evaluation.errors.rf}
              errorsCopy={copy.errors}
            />
            <NumericField
              id="kafka-brokers"
              field="brokers"
              value={scenario.brokers}
              onChange={(v) => setField('brokers', v)}
              integer
              errorKey={evaluation.errors.brokers}
              errorsCopy={copy.errors}
            />
          </div>
        </div>
      )}

      {scenario.mode === 'lag' && (
        <div className={styles.fieldsStack}>
          <div className={styles.twoColGrid}>
            <NumericField
              id="kafka-partitions"
              field="partitions"
              value={scenario.partitions}
              onChange={(v) => setField('partitions', v)}
              integer
              errorKey={evaluation.errors.partitions}
              errorsCopy={copy.errors}
            />
            <NumericField
              id="kafka-consumers"
              field="consumers"
              value={scenario.consumers}
              onChange={(v) => setField('consumers', v)}
              integer
              errorKey={evaluation.errors.consumers}
              errorsCopy={copy.errors}
            />
          </div>

          <NumericField
            id="kafka-incoming-rate"
            field="incomingRate"
            value={scenario.peak}
            onChange={(v) => setField('peak', v)}
            unit={copy.units.msgPerSec}
            errorKey={evaluation.errors.peak}
            errorsCopy={copy.errors}
          />

          <NumericField
            id="kafka-write-rate"
            field="writeRate"
            value={scenario.writeRate}
            onChange={(v) => setField('writeRate', v)}
            unit={copy.units.msgPerSec}
            errorKey={evaluation.errors.writeRate}
            errorsCopy={copy.errors}
          />

          {consumerMainSlot}

          <div className={styles.fieldGroup}>
            <FieldLabel field="lagInput" />
            <div className={styles.subSegment} role="group" aria-label={copy.fields.lagInput}>
              {LAG_INPUT_MODES.map((lm) => {
                const active = scenario.lagInput === lm;
                return (
                  <button
                    key={lm}
                    type="button"
                    className={`${styles.subSegmentBtn}${active ? ` ${styles.subSegmentBtnActive}` : ''}`}
                    aria-pressed={active}
                    onClick={() => setField('lagInput', lm)}
                  >
                    {copy.fields.lagInputModes[lm]}
                  </button>
                );
              })}
            </div>
          </div>

          {scenario.lagInput === 'outage' ? (
            <NumericField
              id="kafka-outage-seconds"
              field="outageSeconds"
              value={scenario.outageSeconds}
              onChange={(v) => setField('outageSeconds', v)}
              unit={copy.units.sec}
              errorKey={evaluation.errors.outageSeconds}
              errorsCopy={copy.errors}
            />
          ) : (
            <NumericField
              id="kafka-lag-messages"
              field="lagMessages"
              value={scenario.lagMessages}
              onChange={(v) => setField('lagMessages', v)}
              unit={copy.units.msg}
              errorKey={evaluation.errors.lagMessages}
              errorsCopy={copy.errors}
            />
          )}
        </div>
      )}

      {advancedDetails}

      <div className={toolStyles.actions}>
        <button type="button" className={toolStyles.secondaryButton} onClick={loadExample}>
          {copy.actions.loadExample}
        </button>
        <button type="button" className={toolStyles.ghostButton} onClick={resetScenario}>
          {copy.actions.reset}
        </button>
      </div>
    </>
  );

  const output = evaluation.ok ? (
    <>
      <div className={toolStyles.outputSection}>
        {!isCompact && primaryAnswerCard}

        <div className={styles.outputActionsRow}>
          <div className={toolStyles.actions}>
            <span className={styles.copyTriggerWrap} onClickCapture={syncUrlOnShare}>
              <ToolCopyButton
                value={shareUrl}
                label={copy.actions.copyLink}
                ariaLabel={copy.actions.copyLinkAria}
                variant="surface"
                icon={<LinkIcon />}
              />
            </span>
            <ToolCopyButton
              value={evaluation.result.markdown}
              label={copy.actions.copyMarkdown}
              ariaLabel={copy.actions.copyMarkdownAria}
              variant="surface"
            />
          </div>

          {scenario.mode === 'storage' && (
            <div
              className={styles.unitBaseToggle}
              role="group"
              aria-label={copy.storageBaseLabel}
            >
              {(['iec', 'si'] as const).map((base) => {
                const active = storageBase === base;
                return (
                  <button
                    key={base}
                    type="button"
                    className={`${styles.chip}${active ? ` ${styles.chipActive}` : ''}`}
                    aria-pressed={active}
                    onClick={() => setStorageBase(base)}
                  >
                    {copy.storageBases[base]}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className={toolStyles.outputBlock}>
        <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{copy.sections.breakdown}</h2>
        <dl className={styles.breakdownList}>
          {evaluation.result.breakdown.map((row) => (
            <div className={styles.breakdownRow} key={row.label}>
              <dt className={`type-body-sm ${styles.breakdownLabel}`}>
                <span>{row.label}</span>
                {row.hint && <span className={`type-mono-sm ${styles.rowHint}`}>{row.hint}</span>}
              </dt>
              <dd className={`type-mono-md ${styles.breakdownValue}`}>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {evaluation.result.comparison && (
        <div className={toolStyles.outputBlock}>
          <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{copy.sections.comparison}</h2>
          <p className={`type-body-sm ${toolStyles.calloutNote}`}>
            {evaluation.result.comparison.assumption}
          </p>
          <div className={styles.comparisonTableWrap}>
            <table className={styles.comparisonTable}>
              <thead>
                <tr>
                  <th scope="col">{copy.comparison.colVariant}</th>
                  <th scope="col">{copy.comparison.colPartitions}</th>
                  <th scope="col">{copy.comparison.colConsumers}</th>
                  <th scope="col">{copy.comparison.colCapacity}</th>
                </tr>
              </thead>
              <tbody>
                {evaluation.result.comparison.rows.map((row) => (
                  <tr
                    key={row.id}
                    className={row.highlighted ? styles.comparisonRowActive : undefined}
                  >
                    <th scope="row" className="type-label-md">
                      {row.variant}
                    </th>
                    <td className="type-mono-md">{row.partitions}</td>
                    <td className="type-body-sm">{row.consumers}</td>
                    <td className="type-mono-md">{row.capacity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {evaluation.result.warnings.length > 0 && (
        <div className={toolStyles.outputBlock}>
          <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{copy.sections.warnings}</h2>
          <ul className={styles.warningList}>
            {evaluation.result.warnings.map((warning) => (
              <li key={warning} className="type-body-sm">
                {warning}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={toolStyles.outputBlock}>
        <details className={styles.disclosure}>
          <summary className={`type-label-lg ${styles.disclosureSummary}`}>
            <span>{copy.sections.methodology}</span>
          </summary>
          <div className={styles.disclosureBody}>
            <p className={`type-body-sm ${toolStyles.muted}`}>
              {evaluation.result.methodologyNote}
            </p>
            <ul className={styles.formulaList}>
              {evaluation.result.formulas.map((item) => (
                <li key={item.label} className={styles.formulaItem}>
                  <code className={`type-mono-sm ${styles.formulaCode}`}>{item.expression}</code>
                </li>
              ))}
            </ul>
            <div className={styles.sourcesBlock}>
              <span className={`type-label-md ${toolStyles.sectionLabel}`}>
                {copy.sections.sources}
              </span>
              <div className={styles.sourceLinks}>
                <a
                  href={REFERENCE_LINKS.confluent}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`type-body-sm ${styles.sourceLink}`}
                >
                  <span>{copy.methodology.confluentLabel}</span>
                  <ExternalLinkIcon />
                </a>
                <a
                  href={REFERENCE_LINKS.apache}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`type-body-sm ${styles.sourceLink}`}
                >
                  <span>{copy.methodology.apacheLabel}</span>
                  <ExternalLinkIcon />
                </a>
              </div>
            </div>
          </div>
        </details>
      </div>
    </>
  ) : isCompact ? (
    <p className={`type-body-sm ${toolStyles.muted}`}>{copy.errors.summaryHint}</p>
  ) : (
    <ToolErrorState
      id="kafka-calculator-error"
      title={copy.errors.summaryTitle}
      message={copy.errors.summaryMessage}
      hint={copy.errors.summaryHint}
    />
  );

  return (
    <ToolWorkspace
      title={copy.title}
      description={copy.description}
      backLabel={t.backToUtils}
      controls={controls}
      controlsLabel={copy.controlsRegionLabel}
      output={output}
      outputLabel={copy.outputRegionLabel}
    />
  );
}
