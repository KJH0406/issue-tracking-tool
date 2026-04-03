import { useState, useCallback } from 'react';
import type { IssueStatus, PriorityLevel } from '@issue-tracker/shared';
import { STATUS_LABELS, PRIORITY_LABELS, ISSUE_STATUSES, PRIORITY_LEVELS } from '@issue-tracker/shared';
import { Dialog } from '@/shared/components/Dialog.js';
import { Input } from '@/shared/components/Input.js';
import { Button } from '@/shared/components/Button.js';
import { useIssueStore } from '../stores/issueStore.js';
import { useWorkspaceStore } from '../stores/workspaceStore.js';
import styles from './IssueCreateDialog.module.css';

interface IssueCreateDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function IssueCreateDialog({ open, onClose }: IssueCreateDialogProps) {
  const workspace = useWorkspaceStore((s) => s.workspace);
  const projects = useWorkspaceStore((s) => s.projects);
  const createIssue = useIssueStore((s) => s.createIssue);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<IssueStatus>('backlog');
  const [priority, setPriority] = useState<PriorityLevel>(0);
  const [projectId, setProjectId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const resetForm = useCallback(() => {
    setTitle('');
    setDescription('');
    setStatus('backlog');
    setPriority(0);
    setProjectId('');
    setError('');
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!workspace) return;

      const selectedProjectId = projectId || projects[0]?.id;
      if (!selectedProjectId) {
        setError('No project available. Create a project first.');
        return;
      }
      if (!title.trim()) {
        setError('Title is required.');
        return;
      }

      setSubmitting(true);
      try {
        await createIssue(workspace.id, {
          title: title.trim(),
          description: description.trim() || undefined,
          status,
          priority,
          projectId: selectedProjectId,
        });
        resetForm();
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create issue');
      } finally {
        setSubmitting(false);
      }
    },
    [workspace, projects, title, description, status, priority, projectId, createIssue, resetForm, onClose],
  );

  return (
    <Dialog open={open} onClose={onClose} title="New Issue">
      <form className={styles.form} onSubmit={handleSubmit}>
        <Input
          placeholder="Issue title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
          error={error && !title.trim() ? error : undefined}
        />

        <textarea
          className={styles.textarea}
          placeholder="Add description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />

        <div className={styles.fields}>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Status</label>
            <select
              className={styles.select}
              value={status}
              onChange={(e) => setStatus(e.target.value as IssueStatus)}
            >
              {ISSUE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Priority</label>
            <select
              className={styles.select}
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value) as PriorityLevel)}
            >
              {PRIORITY_LEVELS.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Project</label>
            <select
              className={styles.select}
              value={projectId || (projects[0]?.id ?? '')}
              onChange={(e) => setProjectId(e.target.value)}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.identifier} - {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && title.trim() ? <p className={styles.error}>{error}</p> : null}

        <div className={styles.actions}>
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" loading={submitting}>
            Create Issue
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
