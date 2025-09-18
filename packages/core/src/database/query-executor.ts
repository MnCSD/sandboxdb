import type { DatabaseConnection } from './connection-manager';
import type { QueryResult } from '@sandboxdb/types';

export class QueryExecutor {
  constructor(private connection: DatabaseConnection) {}

  async execute(query: string, params?: any[], timeout = 30000): Promise<QueryResult> {
    const startTime = Date.now();

    try {
      // Create a timeout promise
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Query timeout')), timeout);
      });

      // Execute query with timeout
      const queryPromise = this.connection.query(query, params);
      const rows = await Promise.race([queryPromise, timeoutPromise]);

      const executionTime = Date.now() - startTime;

      // Extract column names from first row
      const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

      // Convert rows to array format
      const rowsArray = rows.map(row => columns.map(col => row[col]));

      return {
        columns,
        rows: rowsArray,
        rowCount: rows.length,
        executionTime,
        affectedRows: this.getAffectedRows(query, rows.length),
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;
      throw {
        error: error instanceof Error ? error.message : 'Unknown error',
        executionTime,
      };
    }
  }

  private getAffectedRows(query: string, rowCount: number): number | undefined {
    const upperQuery = query.trim().toUpperCase();
    if (upperQuery.startsWith('INSERT') ||
        upperQuery.startsWith('UPDATE') ||
        upperQuery.startsWith('DELETE')) {
      return rowCount;
    }
    return undefined;
  }

  async executeTransaction(queries: string[]): Promise<QueryResult[]> {
    const results: QueryResult[] = [];

    // Start transaction
    await this.connection.query('BEGIN');

    try {
      for (const query of queries) {
        const result = await this.execute(query);
        results.push(result);
      }

      // Commit transaction
      await this.connection.query('COMMIT');
      return results;
    } catch (error) {
      // Rollback on error
      await this.connection.query('ROLLBACK');
      throw error;
    }
  }
}