import type { Workspace, CreateWorkspaceInput } from '@issue-tracker/shared';
import { api } from '@/lib/api.js';

export const workspaceApi = {
  list() {
    return api.get<{ data: Workspace[] }>('/workspaces');
  },

  getBySlug(slug: string) {
    return api.get<{ data: Workspace }>(`/workspaces/slug/${slug}`);
  },

  create(input: CreateWorkspaceInput) {
    return api.post<{ data: Workspace }>('/workspaces', input);
  },
};
