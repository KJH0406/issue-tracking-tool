import type { ReactNode } from 'react';
import styles from './Badge.module.css';

type BadgeVariant = 'default' | 'status' | 'priority';

interface BadgeProps {
  readonly children: ReactNode;
  readonly variant?: BadgeVariant;
  readonly color?: string;
  readonly className?: string;
}

export function Badge({ children, variant = 'default', color, className }: BadgeProps) {
  const classNames = [styles.badge, styles[variant], className].filter(Boolean).join(' ');

  return (
    <span
      className={classNames}
      style={color ? { '--badge-color': color } as React.CSSProperties : undefined}
    >
      {variant === 'status' || variant === 'priority' ? (
        <span className={styles.dot} aria-hidden="true" />
      ) : null}
      {children}
    </span>
  );
}
