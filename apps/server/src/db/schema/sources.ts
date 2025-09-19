import { pgTable, text, timestamp, boolean, varchar } from 'drizzle-orm/pg-core';
import { users } from './users';

export const databaseSources = pgTable('database_sources', {
  id: varchar('id', { length: 255 }).primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  type: varchar('type', { length: 50 }).notNull(), // postgres, mysql, sqlite, duckdb
  connectionUrl: text('connection_url').notNull(),
  isReadOnly: boolean('is_read_only').notNull().default(true),
  userId: varchar('user_id', { length: 255 }).notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});