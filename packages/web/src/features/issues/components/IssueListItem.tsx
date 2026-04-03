import { useCallback } from 'react';
import type { Issue, IssueStatus, PriorityLevel } from '@issue-tracker/shared';
import { STATUS_LABELS, PRIORITY_LABELS } from '@issue-tracker/shared';
import { StatusIcon } from '@/shared/components/StatusIcon.js';
import { PriorityIcon } from '@/shared/components/PriorityIcon.js';
import { DropdownMenu } from '@/shared/components/DropdownMenu.js';
import { useIssueStore } from '../stores/issueStore.js';
import { useWorkspaceStore } from '../stores/workspaceStore.js';
import styles from './IssueListItem.module.css';

interface IssueListItemProps {
  readonly issue: Issue;
  readonly isActive: boolean;
  readonly isSelected: boolean;
  readonly onClick: () => void;
}

const STATUS_OPTIONS = (['backlog', 'todo', 'in_progress', 'done', 'cancelled'] as const).map(
  (s) => ({
    id: s,
    label: STATUS_LABELS[s],
  }),
);

const PRIORITY_OPTIONS = ([0, 1, 2, 3, 4] as const).map((p) => ({
  id: String(p),
  label: PRIORITY_LABELS[p],
}));

export function IssueListItem({ issue, isActive, isSelected, onClick }: IssueListItemProps) {
  const workspace = useWorkspaceStore((s) => s.workspace);
  const updateIssue = useIssueStore((s) => s.updateIssue);
  const toggleSelect = useIssueStore((s) => s.toggleSelect);

  const handleStatusChange = useCallback(
    (statusId: string) => {
      if (!workspace) return;
      updateIssue(workspace.id, issue.id, { status: statusId as IssueStatus });
    },
    [workspace, issue.id, updateIssue],
  );

  const handlePriorityChange = useCallback(
    (priorityId: string) => {
      if (!workspace) return;
      updateIssue(workspace.id, issue.id, { priority: Number(priorityId) as PriorityLevel });
    },
    [workspace, issue.id, updateIssue],
  );

  const classNames = [styles.item, isActive ? styles.active : '', isSelected ? styles.selected : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classNames} onClick={onClick} role="row" tabIndex={0}>
      <button
        className={styles.checkbox}
        onClick={(e) => {
          e.stopPropagation();
          toggleSelect(issue.id);
        }}
        aria-label={isSelected ? 'Deselect issue' : 'Select issue'}
      >
        <span className={[styles.check, isSelected ? styles.checked : ''].filter(Boolean).join(' ')}>
          {isSelected ? (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
              <path d="M2 5l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
        </span>
      </button>

      <DropdownMenu
        trigger={<PriorityIcon priority={issue.priority} />}
        items={PRIORITY_OPTIONS}
        onSelect={handlePriorityChange}
      />

      <span className={styles.identifier}>{issue.identifier}</span>

      <DropdownMenu
        trigger={<StatusIcon status={issue.status} />}
        items={STATUS_OPTIONS}
        onSelect={handleStatusChange}
      />

      <span className={styles.title}>{issue.title}</span>

      <div className={styles.labels}>
        {issue.labels.map((label) => (
          <span
            key={label.id}
            className={styles.label}
            style={{ '--label-color': label.color } as React.CSSProperties}
          >
            {label.name}
          </span>
        ))}
      </div>
    </div>
  );
}
