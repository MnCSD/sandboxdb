import type { DatabaseConnection } from '../database';
import type { SliceManifest, SchemaInfo } from '@sandboxdb/types';
import { MaskingEngine } from '../masking';
import { RelationshipResolver } from './relationship-resolver';

export interface ExtractionProgress {
  currentTable: string;
  processedRows: number;
  totalRows: number;
  progress: number;
}

export class DataExtractor {
  private maskingEngine = new MaskingEngine();
  private relationshipResolver = new RelationshipResolver();

  constructor(
    private sourceConnection: DatabaseConnection,
    private targetConnection: DatabaseConnection
  ) {}

  async extractSlice(
    manifest: SliceManifest,
    schema: SchemaInfo,
    onProgress?: (progress: ExtractionProgress) => void
  ): Promise<void> {
    const tablesToExtract = this.determineTablesToExtract(manifest, schema);
    const totalRows = await this.calculateTotalRows(tablesToExtract, manifest);

    let processedRows = 0;

    for (const tableName of tablesToExtract) {
      const limit = manifest.limits[tableName] || manifest.limits._default || 1000;

      onProgress?.({
        currentTable: tableName,
        processedRows,
        totalRows,
        progress: (processedRows / totalRows) * 100,
      });

      const extractedRows = await this.extractTable(
        tableName,
        manifest,
        schema,
        limit
      );

      processedRows += extractedRows;
    }

    onProgress?.({
      currentTable: '',
      processedRows: totalRows,
      totalRows,
      progress: 100,
    });
  }

  private determineTablesToExtract(manifest: SliceManifest, schema: SchemaInfo): string[] {
    const baseTables = manifest.tables ? Object.keys(manifest.tables) : [];

    if (!manifest.includeRelated) {
      return baseTables;
    }

    return this.relationshipResolver.resolveRelatedTables(baseTables, schema);
  }

  private async calculateTotalRows(tables: string[], manifest: SliceManifest): Promise<number> {
    let total = 0;
    for (const table of tables) {
      const limit = manifest.limits[table] || manifest.limits._default || 1000;
      const actualCount = await this.getTableRowCount(table);
      total += Math.min(limit, actualCount);
    }
    return total;
  }

  private async getTableRowCount(tableName: string): Promise<number> {
    const result = await this.sourceConnection.query<{ count: number }>(
      `SELECT COUNT(*) as count FROM "${tableName}"`
    );
    return result[0]?.count || 0;
  }

  private async extractTable(
    tableName: string,
    manifest: SliceManifest,
    schema: SchemaInfo,
    limit: number
  ): Promise<number> {
    const table = schema.tables.find(t => t.name === tableName);
    if (!table) {
      throw new Error(`Table ${tableName} not found in schema`);
    }

    // Build the extraction query
    const whereClause = this.buildWhereClause(tableName, manifest.filters);
    const orderClause = this.buildOrderClause(table);

    const query = `
      SELECT * FROM "${tableName}"
      ${whereClause ? `WHERE ${whereClause}` : ''}
      ${orderClause}
      LIMIT ${limit}
    `;

    const rows = await this.sourceConnection.query(query);

    // Apply masking if specified
    const maskedRows = manifest.maskingProfile
      ? rows.map(row => this.maskingEngine.maskRow(row, tableName, manifest.maskingProfile))
      : rows;

    // Insert into target database
    if (maskedRows.length > 0) {
      await this.insertRows(tableName, maskedRows, table.columns.map(c => c.name));
    }

    return maskedRows.length;
  }

  private buildWhereClause(tableName: string, filters?: Record<string, any>): string | null {
    if (!filters) return null;

    const conditions: string[] = [];

    // Global filter applies to all tables
    if (filters._global) {
      conditions.push(filters._global);
    }

    // Table-specific filters
    if (filters[tableName]) {
      conditions.push(filters[tableName]);
    }

    return conditions.length > 0 ? conditions.join(' AND ') : null;
  }

  private buildOrderClause(table: { columns: { name: string; isPrimaryKey: boolean }[] }): string {
    // Order by primary key if available, otherwise by first column
    const primaryKey = table.columns.find(c => c.isPrimaryKey);
    if (primaryKey) {
      return `ORDER BY "${primaryKey.name}"`;
    }

    if (table.columns.length > 0) {
      return `ORDER BY "${table.columns[0].name}"`;
    }

    return '';
  }

  private async insertRows(
    tableName: string,
    rows: any[],
    columnNames: string[]
  ): Promise<void> {
    if (rows.length === 0) return;

    const placeholders = columnNames.map((_, i) => `$${i + 1}`).join(', ');
    const query = `
      INSERT INTO "${tableName}" (${columnNames.map(c => `"${c}"`).join(', ')})
      VALUES (${placeholders})
    `;

    for (const row of rows) {
      const values = columnNames.map(col => row[col]);
      await this.targetConnection.query(query, values);
    }
  }
}