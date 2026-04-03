import type { Label, CreateLabelInput, UpdateLabelInput } from '@issue-tracker/shared';
import { api } from '@/lib/api.js';

export const labelApi = {
  list(workspaceId: string) {
    return api.get<{ data: Label[] }>(`/workspaces/${workspaceId}/labels`);
  },

  create(workspaceId: string, input: CreateLabelInput) {
    return api.post<{ data: Label }>(`/workspaces/${workspaceId}/labels`, input);
  },

  update(workspaceId: string, labelId: string, input: UpdateLabelInput) {
    return api.patch<{ data: Label }>(`/workspaces/${workspaceId}/labels/${labelId}`, input);
  },

  delete(workspaceId: string, labelId: string) {
    return api.delete<{ success: boolean }>(`/workspaces/${workspaceId}/labels/${labelId}`);
  },
};
