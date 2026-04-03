import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Kbd } from './Kbd.js';
import styles from './CommandPalette.module.css';

interface CommandItem {
  readonly id: string;
  readonly label: string;
  readonly section: string;
  readonly shortcut?: string;
  readonly onSelect: () => void;
}

interface CommandPaletteProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly items: readonly CommandItem[];
}

export function CommandPalette({ open, onClose, items }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const filtered = useMemo(() => {
    if (!query) return items;
    const lower = query.toLowerCase();
    return items.filter((item) => item.label.toLowerCase().includes(lower));
  }, [items, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of filtered) {
      const group = map.get(item.section) ?? [];
      group.push(item);
      map.set(item.section, group);
    }
    return map;
  }, [filtered]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  const handleSelect = useCallback(
    (index: number) => {
      const item = filtered[index];
      if (item) {
        item.onSelect();
        onClose();
      }
    },
    [filtered, onClose],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setActiveIndex((prev) => (prev + 1) % filtered.length);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
          break;
        case 'Enter':
          e.preventDefault();
          handleSelect(activeIndex);
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    },
    [filtered.length, activeIndex, handleSelect, onClose],
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDialogElement>) => {
      if (e.target === dialogRef.current) onClose();
    },
    [onClose],
  );

  let flatIndex = 0;

  return (
    <dialog ref={dialogRef} className={styles.dialog} onClick={handleClick} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className={styles.content} onKeyDown={handleKeyDown}>
        <div className={styles.inputWrapper}>
          <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            className={styles.input}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Type a command or search..."
          />
        </div>

        <div className={styles.results}>
          {filtered.length === 0 ? (
            <div className={styles.empty}>No results found</div>
          ) : (
            Array.from(grouped.entries()).map(([section, sectionItems]) => (
              <div key={section} className={styles.group}>
                <div className={styles.groupTitle}>{section}</div>
                {sectionItems.map((item) => {
                  const itemIndex = flatIndex++;
                  return (
                    <button
                      key={item.id}
                      className={[styles.item, itemIndex === activeIndex ? styles.itemActive : '']
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => handleSelect(itemIndex)}
                      onMouseEnter={() => setActiveIndex(itemIndex)}
                    >
                      <span>{item.label}</span>
                      {item.shortcut ? <Kbd>{item.shortcut}</Kbd> : null}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </dialog>
  );
}
