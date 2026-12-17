import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useLang, type Lang } from '../../i18n';
import { CheckIcon } from '../../icons';
import {
  JwtError,
  REGISTERED_CLAIMS,
  TIME_CLAIMS,
  decodeJwt,
  expiryState,
  formatTimeClaim,
  isHmacAlg,
  verifyHmac,
  type DecodedJwt,
  type ExpiryState,
  type TimeClaim,
  type VerifyResult,
} from '../../lib/jwt';
import {
  ToolCopyButton,
  ToolEmptyState,
  ToolErrorState,
  ToolWorkspace,
  toolStyles,
} from '../../shared/ui/ToolWorkspace';
import { messages, type JwtMessages } from './messages';
import styles from './JwtPage.module.css';

const SAMPLE_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
  'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.' +
  'SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

const EXPIRY_CLASS: Record<ExpiryState, string> = {
  valid: styles.statusValid,
  expired: styles.statusExpired,
  'not-yet-valid': styles.statusNotYetValid,
  unknown: styles.statusUnknown,
};

type JwtPart = 'header' | 'payload' | 'signature';

const PART_DOT_CLASS: Record<JwtPart, string> = {
  header: styles.dotHeader,
  payload: styles.dotPayload,
  signature: styles.dotSignature,
};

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

const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

type DecodeResult = { ok: true; jwt: DecodedJwt } | { ok: false; error: unknown } | null;

function describeError(error: unknown, labels: JwtMessages): string {
  if (!(error instanceof JwtError)) return labels.errors.unknown;
  const part = error.detail.part ? labels.parts[error.detail.part] : '';
  switch (error.code) {
    case 'empty':
      return labels.errors.empty;
    case 'parts':
      return labels.errors.parts(error.detail.count ?? 0);
    case 'base64':
      return labels.errors.base64(part);
    case 'notObject':
      return labels.errors.notObject(part);
    case 'notJson':
      return labels.errors.notJson(part);
  }
}

function expirySentence(
  payload: Record<string, unknown>,
  state: ExpiryState,
  lang: Lang,
  labels: JwtMessages,
): string {
  const exp = formatTimeClaim('exp', payload.exp, lang);
  const nbf = formatTimeClaim('nbf', payload.nbf, lang);
  if (state === 'not-yet-valid' && nbf) return labels.becomesValid(nbf.relative);
  if (state === 'expired' && exp) return labels.expiredWhen(exp.relative);
  if (state === 'valid' && exp) return labels.expires(exp.relative);
  return labels.noExp;
}

function verifyErrorMessage(result: Exclude<VerifyResult, { status: 'valid' }>, labels: JwtMessages): string {
  switch (result.status) {
    case 'invalid':
      return labels.mismatch;
    case 'malformed':
      return labels.malformed;
    case 'error':
      return result.message ?? labels.verifyFailed;
  }
}

export default function JwtPage() {
  const { lang, t } = useLang();
  const labels = messages[lang];
  usePageMeta({ title: t.pageTitle(labels.title), description: labels.description });

  // Deliberately not mirrored into the URL or storage: tokens are credentials
  // and must stay in memory only.
  const [token, setToken] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const trimmedToken = token.trim();
  const isEmpty = trimmedToken === '';

  const result = useMemo<DecodeResult>(() => {
    if (isEmpty) return null;
    try {
      return { ok: true, jwt: decodeJwt(token) };
    } catch (error) {
      return { ok: false, error };
    }
  }, [isEmpty, token]);

  const hasError = !isEmpty && result?.ok === false;
  const alg =
    result?.ok && typeof result.jwt.header.alg === 'string' ? result.jwt.header.alg : 'unknown';

  function loadSample() {
    setToken(SAMPLE_TOKEN);
  }

  function clearToken() {
    setToken('');
    textareaRef.current?.focus();
  }

  const controls = (
    <div className={toolStyles.controlBlock}>
      <label htmlFor="jwt-token" className={`type-label-lg ${toolStyles.sectionLabel}`}>
        {labels.inputLabel}
      </label>
      <textarea
        id="jwt-token"
        ref={textareaRef}
        className={`${toolStyles.input} ${styles.tokenInput}${hasError ? ` ${toolStyles.inputInvalid}` : ''}`}
        value={token}
        onChange={(event) => setToken(event.target.value)}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        aria-invalid={hasError}
        aria-describedby={hasError ? 'jwt-error' : undefined}
        placeholder={labels.inputPlaceholder}
        rows={6}
      />
      <div className={toolStyles.actions}>
        <button type="button" className={toolStyles.secondaryButton} onClick={loadSample}>
          {labels.sampleToken}
        </button>
        <button
          type="button"
          className={toolStyles.ghostButton}
          onClick={clearToken}
          disabled={token === ''}
          aria-label={labels.clearToken}
        >
          {t.clear}
        </button>
      </div>
    </div>
  );

  const output = isEmpty ? (
    <ToolEmptyState
      title={labels.emptyTitle}
      hint={labels.emptyHint}
      actionLabel={labels.sampleToken}
      onAction={loadSample}
    />
  ) : result?.ok ? (
    <Decoded jwt={result.jwt} alg={alg} lang={lang} labels={labels} />
  ) : (
    <ToolErrorState
      id="jwt-error"
      title={labels.errorTitle}
      message={describeError(result?.error, labels)}
      hint={labels.errorHint}
      actionLabel={labels.sampleToken}
      onAction={loadSample}
    />
  );

  const aside = (
    <>
      {result?.ok && <Verify token={trimmedToken} alg={alg} labels={labels} />}
      <div className={`${styles.privacyBlock}${result?.ok ? ` ${styles.privacySeparated}` : ''}`}>
        <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.privacyHeading}</h2>
        <p className={`type-body-sm ${toolStyles.muted}`}>{labels.privacyNote}</p>
      </div>
    </>
  );

  return (
    <ToolWorkspace
      className={styles.jwtPage}
      title={labels.title}
      description={labels.description}
      badge={labels.localBadge}
      backLabel={t.backToUtils}
      controls={controls}
      controlsLabel={labels.inputLabel}
      output={output}
      outputLabel={labels.outputRegionLabel}
      aside={aside}
      asideLabel={labels.asideRegionLabel}
    />
  );
}

