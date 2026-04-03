export interface Label {
  readonly id: string;
  readonly name: string;
  readonly color: string;
  readonly workspaceId: string;
  readonly createdAt: string;
}

export interface CreateLabelInput {
  readonly name: string;
  readonly color: string;
}

export interface UpdateLabelInput {
  readonly name?: string;
  readonly color?: string;
}
