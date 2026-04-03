import type {
  Issue,
  CreateIssueInput,
  UpdateIssueInput,
  PaginatedResponse,
} from '@issue-tracker/shared';
import { api } from '@/lib/api.js';

function wsPath(workspaceId: string) {
  return `/workspaces/${workspaceId}`;
}

export const issueApi = {
  list(workspaceId: string, params?: Record<string, string>) {
    const query = params ? `?${new URLSearchParams(params).toString()}` : '';
    return api.get<PaginatedResponse<Issue>>(`${wsPath(workspaceId)}/issues${query}`);
  },

  get(workspaceId: string, issueId: string) {
    return api.get<{ data: Issue }>(`${wsPath(workspaceId)}/issues/${issueId}`);
  },

  create(workspaceId: string, input: CreateIssueInput) {
    return api.post<{ data: Issue }>(`${wsPath(workspaceId)}/issues`, input);
  },

  update(workspaceId: string, issueId: string, input: UpdateIssueInput) {
    return api.patch<{ data: Issue }>(`${wsPath(workspaceId)}/issues/${issueId}`, input);
  },

  delete(workspaceId: string, issueId: string) {
    return api.delete<{ success: boolean }>(`${wsPath(workspaceId)}/issues/${issueId}`);
  },

  bulkUpdate(workspaceId: string, ids: readonly string[], update: Partial<UpdateIssueInput>) {
    return api.patch<{ success: boolean }>(`${wsPath(workspaceId)}/issues`, { ids, update });
  },
};
