import { PortalBackLink } from './PortalBackLink';
import styles from './PageHeading.module.css';

interface PageHeadingProps {
  title: string;
  backTo: string;
  backLabel: string;
}

export function PageHeading({ title, backTo, backLabel }: PageHeadingProps) {
  return (
    <h1 className={`type-display-lg ${styles.heading}`}>
      <PortalBackLink to={backTo} label={backLabel} />
      <span>{title}</span>
    </h1>
  );
}
