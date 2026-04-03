import { Dialog } from './Dialog.js';
import { Kbd } from './Kbd.js';
import styles from './KeyboardShortcutsDialog.module.css';

interface KeyboardShortcutsDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

const SHORTCUTS = [
  { keys: ['C'], description: 'Create new issue' },
  { keys: ['Cmd', 'K'], description: 'Open command palette' },
  { keys: ['J'], description: 'Move to next issue' },
  { keys: ['K'], description: 'Move to previous issue' },
  { keys: ['Enter'], description: 'Open selected issue' },
  { keys: ['Escape'], description: 'Close panel / blur input' },
  { keys: ['S'], description: 'Cycle status on active issue' },
  { keys: ['P'], description: 'Cycle priority on active issue' },
  { keys: ['L'], description: 'Open labels for active issue' },
  { keys: ['X'], description: 'Toggle select on active issue' },
  { keys: ['F'], description: 'Focus search input' },
  { keys: ['1-5'], description: 'Set status (1=Backlog ... 5=Cancelled)' },
  { keys: ['Cmd', '⌫'], description: 'Delete selected issues' },
  { keys: ['?'], description: 'Show keyboard shortcuts' },
] as const;

export function KeyboardShortcutsDialog({ open, onClose }: KeyboardShortcutsDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title="Keyboard Shortcuts">
      <div className={styles.list}>
        {SHORTCUTS.map((shortcut) => (
          <div key={shortcut.description} className={styles.row}>
            <span className={styles.description}>{shortcut.description}</span>
            <span className={styles.keys}>
              {shortcut.keys.map((key, i) => (
                <span key={key}>
                  {i > 0 ? <span className={styles.separator}>+</span> : null}
                  <Kbd>{key}</Kbd>
                </span>
              ))}
            </span>
          </div>
        ))}
      </div>
    </Dialog>
  );
}
