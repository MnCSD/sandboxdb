export type DatabaseType = 'postgres' | 'mysql' | 'sqlite' | 'duckdb';

export interface DatabaseSource {
  id: string;
  name: string;
  type: DatabaseType;
  connectionUrl: string;
  isReadOnly: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TableInfo {
  name: string;
  schema: string;
  rowCount: number;
  columns: ColumnInfo[];
  foreignKeys: ForeignKeyInfo[];
  indexes: IndexInfo[];
}

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  defaultValue?: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
}

export interface ForeignKeyInfo {
  columnName: string;
  referencedTable: string;
  referencedColumn: string;
  constraintName: string;
}

export interface IndexInfo {
  name: string;
  columns: string[];
  isUnique: boolean;
  isPrimary: boolean;
}

export interface SchemaInfo {
  tables: TableInfo[];
  relationships: RelationshipInfo[];
}

export interface RelationshipInfo {
  fromTable: string;
  fromColumn: string;
  toTable: string;
  toColumn: string;
  constraintName: string;
}