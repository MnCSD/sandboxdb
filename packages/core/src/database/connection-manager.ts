// Database drivers will be installed separately as needed
// import { Pool, Client } from 'pg';
// import mysql from 'mysql2/promise';
// import Database from 'better-sqlite3';
import type { DatabaseType, DatabaseSource } from '@sandboxdb/types';

export interface DatabaseConnection {
  query<T = any>(sql: string, params?: any[]): Promise<T[]>;
  close(): Promise<void>;
}

export class ConnectionManager {
  private connections = new Map<string, DatabaseConnection>();

  async getConnection(source: DatabaseSource): Promise<DatabaseConnection> {
    const existing = this.connections.get(source.id);
    if (existing) {
      return existing;
    }

    const connection = await this.createConnection(source);
    this.connections.set(source.id, connection);
    return connection;
  }

  private async createConnection(source: DatabaseSource): Promise<DatabaseConnection> {
    switch (source.type) {
      case 'postgres':
        return new PostgresConnection(source.connectionUrl);
      case 'mysql':
        return new MySQLConnection(source.connectionUrl);
      case 'sqlite':
        return new SQLiteConnection(source.connectionUrl);
      default:
        throw new Error(`Unsupported database type: ${source.type}`);
    }
  }

  async closeAll(): Promise<void> {
    await Promise.all(
      Array.from(this.connections.values()).map(conn => conn.close())
    );
    this.connections.clear();
  }
}

class PostgresConnection implements DatabaseConnection {
  constructor(connectionUrl: string) {
    throw new Error('PostgreSQL driver not installed. Run: npm install pg @types/pg');
  }

  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    throw new Error('PostgreSQL driver not installed');
  }

  async close(): Promise<void> {}
}

class MySQLConnection implements DatabaseConnection {
  constructor(connectionUrl: string) {
    throw new Error('MySQL driver not installed. Run: npm install mysql2');
  }

  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    throw new Error('MySQL driver not installed');
  }

  async close(): Promise<void> {}
}

class SQLiteConnection implements DatabaseConnection {
  constructor(connectionUrl: string) {
    throw new Error('SQLite driver not installed. Run: npm install better-sqlite3');
  }

  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    throw new Error('SQLite driver not installed');
  }

  async close(): Promise<void> {}
}