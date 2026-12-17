import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { Footer } from './Footer';
import { Header } from './Header';
import styles from './AppShell.module.css';

/** Global Swiss Studio header + footer shell shared across all routes. */
export function AppShell() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    if (navigationType === 'POP' || hash) return;
    if (typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, navigationType]);

  return (
    <div className={styles.shell}>
      <Header />
      <Outlet />
      <Footer />
    </div>
  );
}

/** Centered wrapper outside `.portal` styling for legacy card & tool pages. */
export function LegacyLayout() {
  return (
    <div className={styles.legacyMain}>
      <Outlet />
    </div>
  );
}
