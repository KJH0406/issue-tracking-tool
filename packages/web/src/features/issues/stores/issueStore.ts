import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Issue, CreateIssueInput, UpdateIssueInput } from '@issue-tracker/shared';
import { issueApi } from '../api/issueApi.js';

interface IssueState {
  issues: Issue[];
  total: number;
  hasMore: boolean;
  nextCursor: string | null;
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  selectedIds: string[];
  activeIssueId: string | null;
}

interface IssueActions {
  fetchIssues: (workspaceId: string, params?: Record<string, string>) => Promise<void>;
  loadMoreIssues: (workspaceId: string, params?: Record<string, string>) => Promise<void>;
  createIssue: (workspaceId: string, input: CreateIssueInput) => Promise<Issue>;
  updateIssue: (workspaceId: string, issueId: string, input: UpdateIssueInput) => Promise<void>;
  deleteIssue: (workspaceId: string, issueId: string) => Promise<void>;
  bulkUpdateIssues: (workspaceId: string, update: Partial<Pick<Issue, 'status' | 'priority'>>) => Promise<void>;
  bulkDeleteIssues: (workspaceId: string) => Promise<void>;
  toggleSelect: (issueId: string) => void;
  clearSelection: () => void;
  setActiveIssue: (issueId: string | null) => void;
}

export const useIssueStore = create<IssueState & IssueActions>()(
  immer((set, get) => ({
    issues: [],
    total: 0,
    hasMore: false,
    nextCursor: null,
    loading: false,
    loadingMore: false,
    error: null,
    selectedIds: [],
    activeIssueId: null,

    async fetchIssues(workspaceId, params) {
      set((state) => {
        state.loading = true;
        state.error = null;
      });
      try {
        const result = await issueApi.list(workspaceId, params);
        set((state) => {
          state.issues = [...result.data];
          state.total = result.total;
          state.hasMore = result.hasMore;
          state.nextCursor = result.nextCursor;
          state.loading = false;
        });
      } catch (err) {
        set((state) => {
          state.error = err instanceof Error ? err.message : 'Failed to fetch issues';
          state.loading = false;
        });
      }
    },

    async loadMoreIssues(workspaceId, params) {
      const { nextCursor, hasMore, loadingMore } = get();
      if (!hasMore || !nextCursor || loadingMore) return;

      set((state) => {
        state.loadingMore = true;
      });
      try {
        const result = await issueApi.list(workspaceId, {
          ...params,
          cursor: nextCursor,
        });
        set((state) => {
          state.issues = [...state.issues, ...result.data];
          state.hasMore = result.hasMore;
          state.nextCursor = result.nextCursor;
          state.loadingMore = false;
        });
      } catch {
        set((state) => {
          state.loadingMore = false;
        });
      }
    },

    async createIssue(workspaceId, input) {
      const { data: issue } = await issueApi.create(workspaceId, input);
      set((state) => {
        state.issues = [issue, ...state.issues];
        state.total += 1;
      });
      return issue;
    },

    async updateIssue(workspaceId, issueId, input) {
      const previousIssues = get().issues;
      set((state) => {
        const idx = state.issues.findIndex((i) => i.id === issueId);
        if (idx !== -1) {
          state.issues[idx] = { ...state.issues[idx]!, ...input } as Issue;
        }
      });

      try {
        const { data: updated } = await issueApi.update(workspaceId, issueId, input);
        set((state) => {
          const idx = state.issues.findIndex((i) => i.id === issueId);
          if (idx !== -1) {
            state.issues[idx] = updated;
          }
        });
      } catch {
        set((state) => {
          state.issues = previousIssues;
        });
      }
    },

    async deleteIssue(workspaceId, issueId) {
      const previousIssues = get().issues;
      set((state) => {
        state.issues = state.issues.filter((i) => i.id !== issueId);
        state.total -= 1;
        state.selectedIds = state.selectedIds.filter((id) => id !== issueId);
      });

      try {
        await issueApi.delete(workspaceId, issueId);
      } catch {
        set((state) => {
          state.issues = previousIssues;
        });
      }
    },

    async bulkUpdateIssues(workspaceId, update) {
      const { selectedIds, issues } = get();
      if (selectedIds.length === 0) return;

      const previousIssues = [...issues];
      set((state) => {
        for (const id of selectedIds) {
          const idx = state.issues.findIndex((i) => i.id === id);
          if (idx !== -1) {
            state.issues[idx] = { ...state.issues[idx]!, ...update } as Issue;
          }
        }
      });

      try {
        await issueApi.bulkUpdate(workspaceId, selectedIds, update);
      } catch {
        set((state) => {
          state.issues = previousIssues;
        });
      }
    },

    async bulkDeleteIssues(workspaceId) {
      const { selectedIds } = get();
      if (selectedIds.length === 0) return;

      const previousIssues = get().issues;
      const count = selectedIds.length;
      set((state) => {
        state.issues = state.issues.filter((i) => !selectedIds.includes(i.id));
        state.total -= count;
        state.selectedIds = [];
      });

      try {
        for (const id of selectedIds) {
          await issueApi.delete(workspaceId, id);
        }
      } catch {
        set((state) => {
          state.issues = previousIssues;
        });
      }
    },

    toggleSelect(issueId) {
      set((state) => {
        const idx = state.selectedIds.indexOf(issueId);
        if (idx !== -1) {
          state.selectedIds.splice(idx, 1);
        } else {
          state.selectedIds.push(issueId);
        }
      });
    },

    clearSelection() {
      set((state) => {
        state.selectedIds = [];
      });
    },

    setActiveIssue(issueId) {
      set((state) => {
        state.activeIssueId = issueId;
      });
    },
  })),
);
