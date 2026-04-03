export interface Project {
  readonly id: string;
  readonly name: string;
  readonly identifier: string;
  readonly description: string | null;
  readonly workspaceId: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreateProjectInput {
  readonly name: string;
  readonly identifier: string;
  readonly description?: string;
}

export interface UpdateProjectInput {
  readonly name?: string;
  readonly description?: string;
}
