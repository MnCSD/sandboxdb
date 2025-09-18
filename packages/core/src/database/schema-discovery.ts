import type { DatabaseConnection } from './connection-manager';
import type {
  SchemaInfo,
  TableInfo,
  ColumnInfo,
  ForeignKeyInfo,
  RelationshipInfo,
  DatabaseType
} from '@sandboxdb/types';

export class SchemaDiscovery {
  constructor(
    private connection: DatabaseConnection,
    private dbType: DatabaseType
  ) {}

  async discoverSchema(schemaName = 'public'): Promise<SchemaInfo> {
    const tables = await this.getTables(schemaName);
    const relationships = await this.getRelationships(schemaName);

    return {
      tables,
      relationships,
    };
  }

  private async getTables(schemaName: string): Promise<TableInfo[]> {
    const tableNames = await this.getTableNames(schemaName);
    const tables: TableInfo[] = [];

    for (const tableName of tableNames) {
      const columns = await this.getColumns(schemaName, tableName);
      const foreignKeys = await this.getForeignKeys(schemaName, tableName);
      const indexes = await this.getIndexes(schemaName, tableName);
      const rowCount = await this.getRowCount(schemaName, tableName);

      tables.push({
        name: tableName,
        schema: schemaName,
        rowCount,
        columns,
        foreignKeys,
        indexes,
      });
    }

    return tables;
  }

  private async getTableNames(schemaName: string): Promise<string[]> {
    switch (this.dbType) {
      case 'postgres':
        const pgTables = await this.connection.query<{ table_name: string }>(`
          SELECT table_name
          FROM information_schema.tables
          WHERE table_schema = $1 AND table_type = 'BASE TABLE'
          ORDER BY table_name
        `, [schemaName]);
        return pgTables.map(t => t.table_name);

      case 'mysql':
        const mysqlTables = await this.connection.query<{ TABLE_NAME: string }>(`
          SELECT TABLE_NAME
          FROM information_schema.tables
          WHERE table_schema = ? AND table_type = 'BASE TABLE'
          ORDER BY TABLE_NAME
        `, [schemaName]);
        return mysqlTables.map(t => t.TABLE_NAME);

      case 'sqlite':
        const sqliteTables = await this.connection.query<{ name: string }>(`
          SELECT name FROM sqlite_master
          WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
          ORDER BY name
        `);
        return sqliteTables.map(t => t.name);

      default:
        throw new Error(`Unsupported database type: ${this.dbType}`);
    }
  }

  private async getColumns(schemaName: string, tableName: string): Promise<ColumnInfo[]> {
    switch (this.dbType) {
      case 'postgres':
        const pgColumns = await this.connection.query<{
          column_name: string;
          data_type: string;
          is_nullable: string;
          column_default: string | null;
          is_primary: boolean;
        }>(`
          SELECT
            c.column_name,
            c.data_type,
            c.is_nullable,
            c.column_default,
            CASE WHEN pk.column_name IS NOT NULL THEN true ELSE false END as is_primary
          FROM information_schema.columns c
          LEFT JOIN (
            SELECT ku.column_name
            FROM information_schema.table_constraints tc
            JOIN information_schema.key_column_usage ku
              ON tc.constraint_name = ku.constraint_name
            WHERE tc.table_schema = $1
              AND tc.table_name = $2
              AND tc.constraint_type = 'PRIMARY KEY'
          ) pk ON c.column_name = pk.column_name
          WHERE c.table_schema = $1 AND c.table_name = $2
          ORDER BY c.ordinal_position
        `, [schemaName, tableName]);

        return pgColumns.map(col => ({
          name: col.column_name,
          type: col.data_type,
          nullable: col.is_nullable === 'YES',
          defaultValue: col.column_default || undefined,
          isPrimaryKey: col.is_primary,
          isForeignKey: false, // Will be set later
        }));

      default:
        return []; // Implement for other DB types
    }
  }

  private async getForeignKeys(schemaName: string, tableName: string): Promise<ForeignKeyInfo[]> {
    switch (this.dbType) {
      case 'postgres':
        const pgFks = await this.connection.query<{
          column_name: string;
          foreign_table_name: string;
          foreign_column_name: string;
          constraint_name: string;
        }>(`
          SELECT
            kcu.column_name,
            ccu.table_name AS foreign_table_name,
            ccu.column_name AS foreign_column_name,
            kcu.constraint_name
          FROM information_schema.table_constraints tc
          JOIN information_schema.key_column_usage kcu
            ON tc.constraint_name = kcu.constraint_name
          JOIN information_schema.constraint_column_usage ccu
            ON ccu.constraint_name = tc.constraint_name
          WHERE tc.table_schema = $1
            AND tc.table_name = $2
            AND tc.constraint_type = 'FOREIGN KEY'
        `, [schemaName, tableName]);

        return pgFks.map(fk => ({
          columnName: fk.column_name,
          referencedTable: fk.foreign_table_name,
          referencedColumn: fk.foreign_column_name,
          constraintName: fk.constraint_name,
        }));

      default:
        return [];
    }
  }

  private async getIndexes(schemaName: string, tableName: string): Promise<any[]> {
    // Simplified for now
    return [];
  }

  private async getRowCount(schemaName: string, tableName: string): Promise<number> {
    const fullTableName = this.dbType === 'postgres'
      ? `\"${schemaName}\".\"${tableName}\"`
      : tableName;

    const result = await this.connection.query<{ count: number }>(`
      SELECT COUNT(*) as count FROM ${fullTableName}
    `);

    return result[0]?.count || 0;
  }

  private async getRelationships(schemaName: string): Promise<RelationshipInfo[]> {
    switch (this.dbType) {
      case 'postgres':
        const relationships = await this.connection.query<{
          table_name: string;
          column_name: string;
          foreign_table_name: string;
          foreign_column_name: string;
          constraint_name: string;
        }>(`
          SELECT
            tc.table_name,
            kcu.column_name,
            ccu.table_name AS foreign_table_name,
            ccu.column_name AS foreign_column_name,
            tc.constraint_name
          FROM information_schema.table_constraints tc
          JOIN information_schema.key_column_usage kcu
            ON tc.constraint_name = kcu.constraint_name
          JOIN information_schema.constraint_column_usage ccu
            ON ccu.constraint_name = tc.constraint_name
          WHERE tc.table_schema = $1 AND tc.constraint_type = 'FOREIGN KEY'
        `, [schemaName]);

        return relationships.map(rel => ({
          fromTable: rel.table_name,
          fromColumn: rel.column_name,
          toTable: rel.foreign_table_name,
          toColumn: rel.foreign_column_name,
          constraintName: rel.constraint_name,
        }));

      default:
        return [];
    }
  }
}