import { useState, useCallback } from 'react';
import { Dialog } from '@/shared/components/Dialog.js';
import { Input } from '@/shared/components/Input.js';
import { Button } from '@/shared/components/Button.js';
import { useWorkspaceStore } from '../stores/workspaceStore.js';
import { labelApi } from '../api/labelApi.js';
import styles from './ManageDialog.module.css';

interface LabelManageDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

const DEFAULT_COLORS = ['#e5484d', '#5e6ad2', '#4cb782', '#f2c94c', '#fc7840', '#9333ea', '#06b6d4', '#8b5cf6'];

export function LabelManageDialog({ open, onClose }: LabelManageDialogProps) {
  const workspace = useWorkspaceStore((s) => s.workspace);
  const labels = useWorkspaceStore((s) => s.labels);
  const loadLabels = useWorkspaceStore((s) => s.loadLabels);

  const [name, setName] = useState('');
  const [color, setColor] = useState(DEFAULT_COLORS[0]!);
  const [error, setError] = useState('');

  const handleCreate = useCallback(async () => {
    if (!workspace || !name.trim()) {
      setError('Name is required');
      return;
    }
    try {
      await labelApi.create(workspace.id, { name: name.trim(), color });
      setName('');
      setError('');
      await loadLabels();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create label');
    }
  }, [workspace, name, color, loadLabels]);

  const handleDelete = useCallback(
    async (labelId: string) => {
      if (!workspace) return;
      await labelApi.delete(workspace.id, labelId);
      await loadLabels();
    },
    [workspace, loadLabels],
  );

  return (
    <Dialog open={open} onClose={onClose} title="Manage Labels">
      <div className={styles.content}>
        <div className={styles.createForm}>
          <Input placeholder="Label name" value={name} onChange={(e) => setName(e.target.value)} error={error || undefined} />
          <div className={styles.colorPicker}>
            {DEFAULT_COLORS.map((c) => (
              <button
                key={c}
                className={[styles.colorSwatch, c === color ? styles.colorSwatchActive : ''].filter(Boolean).join(' ')}
                style={{ backgroundColor: c }}
                onClick={() => setColor(c)}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
          <Button variant="primary" size="sm" onClick={handleCreate}>
            Add Label
          </Button>
        </div>

        <div className={styles.list}>
          {labels.map((label) => (
            <div key={label.id} className={styles.item}>
              <span className={styles.labelDot} style={{ backgroundColor: label.color }} />
              <span className={styles.itemName}>{label.name}</span>
              <button className={styles.deleteBtn} onClick={() => handleDelete(label.id)} aria-label={`Delete ${label.name}`}>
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
