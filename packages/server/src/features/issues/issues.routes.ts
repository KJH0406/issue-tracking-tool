import { Hono } from 'hono';
import { createIssueSchema, updateIssueSchema, issueFiltersSchema } from '@issue-tracker/shared';
import { z } from 'zod';
import type { AppEnv } from '../../app.js';
import { createIssuesRepository } from './issues.repository.js';
import { requireParam } from '../../middleware/params.js';

export const issuesRoutes = new Hono<AppEnv>();

issuesRoutes.get('/', (c) => {
  const workspaceId = requireParam(c, 'workspaceId');
  const repo = createIssuesRepository(c.get('db'));

  const query = c.req.query();
  const parsed = issueFiltersSchema.safeParse(query);
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const result = repo.findAll(workspaceId, parsed.data);
  return c.json(result);
});

issuesRoutes.get('/:issueId', (c) => {
  const repo = createIssuesRepository(c.get('db'));
  const issue = repo.findById(requireParam(c, 'issueId'));
  if (!issue) return c.json({ error: 'Issue not found' }, 404);
  return c.json({ data: issue });
});

issuesRoutes.post('/', async (c) => {
  const workspaceId = requireParam(c, 'workspaceId');
  const body = await c.req.json();
  const parsed = createIssueSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const repo = createIssuesRepository(c.get('db'));
  const issue = repo.create(workspaceId, parsed.data);
  return c.json({ data: issue }, 201);
});

issuesRoutes.patch('/:issueId', async (c) => {
  const repo = createIssuesRepository(c.get('db'));
  const existing = repo.findById(requireParam(c, 'issueId'));
  if (!existing) return c.json({ error: 'Issue not found' }, 404);

  const body = await c.req.json();
  const parsed = updateIssueSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const issue = repo.update(existing.id, parsed.data);
  return c.json({ data: issue });
});

issuesRoutes.delete('/:issueId', (c) => {
  const repo = createIssuesRepository(c.get('db'));
  const existing = repo.findById(requireParam(c, 'issueId'));
  if (!existing) return c.json({ error: 'Issue not found' }, 404);

  repo.delete(existing.id);
  return c.json({ success: true });
});

const bulkUpdateSchema = z.object({
  ids: z.array(z.string()).min(1),
  update: z.object({
    status: z.string().optional(),
    priority: z.number().optional(),
    assigneeId: z.string().nullable().optional(),
  }),
});

issuesRoutes.patch('/', async (c) => {
  const body = await c.req.json();
  const parsed = bulkUpdateSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const repo = createIssuesRepository(c.get('db'));
  repo.bulkUpdate(parsed.data.ids, parsed.data.update);
  return c.json({ success: true });
});
