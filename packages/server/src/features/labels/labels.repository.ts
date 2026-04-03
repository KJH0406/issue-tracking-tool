import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import type { AppDatabase } from '../../db/connection.js';
import { labels } from '../../db/schema.js';

export function createLabelsRepository(db: AppDatabase) {
  return {
    findAll(workspaceId: string) {
      return db.select().from(labels).where(eq(labels.workspaceId, workspaceId)).all();
    },

    findById(id: string) {
      return db.select().from(labels).where(eq(labels.id, id)).get();
    },

    create(workspaceId: string, input: { name: string; color: string }) {
      const id = nanoid();
      const now = new Date().toISOString();
      db.insert(labels)
        .values({ id, name: input.name, color: input.color, workspaceId, createdAt: now })
        .run();
      return db.select().from(labels).where(eq(labels.id, id)).get()!;
    },

    update(id: string, input: { name?: string; color?: string }) {
      db.update(labels).set(input).where(eq(labels.id, id)).run();
      return db.select().from(labels).where(eq(labels.id, id)).get();
    },

    delete(id: string) {
      db.delete(labels).where(eq(labels.id, id)).run();
    },
  };
}
