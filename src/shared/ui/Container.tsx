import type { ReactNode } from 'react';

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

/** Shared horizontal frame (max 1160px content width + safe-area gutters). */
export function Container({ children, className }: ContainerProps) {
  return (
    <div className={className ? `portal-container ${className}` : 'portal-container'}>
      {children}
    </div>
  );
}
