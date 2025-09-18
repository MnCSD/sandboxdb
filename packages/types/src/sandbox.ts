export type SandboxMode = 'readonly' | 'writable';
export type SandboxStatus = 'creating' | 'active' | 'sleeping' | 'expired' | 'failed';

export interface SandboxInfo {
  id: string;
  name: string;
  sliceId: string;
  mode: SandboxMode;
  status: SandboxStatus;
  postgresUrl: string;
  ttl: number; // hours
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
  lastAccessedAt?: Date;
  ownerId: string;
}

export interface SandboxSnapshot {
  id: string;
  sandboxId: string;
  name: string;
  note?: string;
  hash: string;
  createdAt: Date;
  isBase: boolean;
}

export interface SandboxDiff {
  id: string;
  sandboxId: string;
  fromSnapshotId: string;
  toSnapshotId: string;
  changes: ChangeRecord[];
  createdAt: Date;
}

export interface ChangeRecord {
  table: string;
  operation: 'insert' | 'update' | 'delete' | 'ddl';
  rowId?: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  query?: string;
  timestamp: Date;
}

export interface SandboxPermission {
  sandboxId: string;
  userId: string;
  role: 'reader' | 'writer' | 'owner';
  grantedAt: Date;
  grantedBy: string;
}

export interface AuditLog {
  id: string;
  sandboxId: string;
  userId: string;
  action: string;
  query?: string;
  affectedRows?: number;
  timestamp: Date;
  ipAddress?: string;
  userAgent?: string;
}