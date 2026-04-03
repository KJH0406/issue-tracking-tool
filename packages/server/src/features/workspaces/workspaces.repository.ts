import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import type { AppDatabase } from '../../db/connection.js';
import { workspaces } from '../../db/schema.js';

export function createWorkspacesRepository(db: AppDatabase) {
  return {
    findAll() {
      return db.select().from(workspaces).all();
    },

    findById(id: string) {
      return db.select().from(workspaces).where(eq(workspaces.id, id)).get();
    },

    findBySlug(slug: string) {
      return db.select().from(workspaces).where(eq(workspaces.slug, slug)).get();
    },

    create(input: { name: string; slug: string }) {
      const now = new Date().toISOString();
      const id = nanoid();
      db.insert(workspaces)
        .values({ id, name: input.name, slug: input.slug, createdAt: now, updatedAt: now })
        .run();
      return db.select().from(workspaces).where(eq(workspaces.id, id)).get()!;
    },

    update(id: string, input: { name?: string; slug?: string }) {
      const now = new Date().toISOString();
      db.update(workspaces)
        .set({ ...input, updatedAt: now })
        .where(eq(workspaces.id, id))
        .run();
      return db.select().from(workspaces).where(eq(workspaces.id, id)).get();
    },

    delete(id: string) {
      db.delete(workspaces).where(eq(workspaces.id, id)).run();
    },
  };
}
