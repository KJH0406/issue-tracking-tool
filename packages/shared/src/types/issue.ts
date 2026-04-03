import type { IssueStatus } from '../constants/status.js';
import type { PriorityLevel } from '../constants/priority.js';
import type { Label } from './label.js';

export interface Issue {
  id: string;
  identifier: string;
  title: string;
  description: string | null;
  status: IssueStatus;
  priority: PriorityLevel;
  projectId: string;
  workspaceId: string;
  assigneeId: string | null;
  labels: Label[];
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateIssueInput {
  readonly title: string;
  readonly description?: string;
  readonly status?: IssueStatus;
  readonly priority?: PriorityLevel;
  readonly projectId: string;
  readonly labelIds?: readonly string[];
}

export interface UpdateIssueInput {
  readonly title?: string;
  readonly description?: string | null;
  readonly status?: IssueStatus;
  readonly priority?: PriorityLevel;
  readonly projectId?: string;
  readonly assigneeId?: string | null;
  readonly labelIds?: readonly string[];
  readonly sortOrder?: number;
}

export interface IssueFilters {
  readonly status?: readonly IssueStatus[];
  readonly priority?: readonly PriorityLevel[];
  readonly projectId?: string;
  readonly labelIds?: readonly string[];
  readonly search?: string;
}

export type IssueSortField = 'createdAt' | 'updatedAt' | 'priority' | 'status' | 'title';
export type SortOrder = 'asc' | 'desc';

export interface IssueListParams {
  readonly filters?: IssueFilters;
  readonly sort?: IssueSortField;
  readonly order?: SortOrder;
  readonly cursor?: string;
  readonly limit?: number;
}

export interface PaginatedResponse<T> {
  readonly data: readonly T[];
  readonly nextCursor: string | null;
  readonly hasMore: boolean;
  readonly total: number;
}
