import { useCallback } from 'react';
import type { IssueStatus, PriorityLevel } from '@issue-tracker/shared';
import { STATUS_LABELS, PRIORITY_LABELS, ISSUE_STATUSES, PRIORITY_LEVELS } from '@issue-tracker/shared';
import { Button } from '@/shared/components/Button.js';
import { useIssueStore } from '../stores/issueStore.js';
import styles from './BulkActionBar.module.css';

interface BulkActionBarProps {
  readonly workspaceId: string;
}

export function BulkActionBar({ workspaceId }: BulkActionBarProps) {
  const selectedIds = useIssueStore((s) => s.selectedIds);
  const clearSelection = useIssueStore((s) => s.clearSelection);
  const bulkUpdate = useIssueStore((s) => s.bulkUpdateIssues);
  const bulkDelete = useIssueStore((s) => s.bulkDeleteIssues);

  const handleStatusChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      if (e.target.value) {
        bulkUpdate(workspaceId, { status: e.target.value as IssueStatus });
      }
      e.target.value = '';
    },
    [workspaceId, bulkUpdate],
  );

  const handlePriorityChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      if (e.target.value) {
        bulkUpdate(workspaceId, { priority: Number(e.target.value) as PriorityLevel });
      }
      e.target.value = '';
    },
    [workspaceId, bulkUpdate],
  );

  const handleDelete = useCallback(() => {
    bulkDelete(workspaceId);
  }, [workspaceId, bulkDelete]);

  return (
    <div className={styles.bar}>
      <span className={styles.count}>{selectedIds.length} selected</span>

      <select className={styles.action} onChange={handleStatusChange} defaultValue="">
        <option value="" disabled>Set status...</option>
        {ISSUE_STATUSES.map((s) => (
          <option key={s} value={s}>{STATUS_LABELS[s]}</option>
        ))}
      </select>

      <select className={styles.action} onChange={handlePriorityChange} defaultValue="">
        <option value="" disabled>Set priority...</option>
        {PRIORITY_LEVELS.map((p) => (
          <option key={p} value={String(p)}>{PRIORITY_LABELS[p]}</option>
        ))}
      </select>

      <Button variant="danger" size="sm" onClick={handleDelete}>
        Delete
      </Button>

      <Button variant="ghost" size="sm" onClick={clearSelection}>
        Clear
      </Button>
    </div>
  );
}
