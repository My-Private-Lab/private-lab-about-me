import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta';
import { plural, useLang, type Lang } from '../../i18n';
import { SaveIcon, TrashIcon } from '../../icons';
import {
  DEFAULT_COUNTER_BITS,
  DEFAULT_NODE_ID_BITS,
  MAX_FIELD_BITS,
  MAX_ID_DIGITS,
  decodeSnowflake,
  isValidLayout,
  maxValue,
  parseId,
  timestampBits,
  timestampRange,
  type SnowflakeLayout,
} from '../../lib/snowflake';
import {
  ToolCopyButton,
  ToolEmptyState,
  ToolErrorState,
  ToolWorkspace,
  toolStyles,
} from '../../shared/ui/ToolWorkspace';
import { messages } from './messages';
import styles from './SnowflakePage.module.css';

// Unix seconds, default 10/12 layout: 2026-01-15 09:00 UTC, node 42, counter 17.
const SAMPLE_ID = '7417490728722449';
const MAX_HISTORY = 5;
const MAX_INPUT_DIGITS = MAX_ID_DIGITS + 13;
const MAX_DATE_SECONDS = 8_640_000_000_000n;

// Preserve exact localStorage keys and payloads from the existing Snowflake tool.
const LAYOUT_KEY = 'snowflake-decoder-bits';
const HISTORY_KEY = 'snowflake-decoder-history';

interface HistoryItem {
  id: string;
  snowflakeId: string;
  timestamp: string;
  nodeId: string;
  counter: string;
}

function readJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    /* storage unavailable (private mode or denied) - the tool still works */
    return false;
  }
}

function loadLayout(): SnowflakeLayout {
  const stored = readJson(LAYOUT_KEY) as Partial<SnowflakeLayout> | null;
  const layout = {
    nodeIdBits: Number(stored?.nodeIdBits),
    counterBits: Number(stored?.counterBits),
  };
  const inRange = (bits: number) => Number.isInteger(bits) && bits >= 1 && bits <= MAX_FIELD_BITS;
  return inRange(layout.nodeIdBits) && inRange(layout.counterBits) && isValidLayout(layout)
    ? layout
    : { nodeIdBits: DEFAULT_NODE_ID_BITS, counterBits: DEFAULT_COUNTER_BITS };
}

function loadHistory(): HistoryItem[] {
  const stored = readJson(HISTORY_KEY);
  if (!Array.isArray(stored)) return [];
  // Older entries (from the standalone app) kept numbers; normalise to strings.
  return stored
    .filter((item) => item && typeof item.id === 'string' && typeof item.snowflakeId === 'string')
    .map((item) => ({
      id: item.id,
      snowflakeId: item.snowflakeId,
      timestamp: String(item.timestamp),
      nodeId: String(item.nodeId),
      counter: String(item.counter),
    }));
}

function createHistoryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function buildShareUrl(id: string): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  const trimmed = id.trim();
  if (trimmed === '') {
    url.searchParams.delete('id');
  } else {
    url.searchParams.set('id', trimmed);
  }
  return url.toString();
}

function timestampToDate(seconds: bigint): Date | null {
  if (seconds < 0n || seconds > MAX_DATE_SECONDS) return null;
  const date = new Date(Number(seconds * 1000n));
  return Number.isNaN(date.getTime()) ? null : date;
}

