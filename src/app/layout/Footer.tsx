import { useTheme, type ThemeMode } from '../../hooks/useTheme';
import { useLang, type Lang } from '../../i18n';
import { Container } from '../../shared/ui/Container';
import styles from './Footer.module.css';

const NEXT_THEME_MODE: Record<ThemeMode, ThemeMode> = {
  auto: 'light',
  light: 'dark',
  dark: 'auto',
};

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const { lang, setLang, t } = useLang();
  const { mode, setMode } = useTheme();

  const nextLang: Lang = lang === 'ru' ? 'en' : 'ru';
  const nextThemeMode = NEXT_THEME_MODE[mode];
  const modeLabel = t.footer.themeModeShort[mode];

  return (
    <footer className={`portal ${styles.footer}`}>
      <Container className={styles.inner}>
        <span className={styles.copy}>
          © {CURRENT_YEAR} {t.footer.author}
        </span>

        <div className={styles.controls}>
          <button
            type="button"
            className={styles.controlButton}
            lang={nextLang}
            aria-label={t.footer.switchLanguage(t.languageNames[nextLang])}
            onClick={() => setLang(nextLang)}
          >
            {nextLang.toUpperCase()}
          </button>

          <span className={styles.separator} aria-hidden="true">
            |
          </span>

          <button
            type="button"
            className={styles.controlButton}
            aria-label={t.footer.themeButtonLabel(modeLabel)}
            onClick={() => setMode(nextThemeMode)}
          >
            {t.theme}: {modeLabel}
          </button>
        </div>
      </Container>
    </footer>
  );
}
