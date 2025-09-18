export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateSourceRequest {
  name: string;
  type: 'postgres' | 'mysql';
  connectionUrl: string;
  isReadOnly?: boolean;
}

export interface CreateSliceRequest {
  sourceId: string;
  name?: string;
  tables: string[];
  filters?: Record<string, any>;
  limits?: Record<string, number>;
  includeRelated?: boolean;
  maskingProfile?: string;
  outputFormat?: 'duckdb' | 'sqlite';
}

export interface CreateSandboxRequest {
  sliceId: string;
  name: string;
  mode: 'readonly' | 'writable';
  ttl: number; // hours
}

export interface ExecuteQueryRequest {
  sandboxId: string;
  query: string;
  timeout?: number;
}

export interface QueryResult {
  columns: string[];
  rows: any[][];
  rowCount: number;
  executionTime: number;
  affectedRows?: number;
}

export interface ImportDataRequest {
  sandboxId: string;
  table: string;
  data: any[];
  mode: 'insert' | 'upsert' | 'replace';
}

export interface SeedDataRequest {
  sandboxId: string;
  table: string;
  rowCount: number;
  profile: string;
}

export interface CreateSnapshotRequest {
  sandboxId: string;
  name: string;
  note?: string;
}

export interface DiffRequest {
  sandboxId: string;
  fromSnapshotId: string;
  toSnapshotId?: string;
}

export interface ResetRequest {
  sandboxId: string;
  snapshotId: string;
}

export interface PromoteRequest {
  sandboxId: string;
  name: string;
  description?: string;
}