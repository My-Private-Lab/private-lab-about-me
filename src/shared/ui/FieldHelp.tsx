import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useLang } from '../../i18n';
import styles from './FieldHelp.module.css';

interface FieldHelpProps {
  title: string;
  children: ReactNode;
  note?: ReactNode;
}

/** Place next to the label, never inside it. Keep the dialog in the themed subtree. */
export function FieldHelp({ title, children, note }: FieldHelpProps) {
  const { lang } = useLang();
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    if (!open) return;
    const button = trigger.current!;
    const dialog = panel.current!;
    const sheet = window.matchMedia('(max-width: 639px), (pointer: coarse)');
    const dismiss = () => setOpen(false);
    function position() {
      if (sheet.matches) return;
      const anchor = button.getBoundingClientRect();
      const { width, height } = dialog.getBoundingClientRect();
      const edge = 12;
      const right = document.documentElement.clientWidth - width - edge;
      const bottom = window.innerHeight - height - edge;
      if (anchor.bottom < 0 || anchor.top > window.innerHeight) return dismiss();
      // Stay over the form column when there is room above or below the label.
      const above = anchor.top - height - edge;
      const below = anchor.bottom + edge;
      let x = anchor.left + (anchor.width - width) / 2;
      let y = above >= edge ? above : below;
      if (y > bottom) {
        x = anchor.right + edge <= right ? anchor.right + edge : anchor.left - width - edge;
        y = anchor.top - 24;
      }
      dialog.style.left = `${Math.max(edge, Math.min(right, x))}px`;
      dialog.style.top = `${Math.max(edge, Math.min(bottom, y))}px`;
    }
    function outside(event: Event) {
      if (!sheet.matches && event.target instanceof Node && !dialog.contains(event.target) && !button.contains(event.target)) dismiss();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !sheet.matches) dismiss();
    }
    if (sheet.matches) dialog.showModal();
    else dialog.show();
    position();
    sheet.addEventListener('change', dismiss);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      sheet.removeEventListener('change', dismiss);
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
      const restore = dialog.contains(document.activeElement) || document.activeElement === document.body;
      dialog.close();
      if (restore) button.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <button ref={trigger} type="button" className={styles.trigger} aria-haspopup="dialog"
        aria-expanded={open} aria-controls={open ? id : undefined}
        aria-label={`${lang === 'ru' ? 'Пояснение' : 'Help'}: ${title}`} onClick={() => setOpen(!open)}>
        <span aria-hidden="true">?</span>
      </button>
      {open && (
        <dialog ref={panel} id={id} className={styles.panel} aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-body`} onCancel={event => { event.preventDefault(); setOpen(false); }}
          onClick={event => {
            if (event.target !== event.currentTarget) return;
            const r = event.currentTarget.getBoundingClientRect();
            if (event.clientY < r.top || event.clientY > r.bottom || event.clientX < r.left || event.clientX > r.right) setOpen(false);
          }}>
          <div className={styles.heading}>
            <strong id={`${id}-title`}>{title}</strong>
            <button type="button" className={styles.close} aria-label={lang === 'ru' ? 'Закрыть подсказку' : 'Close help'}
              onClick={() => setOpen(false)}>×</button>
          </div>
          <div id={`${id}-body`}>{children}{note && <p className={styles.note}>{note}</p>}</div>
        </dialog>
      )}
    </>
  );
}
