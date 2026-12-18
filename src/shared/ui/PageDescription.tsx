import type { ReactNode } from 'react';
import styles from './PageDescription.module.css';

interface PageDescriptionProps {
  children: ReactNode;
  size?: 'lg' | 'md';
  className?: string;
}

/** Shared intro paragraph placed below PageHeading with a readable measure. */
export function PageDescription({ children, size = 'lg', className }: PageDescriptionProps) {
  const typeClass = size === 'md' ? 'type-body-md' : 'type-body-lg';
  return (
    <p className={`${typeClass} ${styles.description}${className ? ` ${className}` : ''}`}>
      {children}
    </p>
  );
}
