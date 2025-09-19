import { Client } from 'pg';
import mysql from 'mysql2/promise';

export interface TableInfo {
  name: string;
  schema?: string;
  rowCount: number;
  estimatedSize?: string;
  columns: ColumnInfo[];
}

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  defaultValue?: string;
  isPrimaryKey?: boolean;
  isForeignKey?: boolean;
}

export interface DatabasePlan {
  database: string;
  totalTables: number;
  totalRows: number;
  estimatedSize: string;
  tables: TableInfo[];
}

export async function inspectDatabase(
  connectionUrl: string,
  type: 'postgres' | 'mysql'
): Promise<DatabasePlan> {
  if (type === 'postgres') {
    return await inspectPostgresDatabase(connectionUrl);
  } else if (type === 'mysql') {
    return await inspectMysqlDatabase(connectionUrl);
  } else {
    throw new Error(`Unsupported database type: ${type}`);
  }
}

async function inspectPostgresDatabase(connectionUrl: string): Promise<DatabasePlan> {
  const client = new Client({ connectionString: connectionUrl });

  try {
    await client.connect();

    // Get database name
    const dbResult = await client.query('SELECT current_database() as db_name');
    const database = dbResult.rows[0].db_name;

    // Get all tables with basic info
    const tablesQuery = `
      SELECT
        table_schema as schema_name,
        table_name
      FROM information_schema.tables
      WHERE table_schema NOT IN ('information_schema', 'pg_catalog')
        AND table_type = 'BASE TABLE'
      ORDER BY table_schema, table_name
    `;

    const tablesResult = await client.query(tablesQuery);
    const tables: TableInfo[] = [];
    let totalRows = 0;

    for (const row of tablesResult.rows) {
      const tableName = row.table_name;
      const schemaName = row.schema_name;

      // Get row count
      let rowCount = 0;
      try {
        const countResult = await client.query(`SELECT COUNT(*) as count FROM "${schemaName}"."${tableName}"`);
        rowCount = parseInt(countResult.rows[0].count) || 0;
      } catch (error) {
        console.warn(`Failed to count rows for ${schemaName}.${tableName}:`, error);
      }

      // Get column information with constraints
      const columnsQuery = `
        SELECT
          c.column_name,
          c.data_type,
          c.is_nullable,
          c.column_default,
          c.ordinal_position,
          CASE WHEN pk.column_name IS NOT NULL THEN true ELSE false END as is_primary_key,
          CASE WHEN fk.column_name IS NOT NULL THEN true ELSE false END as is_foreign_key
        FROM information_schema.columns c
        LEFT JOIN (
          SELECT kcu.column_name, kcu.table_name, kcu.table_schema
          FROM information_schema.key_column_usage kcu
          JOIN information_schema.table_constraints tc
            ON kcu.constraint_name = tc.constraint_name
            AND kcu.table_schema = tc.table_schema
          WHERE tc.constraint_type = 'PRIMARY KEY'
        ) pk ON c.column_name = pk.column_name
           AND c.table_name = pk.table_name
           AND c.table_schema = pk.table_schema
        LEFT JOIN (
          SELECT kcu.column_name, kcu.table_name, kcu.table_schema
          FROM information_schema.key_column_usage kcu
          JOIN information_schema.table_constraints tc
            ON kcu.constraint_name = tc.constraint_name
            AND kcu.table_schema = tc.table_schema
          WHERE tc.constraint_type = 'FOREIGN KEY'
        ) fk ON c.column_name = fk.column_name
           AND c.table_name = fk.table_name
           AND c.table_schema = fk.table_schema
        WHERE c.table_name = $1 AND c.table_schema = $2
        ORDER BY c.ordinal_position
      `;

      const columnsResult = await client.query(columnsQuery, [tableName, schemaName]);
      const columns: ColumnInfo[] = columnsResult.rows.map(col => ({
        name: col.column_name,
        type: col.data_type,
        nullable: col.is_nullable === 'YES',
        defaultValue: col.column_default,
        isPrimaryKey: col.is_primary_key,
        isForeignKey: col.is_foreign_key
      }));

      tables.push({
        name: tableName,
        schema: schemaName,
        rowCount,
        columns
      });

      totalRows += rowCount;
    }

    const estimatedSize = formatBytes(totalRows * 1000); // Rough estimate

    return {
      database,
      totalTables: tables.length,
      totalRows,
      estimatedSize,
      tables
    };

  } finally {
    await client.end();
  }
}

async function inspectMysqlDatabase(connectionUrl: string): Promise<DatabasePlan> {
  let connection: mysql.Connection | null = null;

  try {
    connection = await mysql.createConnection({
      uri: connectionUrl,
      connectTimeout: 10000,
    });

    // Get database name
    const [dbRows] = await connection.execute('SELECT DATABASE() as db_name');
    const database = (dbRows as any)[0].db_name;

    // Get all tables with row counts
    const [tablesRows] = await connection.execute(`
      SELECT
        table_name,
        table_rows as row_count
      FROM information_schema.tables
      WHERE table_schema = DATABASE()
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);

    const tables: TableInfo[] = [];
    let totalRows = 0;

    for (const row of tablesRows as any[]) {
      const tableName = row.table_name;
      const rowCount = parseInt(row.row_count) || 0;

      // Get column information
      const [columnsRows] = await connection.execute(`
        SELECT
          column_name,
          data_type,
          is_nullable,
          column_default,
          column_key
        FROM information_schema.columns
        WHERE table_name = ? AND table_schema = DATABASE()
        ORDER BY ordinal_position
      `, [tableName]);

      const columns: ColumnInfo[] = (columnsRows as any[]).map(col => ({
        name: col.column_name,
        type: col.data_type,
        nullable: col.is_nullable === 'YES',
        defaultValue: col.column_default,
        isPrimaryKey: col.column_key === 'PRI',
        isForeignKey: col.column_key === 'MUL'
      }));

      tables.push({
        name: tableName,
        rowCount,
        columns
      });

      totalRows += rowCount;
    }

    const estimatedSize = formatBytes(totalRows * 1000); // Rough estimate

    return {
      database,
      totalTables: tables.length,
      totalRows,
      estimatedSize,
      tables
    };

  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}