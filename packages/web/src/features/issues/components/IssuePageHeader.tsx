import { useState, useEffect, type RefObject } from 'react';
import { PRIORITY_LABELS, PRIORITY_LEVELS } from '@issue-tracker/shared';
import { Button } from '@/shared/components/Button.js';
import { useWorkspaceStore } from '../stores/workspaceStore.js';
import { useIssueStore } from '../stores/issueStore.js';
import styles from './IssuePageHeader.module.css';

interface IssuePageHeaderProps {
  readonly onCreateClick: () => void;
  readonly filterParams: Record<string, string>;
  readonly onFilterChange: (params: Record<string, string>) => void;
  readonly searchInputRef?: RefObject<HTMLInputElement | null>;
}

function updateParam(params: Record<string, string>, key: string, value: string): Record<string, string> {
  const next = { ...params };
  if (value) {
    next[key] = value;
  } else {
    delete next[key];
  }
  return next;
}

export function IssuePageHeader({ onCreateClick, filterParams, onFilterChange, searchInputRef }: IssuePageHeaderProps) {
  const projects = useWorkspaceStore((s) => s.projects);
  const labels = useWorkspaceStore((s) => s.labels);
  const total = useIssueStore((s) => s.total);

  const [searchInput, setSearchInput] = useState(filterParams.search ?? '');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      const current = filterParams.search ?? '';
      if (searchInput !== current) {
        onFilterChange(updateParam(filterParams, 'search', searchInput));
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Sync search input when filterParams change externally (e.g. URL or palette)
  useEffect(() => {
    setSearchInput(filterParams.search ?? '');
  }, [filterParams.search]);

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <h1 className={styles.title}>Issues</h1>
        <span className={styles.count}>{total}</span>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchWrapper}>
          <svg className={styles.searchIcon} width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            ref={searchInputRef}
            className={styles.searchInput}
            placeholder="Search issues..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <select
          className={styles.filter}
          value={filterParams.status ?? ''}
          onChange={(e) => onFilterChange(updateParam(filterParams, 'status', e.target.value))}
        >
          <option value="">All statuses</option>
          <option value="backlog">Backlog</option>
          <option value="todo">Todo</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select
          className={styles.filter}
          value={filterParams.priority ?? ''}
          onChange={(e) => onFilterChange(updateParam(filterParams, 'priority', e.target.value))}
        >
          <option value="">All priorities</option>
          {PRIORITY_LEVELS.map((p) => (
            <option key={p} value={String(p)}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>

        <select
          className={styles.filter}
          value={filterParams.projectId ?? ''}
          onChange={(e) => onFilterChange(updateParam(filterParams, 'projectId', e.target.value))}
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.identifier}
            </option>
          ))}
        </select>

        <select
          className={styles.filter}
          value={filterParams.labelIds ?? ''}
          onChange={(e) => onFilterChange(updateParam(filterParams, 'labelIds', e.target.value))}
        >
          <option value="">All labels</option>
          {labels.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>

        <select
          className={styles.filter}
          value={`${filterParams.sort ?? 'createdAt'},${filterParams.order ?? 'desc'}`}
          onChange={(e) => {
            const [sort, order] = e.target.value.split(',') as [string, string];
            onFilterChange({ ...filterParams, sort, order });
          }}
        >
          <option value="createdAt,desc">Newest first</option>
          <option value="createdAt,asc">Oldest first</option>
          <option value="priority,asc">Priority (high first)</option>
          <option value="priority,desc">Priority (low first)</option>
          <option value="updatedAt,desc">Recently updated</option>
          <option value="title,asc">Title A-Z</option>
          <option value="title,desc">Title Z-A</option>
        </select>
      </div>

      <div className={styles.right}>
        <Button variant="primary" size="sm" onClick={onCreateClick}>
          New Issue
        </Button>
      </div>
    </header>
  );
}
