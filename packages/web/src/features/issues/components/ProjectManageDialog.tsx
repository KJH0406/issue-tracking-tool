import { useState, useCallback } from 'react';
import { Dialog } from '@/shared/components/Dialog.js';
import { Input } from '@/shared/components/Input.js';
import { Button } from '@/shared/components/Button.js';
import { useWorkspaceStore } from '../stores/workspaceStore.js';
import { projectApi } from '../api/projectApi.js';
import styles from './ManageDialog.module.css';

interface ProjectManageDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function ProjectManageDialog({ open, onClose }: ProjectManageDialogProps) {
  const workspace = useWorkspaceStore((s) => s.workspace);
  const projects = useWorkspaceStore((s) => s.projects);
  const loadProjects = useWorkspaceStore((s) => s.loadProjects);

  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');

  const handleCreate = useCallback(async () => {
    if (!workspace || !name.trim() || !identifier.trim()) {
      setError('Name and identifier are required');
      return;
    }
    try {
      await projectApi.create(workspace.id, {
        name: name.trim(),
        identifier: identifier.trim().toUpperCase(),
      });
      setName('');
      setIdentifier('');
      setError('');
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project');
    }
  }, [workspace, name, identifier, loadProjects]);

  const handleDelete = useCallback(
    async (projectId: string) => {
      if (!workspace) return;
      await projectApi.delete(workspace.id, projectId);
      await loadProjects();
    },
    [workspace, loadProjects],
  );

  return (
    <Dialog open={open} onClose={onClose} title="Manage Projects">
      <div className={styles.content}>
        <div className={styles.createForm}>
          <Input placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input
            placeholder="Identifier (e.g. ENG)"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value.toUpperCase())}
            error={error || undefined}
          />
          <Button variant="primary" size="sm" onClick={handleCreate}>
            Add Project
          </Button>
        </div>

        <div className={styles.list}>
          {projects.map((project) => (
            <div key={project.id} className={styles.item}>
              <span className={styles.itemIcon}>{project.identifier.charAt(0)}</span>
              <span className={styles.itemName}>
                {project.name}
                <span className={styles.itemMeta}>{project.identifier}</span>
              </span>
              <button className={styles.deleteBtn} onClick={() => handleDelete(project.id)} aria-label={`Delete ${project.name}`}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M4 4l6 6M10 4l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      </div>
    </Dialog>
  );
}
