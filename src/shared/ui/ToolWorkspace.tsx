import { useEffect, useState, type ReactNode } from 'react';
import { useLang } from '../../i18n';
import { CheckIcon, CopyIcon } from '../../icons';
import { PortalBackLink } from './PortalBackLink';
import styles from './ToolWorkspace.module.css';

const COPY_RESET_MS = 2500;

export const toolStyles = styles;

export function useCopyFeedback(value: string) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [value]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), COPY_RESET_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return { copied, copy };
}

interface ToolCopyButtonProps {
  value: string;
  ariaLabel: string;
  label?: string;
  copiedLabel?: string;
  variant?: 'secondary' | 'surface';
  icon?: ReactNode;
  disabled?: boolean;
}

export function ToolCopyButton({
  value,
  ariaLabel,
  label,
  copiedLabel,
  variant = 'secondary',
  icon,
  disabled = false,
}: ToolCopyButtonProps) {
  const { t } = useLang();
  const { copied, copy } = useCopyFeedback(value);
  const idleText = label ?? t.copy;
  const doneText = copiedLabel ?? t.copied;
  const variantClass = variant === 'surface' ? styles.surfaceButton : styles.secondaryButton;

  return (
    <button
      type="button"
      className={`${variantClass}${copied ? ` ${styles.buttonCopied}` : ''}`}
      onClick={copy}
      disabled={disabled || !value}
      aria-label={copied ? `${ariaLabel}: ${doneText}` : ariaLabel}
    >
      {copied ? <CheckIcon /> : (icon ?? <CopyIcon />)}
      <span>{copied ? doneText : idleText}</span>
    </button>
  );
}

interface ToolEmptyStateProps {
  title: string;
  hint: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function ToolEmptyState({ title, hint, actionLabel, onAction }: ToolEmptyStateProps) {
  return (
    <div className={styles.emptyState}>
      <h2 className="type-title-lg">{title}</h2>
      <p className={`type-body-md ${styles.muted}`}>{hint}</p>
      {actionLabel && onAction && (
        <button type="button" className={styles.primaryButton} onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

interface ToolErrorStateProps {
  id?: string;
  title: string;
  message: string;
  hint?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function ToolErrorState({
  id,
  title,
  message,
  hint,
  actionLabel,
  onAction,
}: ToolErrorStateProps) {
  return (
    <div id={id} className={styles.errorState} role="alert">
      <div className={styles.errorBanner}>
        <h2 className={`type-title-md ${styles.errorTitle}`}>{title}</h2>
        <p className="type-body-md">{message}</p>
      </div>
      {hint && <p className={`type-body-sm ${styles.muted}`}>{hint}</p>}
      {actionLabel && onAction && (
        <button type="button" className={styles.surfaceButton} onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

interface ToolWorkspaceProps {
  title: string;
  description: string;
  badge?: string;
  backTo?: string;
  backLabel: string;
  headerActions?: ReactNode;
  controls: ReactNode;
  controlsLabel: string;
  output: ReactNode;
  outputLabel: string;
  aside?: ReactNode;
  asideLabel?: string;
  asideLabelledBy?: string;
  className?: string;
}

/** Shared Swiss Studio 5/7 two-column layout for browser developer tools. */
export function ToolWorkspace({
  title,
  description,
  badge,
  backTo = '/utils',
  backLabel,
  headerActions,
  controls,
  controlsLabel,
  output,
  outputLabel,
  aside,
  asideLabel,
  asideLabelledBy,
  className,
}: ToolWorkspaceProps) {
  return (
    <main className={`portal ${styles.page}${className ? ` ${className}` : ''}`}>
      <div className="portal-container">
        <div className={styles.intro}>
          <div className={styles.titleBlock}>
            <div className={styles.headingRow}>
              <h1 className={`type-display-lg ${styles.heading}`}>
                <PortalBackLink to={backTo} label={backLabel} />
                <span>{title}</span>
              </h1>
              {badge && <span className={`type-label-md ${styles.badge}`}>{badge}</span>}
            </div>
            <p className={`type-body-md ${styles.lead}`}>{description}</p>
          </div>

          {headerActions && <div className={styles.headerActions}>{headerActions}</div>}
        </div>

        <div className={`${styles.workspace}${aside ? ` ${styles.workspaceWithAside}` : ''}`}>
          <section className={styles.controls} aria-label={controlsLabel}>
            {controls}
          </section>

          <section className={styles.output} aria-label={outputLabel}>
            {output}
          </section>

          {aside && (
            <section
              className={styles.aside}
              aria-label={asideLabel}
              aria-labelledby={asideLabelledBy}
            >
              {aside}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