function Decoded({
  jwt,
  alg,
  lang,
  labels,
}: {
  jwt: DecodedJwt;
  alg: string;
  lang: Lang;
  labels: JwtMessages;
}) {
  const state = expiryState(jwt.payload);
  const headerJson = useMemo(() => JSON.stringify(jwt.header, null, 2), [jwt.header]);
  const payloadJson = useMemo(() => JSON.stringify(jwt.payload, null, 2), [jwt.payload]);

  return (
    <>
      <div className={toolStyles.outputSection}>
        <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.summaryHeading}</h2>
        <div className={styles.summaryRow}>
          <span className={`type-mono-sm ${styles.algBadge}`}>{alg}</span>
          <span className={`type-label-md ${styles.statusBadge} ${EXPIRY_CLASS[state]}`}>
            {labels.expiry[state]}
          </span>
          <span className={`type-body-sm ${styles.expirySentence}`}>
            {expirySentence(jwt.payload, state, lang, labels)}
          </span>
        </div>
        <p className={styles.tokenPreview} aria-hidden="true">
          <span className={styles.partHeader}>{jwt.raw.header}</span>.
          <span className={styles.partPayload}>{jwt.raw.payload}</span>.
          <span className={styles.partSignature}>{jwt.raw.signature}</span>
        </p>
      </div>

      <PartSection part="header" copyValue={headerJson} labels={labels}>
        <pre className={toolStyles.codeBlock}>{headerJson}</pre>
      </PartSection>

      <PartSection part="payload" copyValue={payloadJson} labels={labels}>
        <pre className={toolStyles.codeBlock}>{payloadJson}</pre>
      </PartSection>

      <Claims payload={jwt.payload} lang={lang} labels={labels} />

      <PartSection part="signature" copyValue={jwt.raw.signature} labels={labels}>
        <pre className={`${toolStyles.codeBlock} ${styles.signatureCode}`}>
          {jwt.raw.signature || labels.empty}
        </pre>
      </PartSection>
    </>
  );
}

function PartSection({
  part,
  copyValue,
  labels,
  children,
}: {
  part: JwtPart;
  copyValue: string;
  labels: JwtMessages;
  children: ReactNode;
}) {
  const title = labels.parts[part];
  return (
    <div className={toolStyles.outputBlock}>
      <div className={toolStyles.blockHead}>
        <h2 className={`type-label-lg ${styles.partHeading}`}>
          <span className={`${styles.partDot} ${PART_DOT_CLASS[part]}`} aria-hidden="true" />
          <span>{title}</span>
        </h2>
        <ToolCopyButton
          value={copyValue}
          ariaLabel={labels.copyPart(title)}
          variant="surface"
          disabled={copyValue === ''}
        />
      </div>
      {children}
    </div>
  );
}

