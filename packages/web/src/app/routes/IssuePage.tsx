import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router';
import type { IssueStatus } from '@issue-tracker/shared';
import { ISSUE_STATUSES } from '@issue-tracker/shared';
import { AppLayout } from '@/shared/layouts/AppLayout.js';
import { IssueList } from '@/features/issues/components/IssueList.js';
import { IssueDetail } from '@/features/issues/components/IssueDetail.js';
import { IssueCreateDialog } from '@/features/issues/components/IssueCreateDialog.js';
import { IssuePageHeader } from '@/features/issues/components/IssuePageHeader.js';
import { BulkActionBar } from '@/features/issues/components/BulkActionBar.js';
import { CommandPalette } from '@/shared/components/CommandPalette.js';
import { KeyboardShortcutsDialog } from '@/shared/components/KeyboardShortcutsDialog.js';
import { useWorkspaceStore } from '@/features/issues/stores/workspaceStore.js';
import { useIssueStore } from '@/features/issues/stores/issueStore.js';
import styles from './IssuePage.module.css';

const FILTER_KEYS = ['status', 'priority', 'projectId', 'labelIds', 'search', 'sort', 'order'];

function searchParamsToFilter(sp: URLSearchParams): Record<string, string> {
  const result: Record<string, string> = {};
  for (const key of FILTER_KEYS) {
    const val = sp.get(key);
    if (val) result[key] = val;
  }
  return result;
}

function filterToSearchParams(params: Record<string, string>): URLSearchParams {
  const sp = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const val = params[key];
    if (val) sp.set(key, val);
  }
  return sp;
}

const STATUS_BY_NUMBER: Record<string, IssueStatus> = {
  '1': 'backlog',
  '2': 'todo',
  '3': 'in_progress',
  '4': 'done',
  '5': 'cancelled',
};

