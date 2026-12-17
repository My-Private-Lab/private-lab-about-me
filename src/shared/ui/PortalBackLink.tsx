import { Link } from 'react-router-dom';
import styles from './PortalBackLink.module.css';

interface PortalBackLinkProps {
  to: string;
  label: string;
}

/** Accessible 44x44 inline back arrow link for Swiss Studio page headings. */
export function PortalBackLink({ to, label }: PortalBackLinkProps) {
  return (
    <Link to={to} className={styles.backLink} aria-label={label}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </svg>
    </Link>
  );
}
