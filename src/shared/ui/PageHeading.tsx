import { PortalBackLink } from './PortalBackLink';
import styles from './PageHeading.module.css';

interface PageHeadingProps {
  title: string;
  backTo: string;
  backLabel: string;
  tags?: readonly string[];
}

export function PageHeading({ title, backTo, backLabel, tags }: PageHeadingProps) {
  return (
    <>
      <h1 className={`type-display-lg ${styles.heading}`}>
        <PortalBackLink to={backTo} label={backLabel} />
        <span>{title}</span>
      </h1>
      {tags?.length ? (
        <div className={`type-label-md ${styles.tags}`}>
          {tags.map(tag => <span key={tag}>{tag}</span>)}
        </div>
      ) : null}
    </>
  );
}
