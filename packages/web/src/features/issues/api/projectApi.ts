import type { Project, CreateProjectInput, UpdateProjectInput } from '@issue-tracker/shared';
import { api } from '@/lib/api.js';

export const projectApi = {
  list(workspaceId: string) {
    return api.get<{ data: Project[] }>(`/workspaces/${workspaceId}/projects`);
  },

  create(workspaceId: string, input: CreateProjectInput) {
    return api.post<{ data: Project }>(`/workspaces/${workspaceId}/projects`, input);
  },

  update(workspaceId: string, projectId: string, input: UpdateProjectInput) {
    return api.patch<{ data: Project }>(
      `/workspaces/${workspaceId}/projects/${projectId}`,
      input,
    );
  },

  delete(workspaceId: string, projectId: string) {
    return api.delete<{ success: boolean }>(`/workspaces/${workspaceId}/projects/${projectId}`);
  },
};
