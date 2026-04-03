import { useEffect, useCallback } from 'react';
import { Button } from '@/shared/components/Button.js';
import { useIssueStore } from '../stores/issueStore.js';
import { useWorkspaceStore } from '../stores/workspaceStore.js';
import { IssueListItem } from './IssueListItem.js';
import styles from './IssueList.module.css';

interface IssueListProps {
  readonly onIssueClick: (issueId: string) => void;
  readonly filterParams?: Record<string, string>;
  readonly workspaceId?: string;
}

export function IssueList({ onIssueClick, filterParams, workspaceId: wsIdProp }: IssueListProps) {
  const workspace = useWorkspaceStore((s) => s.workspace);
  const { issues, loading, loadingMore, hasMore, error, activeIssueId, selectedIds, setActiveIssue } = useIssueStore();
  const fetchIssues = useIssueStore((s) => s.fetchIssues);
  const loadMoreIssues = useIssueStore((s) => s.loadMoreIssues);

  const wsId = wsIdProp ?? workspace?.id;

  useEffect(() => {
    if (!wsId) return;
    fetchIssues(wsId, filterParams);
  }, [wsId, fetchIssues, filterParams]);

  const handleLoadMore = useCallback(() => {
    if (!wsId) return;
    loadMoreIssues(wsId, filterParams);
  }, [wsId, loadMoreIssues, filterParams]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const currentIndex = issues.findIndex((i) => i.id === activeIssueId);

      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIndex = Math.min(currentIndex + 1, issues.length - 1);
        const nextIssue = issues[nextIndex];
        if (nextIssue) setActiveIssue(nextIssue.id);
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIndex = Math.max(currentIndex - 1, 0);
        const prevIssue = issues[prevIndex];
        if (prevIssue) setActiveIssue(prevIssue.id);
      } else if (e.key === 'Enter' && activeIssueId) {
        e.preventDefault();
        onIssueClick(activeIssueId);
      }
    },
    [issues, activeIssueId, setActiveIssue, onIssueClick],
  );

  if (loading && issues.length === 0) {
    return (
      <div className={styles.skeleton}>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className={styles.skeletonRow} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.empty}>
        <p className={styles.errorText}>{error}</p>
      </div>
    );
  }

  if (issues.length === 0) {
    return (
      <div className={styles.empty}>
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="20" stroke="var(--color-border-default)" strokeWidth="2" />
          <path d="M16 24h16M24 16v16" stroke="var(--color-text-tertiary)" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <p className={styles.emptyTitle}>No issues yet</p>
        <p className={styles.emptyDesc}>Create your first issue with <kbd>C</kbd></p>
      </div>
    );
  }

  return (
    <div className={styles.list} role="grid" tabIndex={0} onKeyDown={handleKeyDown}>
      {issues.map((issue) => (
        <IssueListItem
          key={issue.id}
          issue={issue}
          isActive={issue.id === activeIssueId}
          isSelected={selectedIds.includes(issue.id)}
          onClick={() => onIssueClick(issue.id)}
        />
      ))}
      {hasMore ? (
        <div className={styles.loadMore}>
          <Button variant="ghost" size="sm" loading={loadingMore} onClick={handleLoadMore}>
            Load more issues
          </Button>
        </div>
      ) : null}
    </div>
  );
}
