import { drizzle } from 'drizzle-orm/neon-serverless';
import { neon } from '@neondatabase/serverless';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is required for Neon');
}

// Create the Neon connection
const sql = neon(connectionString);

// Create the database instance - use type assertion for compatibility
export const db = drizzle(sql as any, { schema, logger: true });

// Export the schema for use in other files
export * from './schema';