import type { IssueStatus } from '@issue-tracker/shared';
import styles from './StatusIcon.module.css';

const STATUS_ICON_MAP: Record<IssueStatus, { className: string; label: string }> = {
  backlog: { className: styles.backlog ?? '', label: 'Backlog' },
  todo: { className: styles.todo ?? '', label: 'Todo' },
  in_progress: { className: styles.inProgress ?? '', label: 'In Progress' },
  done: { className: styles.done ?? '', label: 'Done' },
  cancelled: { className: styles.cancelled ?? '', label: 'Cancelled' },
};

interface StatusIconProps {
  readonly status: IssueStatus;
  readonly size?: number;
  readonly className?: string;
}

export function StatusIcon({ status, size = 14, className }: StatusIconProps) {
  const config = STATUS_ICON_MAP[status];

  return (
    <svg
      className={[styles.icon, config.className, className].filter(Boolean).join(' ')}
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      aria-label={config.label}
      role="img"
    >
      {status === 'done' ? (
        <>
          <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.15" />
          <path d="M4.5 7L6.5 9L9.5 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : status === 'cancelled' ? (
        <>
          <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" />
          <path d="M5 5l4 4M9 5l-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </>
      ) : status === 'in_progress' ? (
        <>
          <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" />
          <path d="M7 1a6 6 0 0 1 6 6" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.15" strokeDasharray="9.42 28.27" />
        </>
      ) : (
        <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" strokeDasharray={status === 'backlog' ? '2 2' : undefined} />
      )}
    </svg>
  );
}
