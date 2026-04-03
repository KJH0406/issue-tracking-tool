import { Hono } from 'hono';
import { createLabelSchema, updateLabelSchema } from '@issue-tracker/shared';
import type { AppEnv } from '../../app.js';
import { createLabelsRepository } from './labels.repository.js';
import { requireParam } from '../../middleware/params.js';

export const labelsRoutes = new Hono<AppEnv>();

labelsRoutes.get('/', (c) => {
  const workspaceId = requireParam(c, 'workspaceId');
  const repo = createLabelsRepository(c.get('db'));
  return c.json({ data: repo.findAll(workspaceId) });
});

labelsRoutes.post('/', async (c) => {
  const workspaceId = requireParam(c, 'workspaceId');
  const body = await c.req.json();
  const parsed = createLabelSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const repo = createLabelsRepository(c.get('db'));
  const label = repo.create(workspaceId, parsed.data);
  return c.json({ data: label }, 201);
});

labelsRoutes.patch('/:labelId', async (c) => {
  const repo = createLabelsRepository(c.get('db'));
  const existing = repo.findById(requireParam(c, 'labelId'));
  if (!existing) return c.json({ error: 'Label not found' }, 404);

  const body = await c.req.json();
  const parsed = updateLabelSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const label = repo.update(existing.id, parsed.data);
  return c.json({ data: label });
});

labelsRoutes.delete('/:labelId', (c) => {
  const repo = createLabelsRepository(c.get('db'));
  const existing = repo.findById(requireParam(c, 'labelId'));
  if (!existing) return c.json({ error: 'Label not found' }, 404);

  repo.delete(existing.id);
  return c.json({ success: true });
});
