import { z } from 'zod';
import { ISSUE_STATUSES } from '../constants/status.js';
import { PRIORITY_LEVELS } from '../constants/priority.js';

const prioritySchema = z.union(PRIORITY_LEVELS.map((l) => z.literal(l)) as [
  z.ZodLiteral<0>,
  z.ZodLiteral<1>,
  z.ZodLiteral<2>,
  z.ZodLiteral<3>,
  z.ZodLiteral<4>,
]);

export const createIssueSchema = z.object({
  title: z.string().min(1, 'Title is required').max(500),
  description: z.string().max(10000).optional(),
  status: z.enum(ISSUE_STATUSES).optional().default('backlog'),
  priority: prioritySchema.optional().default(0),
  projectId: z.string().min(1, 'Project is required'),
  labelIds: z.array(z.string()).optional().default([]),
});

export const updateIssueSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  description: z.string().max(10000).nullable().optional(),
  status: z.enum(ISSUE_STATUSES).optional(),
  priority: prioritySchema.optional(),
  projectId: z.string().min(1).optional(),
  assigneeId: z.string().nullable().optional(),
  labelIds: z.array(z.string()).optional(),
  sortOrder: z.number().optional(),
});

export const issueFiltersSchema = z.object({
  status: z.string().transform((s) => s.split(',').filter(Boolean)).pipe(z.array(z.enum(ISSUE_STATUSES))).optional(),
  priority: z.string().transform((s) => s.split(',').map(Number)).pipe(z.array(prioritySchema)).optional(),
  projectId: z.string().optional(),
  labelIds: z.string().transform((s) => s.split(',').filter(Boolean)).pipe(z.array(z.string())).optional(),
  search: z.string().max(200).optional(),
  sort: z.enum(['createdAt', 'updatedAt', 'priority', 'status', 'title']).optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
});