export function IssuePage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const loadWorkspace = useWorkspaceStore((s) => s.loadWorkspace);
  const workspace = useWorkspaceStore((s) => s.workspace);
  const issues = useIssueStore((s) => s.issues);
  const activeIssueId = useIssueStore((s) => s.activeIssueId);
  const selectedIds = useIssueStore((s) => s.selectedIds);
  const updateIssue = useIssueStore((s) => s.updateIssue);
  const toggleSelect = useIssueStore((s) => s.toggleSelect);
  const bulkDeleteIssues = useIssueStore((s) => s.bulkDeleteIssues);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const filterParams = useMemo(() => searchParamsToFilter(searchParams), [searchParams]);

  const setFilterParams = useCallback(
    (params: Record<string, string>) => {
      setSearchParams(filterToSearchParams(params), { replace: true });
    },
    [setSearchParams],
  );

  useEffect(() => {
    if (slug) loadWorkspace(slug);
  }, [slug, loadWorkspace]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Allow Escape from inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        if (e.key === 'Escape') {
          (e.target as HTMLElement).blur();
        }
        return;
      }

      // Cmd+K: Command palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setPaletteOpen(true);
        return;
      }

      // Cmd+Backspace: Delete selected issues
      if ((e.metaKey || e.ctrlKey) && e.key === 'Backspace') {
        e.preventDefault();
        if (workspace && selectedIds.length > 0) {
          bulkDeleteIssues(workspace.id);
        }
        return;
      }

      const activeIssue = activeIssueId ? issues.find((i) => i.id === activeIssueId) : null;

      switch (e.key) {
        case 'c':
          e.preventDefault();
          setCreateOpen(true);
          break;
        case 'Escape':
          setSelectedIssueId(null);
          break;
        case '?':
          e.preventDefault();
          setShortcutsOpen(true);
          break;
        case 'f':
          e.preventDefault();
          searchInputRef.current?.focus();
          break;
        case 'x':
          e.preventDefault();
          if (activeIssueId) toggleSelect(activeIssueId);
          break;
        case 's': {
          // Cycle status on active issue
          e.preventDefault();
          if (!workspace || !activeIssue) break;
          const currentIdx = ISSUE_STATUSES.indexOf(activeIssue.status);
          const nextStatus = ISSUE_STATUSES[(currentIdx + 1) % ISSUE_STATUSES.length]!;
          updateIssue(workspace.id, activeIssue.id, { status: nextStatus });
          break;
        }
        case 'p': {
          // Cycle priority on active issue (0→1→2→3→4→0)
          e.preventDefault();
          if (!workspace || !activeIssue) break;
          const nextPriority = ((activeIssue.priority + 1) % 5) as 0 | 1 | 2 | 3 | 4;
          updateIssue(workspace.id, activeIssue.id, { priority: nextPriority });
          break;
        }
        case 'l':
          // Open issue detail to edit labels
          e.preventDefault();
          if (activeIssueId) setSelectedIssueId(activeIssueId);
          break;
        case '1':
        case '2':
        case '3':
        case '4':
        case '5': {
          e.preventDefault();
          if (!workspace || !activeIssue) break;
          const status = STATUS_BY_NUMBER[e.key];
          if (status) updateIssue(workspace.id, activeIssue.id, { status });
          break;
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [workspace, issues, activeIssueId, selectedIds, updateIssue, toggleSelect, bulkDeleteIssues]);

  const handleIssueClick = useCallback((issueId: string) => {
    setSelectedIssueId(issueId);
  }, []);

  const commandItems = useMemo(
    () => [
      { id: 'new-issue', label: 'Create new issue', section: 'Actions', shortcut: 'C', onSelect: () => setCreateOpen(true) },
      { id: 'shortcuts', label: 'Keyboard shortcuts', section: 'Actions', shortcut: '?', onSelect: () => setShortcutsOpen(true) },
      { id: 'filter-backlog', label: 'Filter: Backlog', section: 'Filters', onSelect: () => setFilterParams({ status: 'backlog' }) },
      { id: 'filter-todo', label: 'Filter: Todo', section: 'Filters', onSelect: () => setFilterParams({ status: 'todo' }) },
      { id: 'filter-in-progress', label: 'Filter: In Progress', section: 'Filters', onSelect: () => setFilterParams({ status: 'in_progress' }) },
      { id: 'filter-done', label: 'Filter: Done', section: 'Filters', onSelect: () => setFilterParams({ status: 'done' }) },
      { id: 'filter-clear', label: 'Clear all filters', section: 'Filters', onSelect: () => setFilterParams({}) },
      ...issues.map((issue) => ({
        id: `issue-${issue.id}`,
        label: `${issue.identifier}: ${issue.title}`,
        section: 'Issues',
        onSelect: () => setSelectedIssueId(issue.id),
      })),
    ],
    [issues, setFilterParams],
  );

  if (!workspace) {
    return (
      <AppLayout>
        <div className={styles.loading}>Loading workspace...</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className={styles.page}>
        <IssuePageHeader
          onCreateClick={() => setCreateOpen(true)}
          filterParams={filterParams}
          onFilterChange={setFilterParams}
          searchInputRef={searchInputRef}
        />

        {selectedIds.length > 0 ? (
          <BulkActionBar workspaceId={workspace.id} />
        ) : null}

        <div className={styles.content}>
          <div className={selectedIssueId ? styles.listNarrow : styles.listFull}>
            <IssueList
              onIssueClick={handleIssueClick}
              filterParams={filterParams}
              workspaceId={workspace.id}
            />
          </div>

          {selectedIssueId ? (
            <div className={styles.detail}>
              <IssueDetail
                issueId={selectedIssueId}
                onClose={() => setSelectedIssueId(null)}
              />
            </div>
          ) : null}
        </div>
      </div>

      <IssueCreateDialog open={createOpen} onClose={() => setCreateOpen(false)} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} items={commandItems} />
      <KeyboardShortcutsDialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </AppLayout>
  );
}
