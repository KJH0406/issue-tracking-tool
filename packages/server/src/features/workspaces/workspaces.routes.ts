import { Hono } from 'hono';
import { createWorkspaceSchema, updateWorkspaceSchema } from '@issue-tracker/shared';
import type { AppEnv } from '../../app.js';
import { createWorkspacesRepository } from './workspaces.repository.js';

export const workspacesRoutes = new Hono<AppEnv>();

workspacesRoutes.get('/', (c) => {
  const repo = createWorkspacesRepository(c.get('db'));
  const workspaces = repo.findAll();
  return c.json({ data: workspaces });
});

workspacesRoutes.get('/:id', (c) => {
  const repo = createWorkspacesRepository(c.get('db'));
  const workspace = repo.findById(c.req.param('id'));
  if (!workspace) return c.json({ error: 'Workspace not found' }, 404);
  return c.json({ data: workspace });
});

workspacesRoutes.get('/slug/:slug', (c) => {
  const repo = createWorkspacesRepository(c.get('db'));
  const workspace = repo.findBySlug(c.req.param('slug'));
  if (!workspace) return c.json({ error: 'Workspace not found' }, 404);
  return c.json({ data: workspace });
});

workspacesRoutes.post('/', async (c) => {
  const body = await c.req.json();
  const parsed = createWorkspaceSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const repo = createWorkspacesRepository(c.get('db'));
  const existing = repo.findBySlug(parsed.data.slug);
  if (existing) return c.json({ error: 'Slug already taken' }, 409);

  const workspace = repo.create(parsed.data);
  return c.json({ data: workspace }, 201);
});

workspacesRoutes.patch('/:id', async (c) => {
  const repo = createWorkspacesRepository(c.get('db'));
  const existing = repo.findById(c.req.param('id'));
  if (!existing) return c.json({ error: 'Workspace not found' }, 404);

  const body = await c.req.json();
  const parsed = updateWorkspaceSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const workspace = repo.update(c.req.param('id'), parsed.data);
  return c.json({ data: workspace });
});

workspacesRoutes.delete('/:id', (c) => {
  const repo = createWorkspacesRepository(c.get('db'));
  const existing = repo.findById(c.req.param('id'));
  if (!existing) return c.json({ error: 'Workspace not found' }, 404);

  repo.delete(c.req.param('id'));
  return c.json({ success: true });
});
