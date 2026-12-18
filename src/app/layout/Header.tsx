import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLang } from '../../i18n';
import { Container } from '../../shared/ui/Container';
import { Wordmark } from '../../shared/ui/Wordmark';
import styles from './Header.module.css';

interface NavItem {
  key: 'home' | 'projects' | 'utils' | 'lab' | 'contacts';
  to: string;
  label: string;
  active: boolean;
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={styles.menuIcon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {open ? (
        <>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </>
      ) : (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </>
      )}
    </svg>
  );
}

export function Header() {
  const { t } = useLang();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const { pathname, hash } = location;

  const navItems: NavItem[] = [
    {
      key: 'home',
      to: '/',
      label: t.nav.home,
      active: pathname === '/' && hash !== '#contacts',
    },
    {
      key: 'projects',
      to: '/projects',
      label: t.nav.projects,
      active: pathname === '/projects' || pathname.startsWith('/projects/'),
    },
    {
      key: 'utils',
      to: '/utils',
      label: t.nav.utils,
      active: pathname === '/utils' || pathname.startsWith('/utils/'),
    },
    {
      key: 'lab',
      to: '/lab',
      label: t.nav.lab,
      active: pathname === '/lab' || pathname.startsWith('/lab/'),
    },
    {
      key: 'contacts',
      to: '/#contacts',
      label: t.nav.contacts,
      active: pathname === '/' && hash === '#contacts',
    },
  ];

  // Close mobile menu on any navigation (including hash changes).
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash, location.key]);

  // Lock background scroll and make non-inert header siblings inert while open.
  useEffect(() => {
    if (!menuOpen) return;

    document.documentElement.classList.add(styles.scrollLock);

    const headerEl = headerRef.current;
    const siblings = headerEl?.parentElement
      ? Array.from(headerEl.parentElement.children).filter(
          (el): el is HTMLElement =>
            el !== headerEl && el instanceof HTMLElement && !el.inert,
        )
      : [];

    for (const el of siblings) {
      el.inert = true;
    }

    return () => {
      document.documentElement.classList.remove(styles.scrollLock);
      for (const el of siblings) {
        el.inert = false;
      }
    };
  }, [menuOpen]);

  // Escape closes mobile menu and restores focus to the toggle button.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  // Close mobile menu if viewport widens to desktop.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return (
    <header ref={headerRef} className={`portal ${styles.header}`}>
      <div className={styles.barSurface}>
        <Container className={styles.bar}>
          <Wordmark onClick={() => setMenuOpen(false)} />

          <nav className={styles.desktopNav} aria-label={t.nav.label}>
            {navItems.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                className={item.active ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink}
                aria-current={item.active ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <button
            ref={toggleRef}
            type="button"
            className={styles.menuToggle}
            aria-expanded={menuOpen}
            aria-controls="portal-mobile-nav"
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span>{menuOpen ? t.nav.close : t.nav.menu}</span>
            <MenuIcon open={menuOpen} />
          </button>
        </Container>
      </div>

      <div
        className={menuOpen ? `${styles.backdrop} ${styles.backdropOpen}` : styles.backdrop}
        aria-hidden="true"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setMenuOpen(false);
        }}
      />

      <div
        id="portal-mobile-nav"
        className={menuOpen ? `${styles.mobilePanel} ${styles.mobilePanelOpen}` : styles.mobilePanel}
        aria-hidden={!menuOpen || undefined}
      >
        <Container>
          <nav className={styles.mobileNav} aria-label={t.nav.label}>
            {navItems.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                tabIndex={menuOpen ? undefined : -1}
                className={
                  item.active
                    ? `${styles.mobileNavLink} ${styles.mobileNavLinkActive}`
                    : styles.mobileNavLink
                }
                aria-current={item.active ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <span className={styles.mobileNavLabel}>{item.label}</span>
                {item.active && <span className={styles.activeDot} aria-hidden="true" />}
              </Link>
            ))}
          </nav>
        </Container>
      </div>
    </header>
  );
}