function dateFormatter(lang: Lang) {
  return new Intl.DateTimeFormat(lang, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function formatLocalDate(date: Date, formatter: Intl.DateTimeFormat): string {
  try {
    return formatter.format(date);
  } catch {
    return date.toISOString();
  }
}

/** "68 years" / "68 лет" - Intl knows the unit names and plural forms. */
function formatRange({ count, unit }: ReturnType<typeof timestampRange>, lang: Lang): string {
  return new Intl.NumberFormat(lang, { style: 'unit', unit, unitDisplay: 'long' }).format(count);
}

function binary(value: bigint, bits: number): string {
  return bits > 0 ? value.toString(2).padStart(bits, '0') : '';
}

const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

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

export function resolveSnowflakeQueryId(searchParams: URLSearchParams): string {
  const values = searchParams.getAll('id');
  if (values.length === 0) return SAMPLE_ID;
  if (values.length > 1) return '';
  const raw = values[0];
  if (!/^\d+$/.test(raw) || raw.length > MAX_ID_DIGITS) return '';
  return parseId(raw) !== null ? raw : '';
}

export default function SnowflakePage() {
  const { lang, t } = useLang();
  const labels = messages[lang];
  usePageMeta({ title: t.pageTitle(labels.title), description: labels.description });

  const inputRef = useRef<HTMLInputElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [input, setInput] = useState(() => resolveSnowflakeQueryId(searchParams));
  const [layout, setLayout] = useState(loadLayout);
  const [history, setHistory] = useState(loadHistory);
  const [storageUnavailable, setStorageUnavailable] = useState(false);

  useEffect(() => {
    if (!writeJson(LAYOUT_KEY, layout)) {
      setStorageUnavailable(true);
    }
  }, [layout]);

  useEffect(() => {
    if (!writeJson(HISTORY_KEY, history)) {
      setStorageUnavailable(true);
    }
  }, [history]);

  const formatDate = useMemo(() => dateFormatter(lang), [lang]);
  const trimmedInput = input.trim();
  const isEmpty = trimmedInput === '';
  const id = useMemo(() => parseId(input), [input]);
  const invalid = !isEmpty && id === null;
  const decoded = useMemo(() => (id !== null ? decodeSnowflake(id, layout) : null), [id, layout]);

  const tsBits = timestampBits(layout);
  const shift = layout.nodeIdBits + layout.counterBits;
  const formula = `((timestamp << ${shift}) | (nodeId << ${layout.counterBits}) | counter) & Long.MAX_VALUE`;
  const isDefaultLayout =
    layout.nodeIdBits === DEFAULT_NODE_ID_BITS && layout.counterBits === DEFAULT_COUNTER_BITS;

  const decodedDate = useMemo(
    () => (decoded ? timestampToDate(decoded.timestamp) : null),
    [decoded],
  );

  const shareUrl = useMemo(
    () => (decoded ? buildShareUrl(trimmedInput) : ''),
    [decoded, trimmedInput],
  );

  const decodedJson = useMemo(() => {
    if (!decoded || id === null) return '';
    return JSON.stringify(
      {
        id: id.toString(),
        timestamp: decoded.timestamp.toString(),
        nodeId: decoded.nodeId.toString(),
        counter: decoded.counter.toString(),
        isoDate: decodedDate ? decodedDate.toISOString() : null,
        bits: {
          sign: 1,
          timestamp: tsBits,
          nodeId: layout.nodeIdBits,
          counter: layout.counterBits,
        },
      },
      null,
      2,
    );
  }, [decoded, id, decodedDate, tsBits, layout.nodeIdBits, layout.counterBits]);

  function update(next: string) {
    // Digits only: paste of "4038 6635..." or "id=..." still works,
    // while keeping enough digits for overflow values (> Long.MAX_VALUE) to trigger validation.
    const digits = next.replace(/\D/g, '').slice(0, MAX_INPUT_DIGITS);
    setInput(digits);
    setSearchParams(digits === '' ? {} : { id: digits }, { replace: true });
  }

  function clearInput() {
    update('');
    inputRef.current?.focus();
  }

  function save() {
    if (!decoded) return;
    const entry: HistoryItem = {
      id: createHistoryId(),
      snowflakeId: trimmedInput,
      timestamp: decoded.timestamp.toString(),
      nodeId: decoded.nodeId.toString(),
      counter: decoded.counter.toString(),
    };
    setHistory((prev) =>
      [entry, ...prev.filter((item) => item.snowflakeId !== entry.snowflakeId)].slice(
        0,
        MAX_HISTORY,
      ),
    );
  }

  function setNodeIdBits(next: number) {
    setLayout((prev) => {
      const clamped = Math.max(1, Math.min(MAX_FIELD_BITS - prev.counterBits, next));
      return clamped === prev.nodeIdBits ? prev : { ...prev, nodeIdBits: clamped };
    });
  }

  function setCounterBits(next: number) {
    setLayout((prev) => {
      const clamped = Math.max(1, Math.min(MAX_FIELD_BITS - prev.nodeIdBits, next));
      return clamped === prev.counterBits ? prev : { ...prev, counterBits: clamped };
    });
  }

  function resetLayout() {
    setLayout({ nodeIdBits: DEFAULT_NODE_ID_BITS, counterBits: DEFAULT_COUNTER_BITS });
  }

  const tsBitsText = `${tsBits} ${plural(lang, tsBits, labels.bits)}`;
  const nodeBitsText = `${layout.nodeIdBits} ${plural(lang, layout.nodeIdBits, labels.bits)}`;
  const counterBitsText = `${layout.counterBits} ${plural(lang, layout.counterBits, labels.bits)}`;

  const controls = (
    <>
      <div className={toolStyles.controlBlock}>
        <label htmlFor="snowflake-id" className={`type-label-lg ${toolStyles.sectionLabel}`}>
          {labels.inputLabel}
        </label>
        <form
          className={styles.inputForm}
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <input
            id="snowflake-id"
            ref={inputRef}
            className={`${toolStyles.input} ${styles.idInput}${invalid ? ` ${toolStyles.inputInvalid}` : ''}`}
            value={input}
            onChange={(event) => update(event.target.value)}
            inputMode="numeric"
            enterKeyHint="done"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            aria-invalid={invalid}
            aria-describedby={invalid ? 'snowflake-error' : undefined}
            placeholder={labels.placeholder}
          />
          <div className={toolStyles.actions}>
            <button
              type="submit"
              className={toolStyles.primaryButton}
              disabled={!decoded}
              aria-label={labels.saveToHistory}
            >
              <SaveIcon />
              <span>{labels.save}</span>
            </button>
            <button
              type="button"
              className={toolStyles.secondaryButton}
              onClick={() => update(SAMPLE_ID)}
            >
              {labels.sampleId}
            </button>
            <button
              type="button"
              className={toolStyles.ghostButton}
              onClick={clearInput}
              disabled={input === ''}
              aria-label={labels.clearId}
            >
              {t.clear}
            </button>
          </div>
        </form>
      </div>

      <div className={toolStyles.controlBlock}>
        <div className={styles.layoutHead}>
          <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.layoutHeading}</h2>
          {!isDefaultLayout && (
            <button
              type="button"
              className={`${toolStyles.ghostButton} ${styles.resetButton}`}
              onClick={resetLayout}
              aria-label={labels.resetLayoutLabel}
            >
              {labels.resetLayout}
            </button>
          )}
        </div>

        <ul className={styles.layoutList}>
          <li>
            <span className={`${styles.partLabel} ${styles.partTimestamp}`}>
              <span className={`${styles.partDot} ${styles.dotTimestamp}`} aria-hidden="true" />
              <span>timestamp</span>
            </span>
            <span className={`type-mono-sm ${styles.bitsStatic}`}>{tsBitsText}</span>
          </li>

          <li>
            <span className={`${styles.partLabel} ${styles.partNode}`}>
              <span className={`${styles.partDot} ${styles.dotNode}`} aria-hidden="true" />
              <span>nodeId</span>
            </span>
            <span className={styles.stepper}>
              <button
                type="button"
                className={styles.stepButton}
                onClick={() => setNodeIdBits(layout.nodeIdBits - 1)}
                disabled={layout.nodeIdBits <= 1}
                aria-label={labels.fewerBits('nodeId')}
              >
                −
              </button>
              <span className={`type-mono-sm ${styles.bitsReadout}`}>{nodeBitsText}</span>
              <button
                type="button"
                className={styles.stepButton}
                onClick={() => setNodeIdBits(layout.nodeIdBits + 1)}
                disabled={tsBits <= 0}
                aria-label={labels.moreBits('nodeId')}
              >
                +
              </button>
            </span>
          </li>

          <li>
            <span className={`${styles.partLabel} ${styles.partCounter}`}>
              <span className={`${styles.partDot} ${styles.dotCounter}`} aria-hidden="true" />
              <span>counter</span>
            </span>
            <span className={styles.stepper}>
              <button
                type="button"
                className={styles.stepButton}
                onClick={() => setCounterBits(layout.counterBits - 1)}
                disabled={layout.counterBits <= 1}
                aria-label={labels.fewerBits('counter')}
              >
                −
              </button>
              <span className={`type-mono-sm ${styles.bitsReadout}`}>{counterBitsText}</span>
              <button
                type="button"
                className={styles.stepButton}
                onClick={() => setCounterBits(layout.counterBits + 1)}
                disabled={tsBits <= 0}
                aria-label={labels.moreBits('counter')}
              >
                +
              </button>
            </span>
          </li>
        </ul>

        <p className={`type-body-sm ${toolStyles.calloutNote}`}>
          {labels.layoutNote.before}{' '}
          <code className={`type-mono-sm ${toolStyles.inlineCode}`}>0</code>
          {labels.layoutNote.after}
        </p>
      </div>
    </>
  );

  const output = isEmpty ? (
    <ToolEmptyState
      title={labels.emptyTitle}
      hint={labels.emptyHint}
      actionLabel={labels.sampleId}
      onAction={() => update(SAMPLE_ID)}
    />
  ) : decoded ? (
    <>
      <div className={toolStyles.outputSection}>
        <div className={toolStyles.blockHead}>
          <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.dateHeading}</h2>
          <ToolCopyButton
            value={decodedJson}
            label={labels.copyJson}
            ariaLabel={labels.copyJsonLabel}
            variant="surface"
          />
        </div>

        {decodedDate ? (
          <>
            <p className={`type-headline-md ${styles.datePrimary}`}>
              {formatLocalDate(decodedDate, formatDate)}
            </p>
            <div className={styles.dateMeta}>
              <code className={`type-mono-md ${styles.dateIso}`}>{decodedDate.toISOString()}</code>
              <span className={`type-mono-sm ${toolStyles.metaTag}`}>{labels.utcLabel}</span>
              {localTimeZone && (
                <span className={`type-mono-sm ${toolStyles.metaTag}`}>{localTimeZone}</span>
              )}
              <span className={`type-mono-sm ${toolStyles.metaTag}`}>{labels.dateUnit}</span>
            </div>
          </>
        ) : (
          <p className={`type-body-sm ${toolStyles.calloutNote}`}>{labels.dateOutOfRange}</p>
        )}
      </div>

      <div className={toolStyles.outputBlock}>
        <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.binaryHeading}</h2>
        <p className={styles.binaryBox}>
          <span className={styles.partSign}>0</span>
          <span className={styles.partTimestamp}>{binary(decoded.timestamp, tsBits)}</span>
          <span className={styles.partNode}>{binary(decoded.nodeId, layout.nodeIdBits)}</span>
          <span className={styles.partCounter}>{binary(decoded.counter, layout.counterBits)}</span>
        </p>
        <ul className={`type-mono-sm ${styles.binaryLegend}`} aria-hidden="true">
          <li>
            <span className={`${styles.partDot} ${styles.dotSign}`} />
            <span>
              {labels.signLabel} (1)
            </span>
          </li>
          <li>
            <span className={`${styles.partDot} ${styles.dotTimestamp}`} />
            <span>timestamp ({tsBits})</span>
          </li>
          <li>
            <span className={`${styles.partDot} ${styles.dotNode}`} />
            <span>nodeId ({layout.nodeIdBits})</span>
          </li>
          <li>
            <span className={`${styles.partDot} ${styles.dotCounter}`} />
            <span>counter ({layout.counterBits})</span>
          </li>
        </ul>
      </div>

      <div className={toolStyles.outputBlock}>
        <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.components}</h2>
        <ul className={styles.componentsList}>
          <li>
            <span className={`${styles.partLabel} ${styles.componentLabel} ${styles.partTimestamp}`}>
              <span className={`${styles.partDot} ${styles.dotTimestamp}`} aria-hidden="true" />
              <span>timestamp</span>
            </span>
            <span className={styles.componentValueWrap}>
              <code className={`type-mono-md ${styles.componentValue}`}>
                {decoded.timestamp.toString()}
              </code>
              <span className={`type-body-sm ${styles.componentHint}`}>
                {labels.timestampHint(formatRange(timestampRange(tsBits), lang))}
              </span>
            </span>
            <span className={`type-mono-sm ${styles.componentBits}`}>{tsBitsText}</span>
          </li>

          <li>
            <span className={`${styles.partLabel} ${styles.componentLabel} ${styles.partNode}`}>
              <span className={`${styles.partDot} ${styles.dotNode}`} aria-hidden="true" />
              <span>nodeId</span>
            </span>
            <span className={styles.componentValueWrap}>
              <code className={`type-mono-md ${styles.componentValue}`}>
                {decoded.nodeId.toString()}
              </code>
              <span className={`type-body-sm ${styles.componentHint}`}>
                0-{maxValue(layout.nodeIdBits).toLocaleString(lang)}
              </span>
            </span>
            <span className={`type-mono-sm ${styles.componentBits}`}>{nodeBitsText}</span>
          </li>

          <li>
            <span className={`${styles.partLabel} ${styles.componentLabel} ${styles.partCounter}`}>
              <span className={`${styles.partDot} ${styles.dotCounter}`} aria-hidden="true" />
              <span>counter</span>
            </span>
            <span className={styles.componentValueWrap}>
              <code className={`type-mono-md ${styles.componentValue}`}>
                {decoded.counter.toString()}
              </code>
              <span className={`type-body-sm ${styles.componentHint}`}>
                0-{maxValue(layout.counterBits).toLocaleString(lang)} {labels.perSecond}
              </span>
            </span>
            <span className={`type-mono-sm ${styles.componentBits}`}>{counterBitsText}</span>
          </li>
        </ul>
      </div>

      <div className={toolStyles.outputBlock}>
        <div className={toolStyles.blockHead}>
          <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.formula}</h2>
          <ToolCopyButton value={formula} ariaLabel={labels.copyFormula} variant="surface" />
        </div>
        <pre className={toolStyles.codeBlock}>{formula}</pre>
      </div>
    </>
  ) : (
    <ToolErrorState
      id="snowflake-error"
      title={labels.errorTitle}
      message={labels.invalid}
      hint={labels.errorHint}
      actionLabel={labels.sampleId}
      onAction={() => update(SAMPLE_ID)}
    />
  );

  const aside = (
    <>
      <div className={toolStyles.blockHead}>
        <h2
          id="snowflake-history-heading"
          className={`type-label-lg ${toolStyles.sectionLabel} ${styles.historyTitle}`}
        >
          <span>{labels.history}</span>
          <span className={`type-mono-sm ${styles.historyLimit}`}>{labels.lastN(MAX_HISTORY)}</span>
        </h2>
        {history.length > 0 && (
          <button
            type="button"
            className={`${toolStyles.ghostButton} ${styles.clearHistoryButton}`}
            onClick={() => setHistory([])}
          >
            <TrashIcon />
            <span>{labels.clearAll}</span>
          </button>
        )}
      </div>

      {history.length > 0 ? (
        <ul className={styles.historyList}>
          {history.map((item) => {
            const isActive = item.snowflakeId === trimmedInput;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={`${styles.historyRestore}${isActive ? ` ${styles.historyRestoreActive}` : ''}`}
                  onClick={() => update(item.snowflakeId)}
                  aria-label={labels.decode(item.snowflakeId)}
                >
                  <code className={`type-mono-md ${styles.historyId}`}>{item.snowflakeId}</code>
                  <span className={`type-mono-sm ${styles.historyMeta}`}>
                    <span className={styles.partTimestamp}>{item.timestamp}</span>
                    <span aria-hidden="true">·</span>
                    <span className={styles.partNode}>{item.nodeId}</span>
                    <span aria-hidden="true">·</span>
                    <span className={styles.partCounter}>{item.counter}</span>
                  </span>
                </button>
                <button
                  type="button"
                  className={styles.removeButton}
                  onClick={() => setHistory((prev) => prev.filter((other) => other.id !== item.id))}
                  aria-label={labels.remove(item.snowflakeId)}
                >
                  <TrashIcon />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={`type-body-sm ${toolStyles.muted}`}>{labels.historyEmpty}</p>
      )}

      {storageUnavailable && (
        <p className={`type-body-sm ${toolStyles.calloutNote}`}>{labels.storageUnavailable}</p>
      )}
    </>
  );

  return (
    <ToolWorkspace
      className={styles.snowflakePage}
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
          disabled={!decoded}
        />
      }
      controls={controls}
      controlsLabel={labels.inputLabel}
      output={output}
      outputLabel={labels.outputRegionLabel}
      aside={aside}
      asideLabelledBy="snowflake-history-heading"
    />
  );
}
