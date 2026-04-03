import { Hono } from 'hono';
import { createProjectSchema, updateProjectSchema } from '@issue-tracker/shared';
import type { AppEnv } from '../../app.js';
import { createProjectsRepository } from './projects.repository.js';
import { requireParam } from '../../middleware/params.js';

export const projectsRoutes = new Hono<AppEnv>();

projectsRoutes.get('/', (c) => {
  const workspaceId = requireParam(c, 'workspaceId');
  const repo = createProjectsRepository(c.get('db'));
  const projects = repo.findAll(workspaceId);
  return c.json({ data: projects });
});

projectsRoutes.get('/:projectId', (c) => {
  const repo = createProjectsRepository(c.get('db'));
  const project = repo.findById(requireParam(c, 'projectId'));
  if (!project) return c.json({ error: 'Project not found' }, 404);
  return c.json({ data: project });
});

projectsRoutes.post('/', async (c) => {
  const workspaceId = requireParam(c, 'workspaceId');
  const body = await c.req.json();
  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const repo = createProjectsRepository(c.get('db'));
  const existing = repo.findByIdentifier(workspaceId, parsed.data.identifier);
  if (existing) return c.json({ error: 'Identifier already exists in this workspace' }, 409);

  const project = repo.create(workspaceId, parsed.data);
  return c.json({ data: project }, 201);
});

projectsRoutes.patch('/:projectId', async (c) => {
  const repo = createProjectsRepository(c.get('db'));
  const existing = repo.findById(requireParam(c, 'projectId'));
  if (!existing) return c.json({ error: 'Project not found' }, 404);

  const body = await c.req.json();
  const parsed = updateProjectSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);

  const project = repo.update(existing.id, parsed.data);
  return c.json({ data: project });
});

projectsRoutes.delete('/:projectId', (c) => {
  const repo = createProjectsRepository(c.get('db'));
  const existing = repo.findById(requireParam(c, 'projectId'));
  if (!existing) return c.json({ error: 'Project not found' }, 404);

  repo.delete(existing.id);
  return c.json({ success: true });
});