function Claims({
  payload,
  lang,
  labels,
}: {
  payload: Record<string, unknown>;
  lang: Lang;
  labels: JwtMessages;
}) {
  const formatDate = useMemo(() => dateFormatter(lang), [lang]);
  const claims = REGISTERED_CLAIMS.filter((claim) => claim in payload);
  if (claims.length === 0) return null;

  return (
    <div className={toolStyles.outputBlock}>
      <div className={toolStyles.blockHead}>
        <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.registeredClaims}</h2>
        {localTimeZone && (
          <span className={`type-mono-sm ${toolStyles.metaTag}`}>{localTimeZone}</span>
        )}
      </div>
      <ul className={styles.claimsList}>
        {claims.map((claim) => {
          const value = payload[claim];
          const time = (TIME_CLAIMS as readonly string[]).includes(claim)
            ? formatTimeClaim(claim as TimeClaim, value, lang)
            : null;
          return (
            <li key={claim}>
              <code className={`type-mono-md ${styles.claimKey}`}>{claim}</code>
              <span className={`type-label-md ${styles.claimLabel}`}>{labels.claims[claim]}</span>
              <span className={`type-body-sm ${styles.claimValue}`}>
                {time ? (
                  <>
                    {formatDate.format(time.date)}
                    <span className={`type-body-sm ${styles.claimRelative}`}>{time.relative}</span>
                  </>
                ) : typeof value === 'string' ? (
                  value
                ) : (
                  JSON.stringify(value)
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Verify({ token, alg, labels }: { token: string; alg: string; labels: JwtMessages }) {
  const [secret, setSecret] = useState('');
  const [checked, setChecked] = useState<{
    token: string;
    secret: string;
    alg: string;
    result: VerifyResult;
  }>();
  const [busy, setBusy] = useState(false);
  const seqRef = useRef(0);

  // Invalidate any in-flight verification whenever inputs change or the section unmounts.
  useEffect(() => {
    seqRef.current += 1;
    setChecked(undefined);
    setBusy(false);
    return () => {
      seqRef.current += 1;
    };
  }, [token, secret, alg]);

  if (!isHmacAlg(alg)) {
    return (
      <div className={styles.verifyBlock}>
        <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>{labels.verifyHeading}</h2>
        <p className={`type-body-sm ${toolStyles.calloutNote}`}>
          {labels.unsupportedAlg.before}{' '}
          <code className={`type-mono-sm ${toolStyles.inlineCode}`}>{alg}</code>{' '}
          {labels.unsupportedAlg.middle} (
          <code className={`type-mono-sm ${toolStyles.inlineCode}`}>HS256</code>,{' '}
          <code className={`type-mono-sm ${toolStyles.inlineCode}`}>HS384</code>,{' '}
          <code className={`type-mono-sm ${toolStyles.inlineCode}`}>HS512</code>)
          {labels.unsupportedAlg.after}
        </p>
      </div>
    );
  }

  async function verify() {
    const seq = ++seqRef.current;
    setBusy(true);
    setChecked(undefined);
    const result = await verifyHmac(token, secret, alg);
    if (seqRef.current !== seq) return;
    setChecked({ token, secret, alg, result });
    setBusy(false);
  }

  const result =
    checked && checked.token === token && checked.secret === secret && checked.alg === alg
      ? checked.result
      : null;

  return (
    <div className={styles.verifyBlock}>
      <h2 className={`type-label-lg ${toolStyles.sectionLabel}`}>
        <label htmlFor="jwt-hmac-secret">{labels.verifyHeading}</label>
      </h2>
      <form
        className={styles.verifyForm}
        onSubmit={(event) => {
          event.preventDefault();
          if (secret !== '' && !busy) void verify();
        }}
      >
        <input
          id="jwt-hmac-secret"
          className={`${toolStyles.input} ${styles.secretInput}`}
          value={secret}
          onChange={(event) => setSecret(event.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          enterKeyHint="go"
          aria-label={labels.secretLabel}
          placeholder={labels.secretPlaceholder(alg)}
        />
        <button
          type="submit"
          className={`${toolStyles.primaryButton} ${styles.verifySubmit}`}
          disabled={secret === '' || busy}
        >
          {busy ? labels.verifying : labels.verify}
        </button>
      </form>

      {result?.status === 'valid' && (
        <p className={`type-body-sm ${styles.verifyOk}`} role="status">
          <CheckIcon />
          <span>{labels.verified}</span>
        </p>
      )}
      {result && result.status !== 'valid' && (
        <p className={`type-body-sm ${styles.verifyError}`} role="alert">
          {verifyErrorMessage(result, labels)}
        </p>
      )}
    </div>
  );
}
