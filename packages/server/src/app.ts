import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import type { AppDatabase } from './db/connection.js';
import { workspacesRoutes } from './features/workspaces/workspaces.routes.js';
import { projectsRoutes } from './features/projects/projects.routes.js';
import { issuesRoutes } from './features/issues/issues.routes.js';
import { labelsRoutes } from './features/labels/labels.routes.js';

export type AppEnv = {
  Variables: {
    db: AppDatabase;
  };
};

export function createApp(db: AppDatabase) {
  const app = new Hono<AppEnv>();

  app.use('*', cors({ origin: 'http://localhost:5173' }));
  app.use('*', logger());
  app.use('*', async (c, next) => {
    c.set('db', db);
    await next();
  });

  app.get('/health', (c) => c.json({ status: 'ok' }));

  app.route('/api/workspaces', workspacesRoutes);
  app.route('/api/workspaces/:workspaceId/projects', projectsRoutes);
  app.route('/api/workspaces/:workspaceId/issues', issuesRoutes);
  app.route('/api/workspaces/:workspaceId/labels', labelsRoutes);

  return app;
}
