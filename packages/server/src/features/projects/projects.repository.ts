import { eq, and, sql } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import type { AppDatabase } from '../../db/connection.js';
import { projects } from '../../db/schema.js';

export function createProjectsRepository(db: AppDatabase) {
  return {
    findAll(workspaceId: string) {
      return db.select().from(projects).where(eq(projects.workspaceId, workspaceId)).all();
    },

    findById(id: string) {
      return db.select().from(projects).where(eq(projects.id, id)).get();
    },

    findByIdentifier(workspaceId: string, identifier: string) {
      return db
        .select()
        .from(projects)
        .where(and(eq(projects.workspaceId, workspaceId), eq(projects.identifier, identifier)))
        .get();
    },

    create(workspaceId: string, input: { name: string; identifier: string; description?: string }) {
      const now = new Date().toISOString();
      const id = nanoid();
      db.insert(projects)
        .values({
          id,
          name: input.name,
          identifier: input.identifier,
          description: input.description ?? null,
          workspaceId,
          issueCounter: 0,
          createdAt: now,
          updatedAt: now,
        })
        .run();
      return db.select().from(projects).where(eq(projects.id, id)).get()!;
    },

    update(id: string, input: { name?: string; description?: string | null }) {
      const now = new Date().toISOString();
      db.update(projects)
        .set({ ...input, updatedAt: now })
        .where(eq(projects.id, id))
        .run();
      return db.select().from(projects).where(eq(projects.id, id)).get();
    },

    delete(id: string) {
      db.delete(projects).where(eq(projects.id, id)).run();
    },

    incrementIssueCounter(id: string): number {
      db.update(projects)
        .set({ issueCounter: sql`${projects.issueCounter} + 1` })
        .where(eq(projects.id, id))
        .run();
      const project = db.select().from(projects).where(eq(projects.id, id)).get();
      return project?.issueCounter ?? 0;
    },
  };
}
