import { eq, and, like, inArray, desc, asc, sql, or } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import type { AppDatabase } from '../../db/connection.js';
import { issues, issueLabels, labels } from '../../db/schema.js';
import { projects } from '../../db/schema.js';
import type { IssueStatus } from '@issue-tracker/shared';
import type { PriorityLevel } from '@issue-tracker/shared';

interface IssueFiltersInput {
  status?: readonly IssueStatus[];
  priority?: readonly PriorityLevel[];
  projectId?: string;
  labelIds?: readonly string[];
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  cursor?: string;
  limit?: number;
}

export function createIssuesRepository(db: AppDatabase) {
  function getIssueLabels(issueId: string) {
    return db
      .select({
        id: labels.id,
        name: labels.name,
        color: labels.color,
        workspaceId: labels.workspaceId,
        createdAt: labels.createdAt,
      })
      .from(issueLabels)
      .innerJoin(labels, eq(issueLabels.labelId, labels.id))
      .where(eq(issueLabels.issueId, issueId))
      .all();
  }

  function syncLabels(issueId: string, labelIds: readonly string[]) {
    db.delete(issueLabels).where(eq(issueLabels.issueId, issueId)).run();
    for (const labelId of labelIds) {
      db.insert(issueLabels).values({ issueId, labelId }).run();
    }
  }

  return {
    findAll(workspaceId: string, filters: IssueFiltersInput = {}) {
      const conditions = [eq(issues.workspaceId, workspaceId)];

      if (filters.status && filters.status.length > 0) {
        conditions.push(inArray(issues.status, [...filters.status]));
      }
      if (filters.priority && filters.priority.length > 0) {
        conditions.push(inArray(issues.priority, [...filters.priority]));
      }
      if (filters.projectId) {
        conditions.push(eq(issues.projectId, filters.projectId));
      }
      if (filters.search) {
        const term = `%${filters.search}%`;
        conditions.push(
          or(like(issues.title, term), like(issues.description, term)) ?? like(issues.title, term),
        );
      }

      const sortColumn = filters.sort === 'priority' ? issues.priority
        : filters.sort === 'status' ? issues.status
        : filters.sort === 'updatedAt' ? issues.updatedAt
        : filters.sort === 'title' ? issues.title
        : issues.createdAt;

      const orderFn = filters.order === 'asc' ? asc : desc;
      const limit = filters.limit ?? 50;

      if (filters.cursor) {
        conditions.push(sql`${issues.createdAt} < ${filters.cursor}`);
      }

      const total = db
        .select({ count: sql<number>`count(*)` })
        .from(issues)
        .where(and(...conditions))
        .get();

      const rows = db
        .select()
        .from(issues)
        .where(and(...conditions))
        .orderBy(orderFn(sortColumn))
        .limit(limit + 1)
        .all();

      const hasMore = rows.length > limit;
      const data = hasMore ? rows.slice(0, limit) : rows;

      const enriched = data.map((issue) => ({
        ...issue,
        labels: getIssueLabels(issue.id),
      }));

      return {
        data: enriched,
        nextCursor: hasMore && data.length > 0 ? data[data.length - 1]!.createdAt : null,
        hasMore,
        total: total?.count ?? 0,
      };
    },

    findById(id: string) {
      const issue = db.select().from(issues).where(eq(issues.id, id)).get();
      if (!issue) return undefined;
      return { ...issue, labels: getIssueLabels(issue.id) };
    },

    create(
      workspaceId: string,
      input: {
        title: string;
        description?: string;
        status?: string;
        priority?: number;
        projectId: string;
        labelIds?: readonly string[];
      },
    ) {
      const id = nanoid();
      const now = new Date().toISOString();

      // Get project and increment counter for identifier
      const project = db.select().from(projects).where(eq(projects.id, input.projectId)).get();
      if (!project) throw new Error('Project not found');

      db.update(projects)
        .set({ issueCounter: sql`${projects.issueCounter} + 1` })
        .where(eq(projects.id, input.projectId))
        .run();

      const updatedProject = db
        .select()
        .from(projects)
        .where(eq(projects.id, input.projectId))
        .get();
      const counter = updatedProject?.issueCounter ?? 1;
      const identifier = `${project.identifier}-${counter}`;

      // Get max sort order
      const maxSort = db
        .select({ max: sql<number>`COALESCE(MAX(${issues.sortOrder}), 0)` })
        .from(issues)
        .where(eq(issues.workspaceId, workspaceId))
        .get();

      db.insert(issues)
        .values({
          id,
          identifier,
          title: input.title,
          description: input.description ?? null,
          status: input.status ?? 'backlog',
          priority: input.priority ?? 0,
          projectId: input.projectId,
          workspaceId,
          assigneeId: null,
          sortOrder: (maxSort?.max ?? 0) + 1,
          createdAt: now,
          updatedAt: now,
        })
        .run();

      if (input.labelIds && input.labelIds.length > 0) {
        syncLabels(id, input.labelIds);
      }

      return this.findById(id)!;
    },

    update(
      id: string,
      input: {
        title?: string;
        description?: string | null;
        status?: string;
        priority?: number;
        projectId?: string;
        assigneeId?: string | null;
        labelIds?: readonly string[];
        sortOrder?: number;
      },
    ) {
      const now = new Date().toISOString();
      const { labelIds, ...fields } = input;

      if (Object.keys(fields).length > 0) {
        db.update(issues)
          .set({ ...fields, updatedAt: now })
          .where(eq(issues.id, id))
          .run();
      }

      if (labelIds !== undefined) {
        syncLabels(id, labelIds);
      }

      return this.findById(id);
    },

    bulkUpdate(
      ids: readonly string[],
      input: { status?: string; priority?: number; assigneeId?: string | null },
    ) {
      const now = new Date().toISOString();
      db.update(issues)
        .set({ ...input, updatedAt: now })
        .where(inArray(issues.id, [...ids]))
        .run();
    },

    delete(id: string) {
      db.delete(issueLabels).where(eq(issueLabels.issueId, id)).run();
      db.delete(issues).where(eq(issues.id, id)).run();
    },
  };
}
