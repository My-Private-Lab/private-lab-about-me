import type { ReactNode } from 'react';
import { Container } from './Container';
import styles from './PageLayout.module.css';

interface PageLayoutProps {
  children: ReactNode;
  className?: string;
}

/** Shared Swiss Studio main shell with unified container width and vertical padding. */
export function PageLayout({ children, className }: PageLayoutProps) {
  return (
    <main className={`portal ${styles.page}${className ? ` ${className}` : ''}`}>
      <Container>{children}</Container>
    </main>
  );
}
