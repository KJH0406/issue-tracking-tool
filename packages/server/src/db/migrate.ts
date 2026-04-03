import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { sql } from 'drizzle-orm';
import * as schema from './schema.js';

export function migrateDb(url = './data.db') {
  const sqlite = new Database(url);
  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('foreign_keys = ON');
  const db = drizzle(sqlite, { schema });

  // Create tables directly using SQL
  db.run(sql`
    CREATE TABLE IF NOT EXISTS workspaces (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  db.run(sql`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      identifier TEXT NOT NULL,
      description TEXT,
      workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
      issue_counter INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  db.run(sql`CREATE INDEX IF NOT EXISTS projects_workspace_idx ON projects(workspace_id)`);
  db.run(sql`CREATE INDEX IF NOT EXISTS projects_identifier_idx ON projects(workspace_id, identifier)`);

  db.run(sql`
    CREATE TABLE IF NOT EXISTS issues (
      id TEXT PRIMARY KEY,
      identifier TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'backlog',
      priority INTEGER NOT NULL DEFAULT 0,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
      assignee_id TEXT,
      sort_order REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  db.run(sql`CREATE INDEX IF NOT EXISTS issues_workspace_idx ON issues(workspace_id)`);
  db.run(sql`CREATE INDEX IF NOT EXISTS issues_project_idx ON issues(project_id)`);
  db.run(sql`CREATE INDEX IF NOT EXISTS issues_status_idx ON issues(workspace_id, status)`);
  db.run(sql`CREATE INDEX IF NOT EXISTS issues_priority_idx ON issues(workspace_id, priority)`);
  db.run(sql`CREATE INDEX IF NOT EXISTS issues_identifier_idx ON issues(identifier)`);

  db.run(sql`
    CREATE TABLE IF NOT EXISTS labels (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL
    )
  `);

  db.run(sql`CREATE INDEX IF NOT EXISTS labels_workspace_idx ON labels(workspace_id)`);

  db.run(sql`
    CREATE TABLE IF NOT EXISTS issue_labels (
      issue_id TEXT NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
      label_id TEXT NOT NULL REFERENCES labels(id) ON DELETE CASCADE
    )
  `);

  db.run(sql`CREATE INDEX IF NOT EXISTS issue_labels_issue_idx ON issue_labels(issue_id)`);
  db.run(sql`CREATE INDEX IF NOT EXISTS issue_labels_label_idx ON issue_labels(label_id)`);

  sqlite.close();
}
