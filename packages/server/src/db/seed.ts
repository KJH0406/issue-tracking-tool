import { createDb } from './connection.js';
import { migrateDb } from './migrate.js';
import { createWorkspacesRepository } from '../features/workspaces/workspaces.repository.js';
import { createProjectsRepository } from '../features/projects/projects.repository.js';
import { createLabelsRepository } from '../features/labels/labels.repository.js';
import { createIssuesRepository } from '../features/issues/issues.repository.js';

const DB_PATH = './data.db';

migrateDb(DB_PATH);
const db = createDb(DB_PATH);

const workspaceRepo = createWorkspacesRepository(db);
const projectRepo = createProjectsRepository(db);
const labelRepo = createLabelsRepository(db);
const issueRepo = createIssuesRepository(db);

// Create workspace
const workspace = workspaceRepo.create({ name: 'My Workspace', slug: 'my-workspace' });

// Create projects
const eng = projectRepo.create(workspace.id, {
  name: 'Engineering',
  identifier: 'ENG',
  description: 'Core engineering tasks',
});
const des = projectRepo.create(workspace.id, {
  name: 'Design',
  identifier: 'DES',
  description: 'Design tasks and assets',
});

// Create labels
const bugLabel = labelRepo.create(workspace.id, { name: 'Bug', color: '#e5484d' });
const featureLabel = labelRepo.create(workspace.id, { name: 'Feature', color: '#5e6ad2' });
const improvementLabel = labelRepo.create(workspace.id, { name: 'Improvement', color: '#4cb782' });
const docsLabel = labelRepo.create(workspace.id, { name: 'Docs', color: '#f2c94c' });

// Create issues
const sampleIssues = [
  { title: 'Set up CI/CD pipeline', status: 'done', priority: 2, projectId: eng.id, labelIds: [featureLabel.id] },
  { title: 'Implement authentication flow', status: 'in_progress', priority: 1, projectId: eng.id, labelIds: [featureLabel.id] },
  { title: 'Fix sidebar navigation bug', status: 'todo', priority: 2, projectId: eng.id, labelIds: [bugLabel.id] },
  { title: 'Add dark mode support', status: 'backlog', priority: 3, projectId: eng.id, labelIds: [improvementLabel.id] },
  { title: 'Database migration strategy', status: 'todo', priority: 2, projectId: eng.id, labelIds: [] },
  { title: 'Write API documentation', status: 'backlog', priority: 4, projectId: eng.id, labelIds: [docsLabel.id] },
  { title: 'Optimize image loading', status: 'backlog', priority: 3, projectId: eng.id, labelIds: [improvementLabel.id] },
  { title: 'Redesign landing page', status: 'in_progress', priority: 2, projectId: des.id, labelIds: [featureLabel.id] },
  { title: 'Create icon set', status: 'todo', priority: 3, projectId: des.id, labelIds: [featureLabel.id] },
  { title: 'Fix color contrast issues', status: 'todo', priority: 1, projectId: des.id, labelIds: [bugLabel.id] },
  { title: 'Update component library', status: 'backlog', priority: 3, projectId: des.id, labelIds: [improvementLabel.id] },
  { title: 'Performance audit', status: 'cancelled', priority: 4, projectId: eng.id, labelIds: [] },
] as const;

for (const issue of sampleIssues) {
  issueRepo.create(workspace.id, {
    title: issue.title,
    status: issue.status,
    priority: issue.priority,
    projectId: issue.projectId,
    labelIds: issue.labelIds,
  });
}

console.log('Seed complete: 1 workspace, 2 projects, 4 labels, 12 issues');
