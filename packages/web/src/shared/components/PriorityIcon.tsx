import type { PriorityLevel } from '@issue-tracker/shared';
import styles from './PriorityIcon.module.css';

const PRIORITY_CONFIG: Record<PriorityLevel, { className: string; label: string; bars: number }> = {
  0: { className: styles.none ?? '', label: 'No priority', bars: 0 },
  1: { className: styles.urgent ?? '', label: 'Urgent', bars: 4 },
  2: { className: styles.high ?? '', label: 'High', bars: 3 },
  3: { className: styles.medium ?? '', label: 'Medium', bars: 2 },
  4: { className: styles.low ?? '', label: 'Low', bars: 1 },
};

interface PriorityIconProps {
  readonly priority: PriorityLevel;
  readonly size?: number;
  readonly className?: string;
}

export function PriorityIcon({ priority, size = 14, className }: PriorityIconProps) {
  const config = PRIORITY_CONFIG[priority];

  if (priority === 0) {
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
        <line x1="2" y1="7" x2="12" y2="7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 2" />
      </svg>
    );
  }

  if (priority === 1) {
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
        <path d="M7 2v7M7 12v0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="7" cy="12" r="0.5" fill="currentColor" />
      </svg>
    );
  }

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
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={2 + i * 3}
          y={10 - (i + 1) * 2}
          width="2"
          height={(i + 1) * 2}
          rx="0.5"
          fill="currentColor"
          opacity={i < config.bars ? 1 : 0.2}
        />
      ))}
    </svg>
  );
}
