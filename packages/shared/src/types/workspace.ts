export interface Workspace {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreateWorkspaceInput {
  readonly name: string;
  readonly slug: string;
}

export interface UpdateWorkspaceInput {
  readonly name?: string;
  readonly slug?: string;
}
