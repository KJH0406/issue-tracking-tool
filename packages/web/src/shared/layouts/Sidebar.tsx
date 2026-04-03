import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { useWorkspaceStore } from '@/features/issues/stores/workspaceStore.js';
import { ProjectManageDialog } from '@/features/issues/components/ProjectManageDialog.js';
import { LabelManageDialog } from '@/features/issues/components/LabelManageDialog.js';
import { ThemeToggle } from '@/shared/components/ThemeToggle.js';
import styles from './Sidebar.module.css';

export function Sidebar() {
  const projects = useWorkspaceStore((s) => s.projects);
  const labels = useWorkspaceStore((s) => s.labels);
  const [searchParams, setSearchParams] = useSearchParams();
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [labelDialogOpen, setLabelDialogOpen] = useState(false);

  const activeProjectId = searchParams.get('projectId') ?? '';

  function handleProjectClick(projectId: string) {
    const sp = new URLSearchParams(searchParams);
    if (sp.get('projectId') === projectId) {
      sp.delete('projectId');
    } else {
      sp.set('projectId', projectId);
    }
    setSearchParams(sp, { replace: true });
  }

  function handleAllIssues() {
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect width="20" height="20" rx="4" fill="var(--color-accent-primary)" />
          <path d="M6 10h8M10 6v8" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className={styles.logoText}>Tracker</span>
      </div>

      <nav className={styles.nav} aria-label="Main navigation">
        <section className={styles.section}>
          <button
            className={[styles.navItem, !activeProjectId ? styles.navItemActive : ''].filter(Boolean).join(' ')}
            onClick={handleAllIssues}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <span>All Issues</span>
          </button>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Projects</h3>
            <button
              className={styles.sectionAction}
              onClick={() => setProjectDialogOpen(true)}
              aria-label="Manage projects"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M7 3v8M3 7h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className={styles.projectList}>
            {projects.map((project) => (
              <button
                key={project.id}
                className={[styles.navItem, activeProjectId === project.id ? styles.navItemActive : ''].filter(Boolean).join(' ')}
                onClick={() => handleProjectClick(project.id)}
              >
                <span className={styles.projectIcon}>{project.identifier.charAt(0)}</span>
                <span className={styles.projectName}>{project.name}</span>
                <span className={styles.projectId}>{project.identifier}</span>
              </button>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Labels</h3>
            <button
              className={styles.sectionAction}
              onClick={() => setLabelDialogOpen(true)}
              aria-label="Manage labels"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M7 3v8M3 7h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className={styles.labelList}>
            {labels.map((label) => (
              <span key={label.id} className={styles.labelItem}>
                <span className={styles.labelDot} style={{ backgroundColor: label.color }} />
                <span>{label.name}</span>
              </span>
            ))}
          </div>
        </section>
      </nav>

      <div className={styles.footer}>
        <ThemeToggle />
      </div>

      <ProjectManageDialog open={projectDialogOpen} onClose={() => setProjectDialogOpen(false)} />
      <LabelManageDialog open={labelDialogOpen} onClose={() => setLabelDialogOpen(false)} />
    </aside>
  );
}
