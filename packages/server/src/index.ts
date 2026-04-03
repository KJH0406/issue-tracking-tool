import { serve } from '@hono/node-server';
import { createDb } from './db/connection.js';
import { migrateDb } from './db/migrate.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 3001;
const DB_PATH = './data.db';

migrateDb(DB_PATH);
const db = createDb(DB_PATH);
const app = createApp(db);

serve({ fetch: app.fetch, port: PORT }, (info) => {
  console.log(`Server running at http://localhost:${info.port}`);
});
