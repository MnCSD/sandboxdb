import { pgTable, text, timestamp, boolean, varchar, integer } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: varchar('id', { length: 255 }).primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }),
  avatarUrl: text('avatar_url'),
  role: varchar('role', { length: 50 }).notNull().default('user'),
  plan: varchar('plan', { length: 50 }).notNull().default('free'),
  isActive: boolean('is_active').notNull().default(true),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  lastLoginAt: timestamp('last_login_at'),
});

export const userSessions = pgTable('user_sessions', {
  id: varchar('id', { length: 255 }).primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
});

export const apiKeys = pgTable('api_keys', {
  id: varchar('id', { length: 255 }).primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  keyHash: text('key_hash').notNull(),
  lastFour: varchar('last_four', { length: 4 }).notNull(),
  permissions: text('permissions').array(),
  expiresAt: timestamp('expires_at'),
  lastUsedAt: timestamp('last_used_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  isActive: boolean('is_active').notNull().default(true),
});

export const userQuotas = pgTable('user_quotas', {
  userId: varchar('user_id', { length: 255 }).primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  plan: varchar('plan', { length: 50 }).notNull().default('free'),
  maxSources: integer('max_sources').notNull().default(1),
  maxSlicesPerMonth: integer('max_slices_per_month').notNull().default(5),
  maxStorageGB: integer('max_storage_gb').notNull().default(1),
  maxSandboxes: integer('max_sandboxes').notNull().default(1),
  maxSandboxTTL: integer('max_sandbox_ttl').notNull().default(24), // hours
  currentSources: integer('current_sources').notNull().default(0),
  currentSlicesThisMonth: integer('current_slices_this_month').notNull().default(0),
  currentStorageGB: integer('current_storage_gb').notNull().default(0),
  currentSandboxes: integer('current_sandboxes').notNull().default(0),
});