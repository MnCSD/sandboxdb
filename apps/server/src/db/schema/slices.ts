import { pgTable, text, timestamp, integer, varchar, jsonb } from 'drizzle-orm/pg-core';
import { users } from './users';
import { databaseSources } from './sources';

export const slices = pgTable('slices', {
  id: varchar('id', { length: 255 }).primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  sourceId: varchar('source_id', { length: 255 }).notNull().references(() => databaseSources.id, { onDelete: 'cascade' }),
  userId: varchar('user_id', { length: 255 }).notNull().references(() => users.id, { onDelete: 'cascade' }),
  manifest: jsonb('manifest').notNull(), // SliceManifest JSON
  filePath: text('file_path').notNull(),
  fileSize: integer('file_size').notNull().default(0),
  status: varchar('status', { length: 50 }).notNull().default('pending'), // pending, extracting, completed, failed
  error: text('error'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const extractionJobs = pgTable('extraction_jobs', {
  id: varchar('id', { length: 255 }).primaryKey(),
  sliceId: varchar('slice_id', { length: 255 }).notNull().references(() => slices.id, { onDelete: 'cascade' }),
  status: varchar('status', { length: 50 }).notNull().default('pending'), // pending, running, completed, failed
  progress: integer('progress').notNull().default(0),
  totalRows: integer('total_rows').notNull().default(0),
  processedRows: integer('processed_rows').notNull().default(0),
  currentTable: varchar('current_table', { length: 255 }),
  error: text('error'),
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const maskingProfiles = pgTable('masking_profiles', {
  id: varchar('id', { length: 255 }).primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  userId: varchar('user_id', { length: 255 }).notNull().references(() => users.id, { onDelete: 'cascade' }),
  rules: jsonb('rules').notNull(), // MaskingRule[] JSON
  isDefault: integer('is_default').notNull().default(0), // Using integer for boolean (0/1)
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});