import { Link } from 'react-router-dom';
import styles from './Wordmark.module.css';

interface WordmarkProps {
  onClick?: () => void;
}

/** Swiss Studio site wordmark: `isavin.dev` with `.dev` in primary accent. */
export function Wordmark({ onClick }: WordmarkProps) {
  return (
    <Link to="/" className={styles.wordmark} onClick={onClick}>
      isavin<span className={styles.accent}>.dev</span>
    </Link>
  );
}
