import { type ReactNode, useState, useRef, useEffect, useCallback } from 'react';
import styles from './DropdownMenu.module.css';

interface DropdownItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly color?: string;
  readonly danger?: boolean;
}

interface DropdownMenuProps {
  readonly trigger: ReactNode;
  readonly items: readonly DropdownItem[];
  readonly onSelect: (id: string) => void;
  readonly align?: 'left' | 'right';
  readonly className?: string;
}

export function DropdownMenu({
  trigger,
  items,
  onSelect,
  align = 'left',
  className,
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  useEffect(() => {
    if (!open) {
      setActiveIndex(-1);
    }
  }, [open]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!open) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
          e.preventDefault();
          setOpen(true);
          setActiveIndex(0);
        }
        return;
      }

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setActiveIndex((prev) => (prev + 1) % items.length);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
          break;
        case 'Enter':
        case ' ': {
          e.preventDefault();
          const item = items[activeIndex];
          if (item) {
            onSelect(item.id);
            setOpen(false);
          }
          break;
        }
        case 'Escape':
          e.preventDefault();
          setOpen(false);
          triggerRef.current?.focus();
          break;
      }
    },
    [open, items, activeIndex, onSelect],
  );

  return (
    <div ref={menuRef} className={[styles.wrapper, className].filter(Boolean).join(' ')}>
      <button
        ref={triggerRef}
        className={styles.trigger}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        aria-haspopup="true"
        aria-expanded={open}
      >
        {trigger}
      </button>
      {open ? (
        <div
          className={[styles.menu, styles[align]].join(' ')}
          role="menu"
          onKeyDown={handleKeyDown}
        >
          {items.map((item, index) => (
            <button
              key={item.id}
              className={[
                styles.item,
                item.danger ? styles.danger : '',
                index === activeIndex ? styles.active : '',
              ]
                .filter(Boolean)
                .join(' ')}
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                onSelect(item.id);
                setOpen(false);
              }}
              onMouseEnter={() => setActiveIndex(index)}
              style={item.color ? { '--item-color': item.color } as React.CSSProperties : undefined}
            >
              {item.icon ? <span className={styles.icon}>{item.icon}</span> : null}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
