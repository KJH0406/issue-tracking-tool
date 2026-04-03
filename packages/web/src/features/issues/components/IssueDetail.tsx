import { useState, useCallback } from 'react';
import type { IssueStatus, PriorityLevel } from '@issue-tracker/shared';
import { STATUS_LABELS, PRIORITY_LABELS, ISSUE_STATUSES, PRIORITY_LEVELS } from '@issue-tracker/shared';
import { StatusIcon } from '@/shared/components/StatusIcon.js';
import { PriorityIcon } from '@/shared/components/PriorityIcon.js';
import { Button } from '@/shared/components/Button.js';
import { Dialog } from '@/shared/components/Dialog.js';
import { useIssueStore } from '../stores/issueStore.js';
import { useWorkspaceStore } from '../stores/workspaceStore.js';
import styles from './IssueDetail.module.css';

interface IssueDetailProps {
  readonly issueId: string;
  readonly onClose: () => void;
}

export function IssueDetail({ issueId, onClose }: IssueDetailProps) {
  const workspace = useWorkspaceStore((s) => s.workspace);
  const projects = useWorkspaceStore((s) => s.projects);
  const allLabels = useWorkspaceStore((s) => s.labels);
  const issue = useIssueStore((s) => s.issues.find((i) => i.id === issueId));
  const updateIssue = useIssueStore((s) => s.updateIssue);
  const deleteIssue = useIssueStore((s) => s.deleteIssue);

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(issue?.title ?? '');
  const [editingDesc, setEditingDesc] = useState(false);
  const [descValue, setDescValue] = useState(issue?.description ?? '');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [labelPickerOpen, setLabelPickerOpen] = useState(false);

  const handleTitleSave = useCallback(() => {
    if (!workspace || !issue || !titleValue.trim()) return;
    updateIssue(workspace.id, issue.id, { title: titleValue.trim() });
    setEditingTitle(false);
  }, [workspace, issue, titleValue, updateIssue]);

  const handleDescSave = useCallback(() => {
    if (!workspace || !issue) return;
    updateIssue(workspace.id, issue.id, { description: descValue.trim() || null });
    setEditingDesc(false);
  }, [workspace, issue, descValue, updateIssue]);

  const handleDelete = useCallback(async () => {
    if (!workspace || !issue) return;
    const wsId = workspace.id;
    const issId = issue.id;
    setDeleteConfirmOpen(false);
    await deleteIssue(wsId, issId);
    onClose();
  }, [workspace, issue, deleteIssue, onClose]);

  const handleLabelToggle = useCallback(
    (labelId: string) => {
      if (!workspace || !issue) return;
      const currentIds = issue.labels.map((l) => l.id);
      const newIds = currentIds.includes(labelId)
        ? currentIds.filter((id) => id !== labelId)
        : [...currentIds, labelId];
      updateIssue(workspace.id, issue.id, { labelIds: newIds });
    },
    [workspace, issue, updateIssue],
  );

  if (!issue) {
    return (
      <div className={styles.panel}>
        <p className={styles.notFound}>Issue not found</p>
      </div>
    );
  }

  const project = projects.find((p) => p.id === issue.projectId);
  const issueLabelIds = new Set(issue.labels.map((l) => l.id));

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <span className={styles.identifier}>{issue.identifier}</span>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close detail">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      <div className={styles.body}>
        {editingTitle ? (
          <input
            className={styles.titleInput}
            value={titleValue}
            onChange={(e) => setTitleValue(e.target.value)}
            onBlur={handleTitleSave}
            onKeyDown={(e) => e.key === 'Enter' && handleTitleSave()}
            autoFocus
          />
        ) : (
          <h1
            className={styles.title}
            onClick={() => {
              setTitleValue(issue.title);
              setEditingTitle(true);
            }}
          >
            {issue.title}
          </h1>
        )}

        {editingDesc ? (
          <textarea
            className={styles.descInput}
            value={descValue}
            onChange={(e) => setDescValue(e.target.value)}
            onBlur={handleDescSave}
            rows={6}
            autoFocus
            placeholder="Add description..."
          />
        ) : (
          <p
            className={styles.description}
            onClick={() => {
              setDescValue(issue.description ?? '');
              setEditingDesc(true);
            }}
          >
            {issue.description || 'Add description...'}
          </p>
        )}
      </div>

      <aside className={styles.sidebar}>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>Status</span>
          <select
            className={styles.metaSelect}
            value={issue.status}
            onChange={(e) =>
              workspace && updateIssue(workspace.id, issue.id, { status: e.target.value as IssueStatus })
            }
          >
            {ISSUE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          <StatusIcon status={issue.status} />
        </div>

        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>Priority</span>
          <select
            className={styles.metaSelect}
            value={issue.priority}
            onChange={(e) =>
              workspace && updateIssue(workspace.id, issue.id, { priority: Number(e.target.value) as PriorityLevel })
            }
          >
            {PRIORITY_LEVELS.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </option>
            ))}
          </select>
          <PriorityIcon priority={issue.priority} />
        </div>

        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>Project</span>
          <span className={styles.metaValue}>{project?.name ?? 'Unknown'}</span>
        </div>

        <div className={styles.metaItem}>
          <div className={styles.labelHeader}>
            <span className={styles.metaLabel}>Labels</span>
            <button className={styles.labelEditBtn} onClick={() => setLabelPickerOpen((v) => !v)} aria-label="Edit labels">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M6 2v8M2 6h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          {labelPickerOpen ? (
            <div className={styles.labelPicker}>
              {allLabels.map((label) => (
                <button
                  key={label.id}
                  className={[styles.labelOption, issueLabelIds.has(label.id) ? styles.labelOptionActive : ''].filter(Boolean).join(' ')}
                  onClick={() => handleLabelToggle(label.id)}
                >
                  <span className={styles.labelDot} style={{ backgroundColor: label.color }} />
                  <span>{label.name}</span>
                  {issueLabelIds.has(label.id) ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className={styles.labelCheck} aria-hidden="true">
                      <path d="M3 6l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : null}
                </button>
              ))}
            </div>
          ) : (
            <div className={styles.labelList}>
              {issue.labels.length > 0
                ? issue.labels.map((l) => (
                    <span
                      key={l.id}
                      className={styles.labelTag}
                      style={{ '--label-color': l.color } as React.CSSProperties}
                    >
                      {l.name}
                    </span>
                  ))
                : <span className={styles.metaValue}>None</span>}
            </div>
          )}
        </div>

        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>Created</span>
          <span className={styles.metaValue}>
            {new Date(issue.createdAt).toLocaleDateString()}
          </span>
        </div>

        <div className={styles.dangerZone}>
          <Button variant="danger" size="sm" onClick={() => setDeleteConfirmOpen(true)}>
            Delete Issue
          </Button>
        </div>
      </aside>

      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)} title="Delete Issue">
        <div className={styles.confirmContent}>
          <p className={styles.confirmText}>
            Are you sure you want to delete <strong>{issue.identifier}</strong>? This action cannot be undone.
          </p>
          <div className={styles.confirmActions}>
            <Button variant="ghost" onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
