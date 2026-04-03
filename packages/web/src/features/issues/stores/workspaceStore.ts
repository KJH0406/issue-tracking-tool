import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Workspace, Project, Label } from '@issue-tracker/shared';
import { workspaceApi } from '../api/workspaceApi.js';
import { projectApi } from '../api/projectApi.js';
import { labelApi } from '../api/labelApi.js';

interface WorkspaceState {
  workspace: Workspace | null;
  projects: Project[];
  labels: Label[];
  loading: boolean;
}

interface WorkspaceActions {
  loadWorkspace: (slug: string) => Promise<void>;
  loadProjects: () => Promise<void>;
  loadLabels: () => Promise<void>;
}

export const useWorkspaceStore = create<WorkspaceState & WorkspaceActions>()(
  immer((set, get) => ({
    workspace: null,
    projects: [],
    labels: [],
    loading: false,

    async loadWorkspace(slug) {
      set((state) => {
        state.loading = true;
      });
      try {
        const { data } = await workspaceApi.getBySlug(slug);
        set((state) => {
          state.workspace = data;
          state.loading = false;
        });
        // Load projects and labels after workspace
        await Promise.all([get().loadProjects(), get().loadLabels()]);
      } catch {
        set((state) => {
          state.loading = false;
        });
      }
    },

    async loadProjects() {
      const ws = get().workspace;
      if (!ws) return;
      const { data } = await projectApi.list(ws.id);
      set((state) => {
        state.projects = data;
      });
    },

    async loadLabels() {
      const ws = get().workspace;
      if (!ws) return;
      const { data } = await labelApi.list(ws.id);
      set((state) => {
        state.labels = data;
      });
    },
  })),
);
