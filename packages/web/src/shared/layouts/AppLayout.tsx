import type { ReactNode } from 'react';
import { Sidebar } from './Sidebar.js';
import styles from './AppLayout.module.css';

interface AppLayoutProps {
  readonly children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.main}>{children}</main>
    </div>
  );
}
