import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { Header } from './Header';
import styles from './AppShell.module.css';

/** Global Swiss Studio header + footer shell shared across all routes. */
export function AppShell() {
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
