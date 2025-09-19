import { pgTable, text, timestamp, integer, varchar, jsonb } from 'drizzle-orm/pg-core';
import { users } from './users';
import { slices } from './slices';

export const sandboxes = pgTable('sandboxes', {
  id: varchar('id', { length: 255 }).primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  sliceId: varchar('slice_id', { length: 255 }).notNull().references(() => slices.id, { onDelete: 'cascade' }),
  ownerId: varchar('owner_id', { length: 255 }).notNull().references(() => users.id, { onDelete: 'cascade' }),
  mode: varchar('mode', { length: 50 }).notNull().default('readonly'), // readonly, writable
  status: varchar('status', { length: 50 }).notNull().default('creating'), // creating, active, sleeping, expired, failed
  postgresUrl: text('postgres_url').notNull(),
  ttl: integer('ttl').notNull().default(24), // hours
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  lastAccessedAt: timestamp('last_accessed_at'),
});

export const sandboxSnapshots = pgTable('sandbox_snapshots', {
  id: varchar('id', { length: 255 }).primaryKey(),
  sandboxId: varchar('sandbox_id', { length: 255 }).notNull().references(() => sandboxes.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  note: text('note'),
  hash: varchar('hash', { length: 64 }).notNull(),
  isBase: integer('is_base').notNull().default(0), // Using integer for boolean (0/1)
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const sandboxDiffs = pgTable('sandbox_diffs', {
  id: varchar('id', { length: 255 }).primaryKey(),
  sandboxId: varchar('sandbox_id', { length: 255 }).notNull().references(() => sandboxes.id, { onDelete: 'cascade' }),
  fromSnapshotId: varchar('from_snapshot_id', { length: 255 }).notNull().references(() => sandboxSnapshots.id),
  toSnapshotId: varchar('to_snapshot_id', { length: 255 }).notNull().references(() => sandboxSnapshots.id),
  changes: jsonb('changes').notNull(), // ChangeRecord[] JSON
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const sandboxPermissions = pgTable('sandbox_permissions', {
  sandboxId: varchar('sandbox_id', { length: 255 }).notNull().references(() => sandboxes.id, { onDelete: 'cascade' }),
  userId: varchar('user_id', { length: 255 }).notNull().references(() => users.id, { onDelete: 'cascade' }),
  role: varchar('role', { length: 50 }).notNull().default('reader'), // reader, writer, owner
  grantedAt: timestamp('granted_at').notNull().defaultNow(),
  grantedBy: varchar('granted_by', { length: 255 }).notNull().references(() => users.id),
});

export const auditLogs = pgTable('audit_logs', {
  id: varchar('id', { length: 255 }).primaryKey(),
  sandboxId: varchar('sandbox_id', { length: 255 }).references(() => sandboxes.id, { onDelete: 'cascade' }),
  userId: varchar('user_id', { length: 255 }).notNull().references(() => users.id, { onDelete: 'cascade' }),
  action: varchar('action', { length: 255 }).notNull(),
  query: text('query'),
  affectedRows: integer('affected_rows'),
  timestamp: timestamp('timestamp').notNull().defaultNow(),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
});