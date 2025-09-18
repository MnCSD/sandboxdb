import type { SchemaInfo, RelationshipInfo } from '@sandboxdb/types';

export class RelationshipResolver {
  resolveRelatedTables(baseTables: string[], schema: SchemaInfo): string[] {
    const allTables = new Set(baseTables);
    const toProcess = [...baseTables];

    while (toProcess.length > 0) {
      const currentTable = toProcess.pop()!;
      const relatedTables = this.getDirectlyRelatedTables(currentTable, schema.relationships);

      for (const relatedTable of relatedTables) {
        if (!allTables.has(relatedTable)) {
          allTables.add(relatedTable);
          toProcess.push(relatedTable);
        }
      }
    }

    return Array.from(allTables);
  }

  private getDirectlyRelatedTables(tableName: string, relationships: RelationshipInfo[]): string[] {
    const related = new Set<string>();

    for (const rel of relationships) {
      if (rel.fromTable === tableName) {
        related.add(rel.toTable);
      }
      if (rel.toTable === tableName) {
        related.add(rel.fromTable);
      }
    }

    return Array.from(related);
  }

  getTableDependencies(tableName: string, relationships: RelationshipInfo[]): string[] {
    // Tables that this table depends on (foreign key references)
    return relationships
      .filter(rel => rel.fromTable === tableName)
      .map(rel => rel.toTable);
  }

  getTableDependents(tableName: string, relationships: RelationshipInfo[]): string[] {
    // Tables that depend on this table
    return relationships
      .filter(rel => rel.toTable === tableName)
      .map(rel => rel.fromTable);
  }

  resolveDependencyOrder(tables: string[], relationships: RelationshipInfo[]): string[] {
    const visited = new Set<string>();
    const visiting = new Set<string>();
    const result: string[] = [];

    const visit = (table: string) => {
      if (visiting.has(table)) {
        // Circular dependency detected - continue anyway
        return;
      }
      if (visited.has(table)) {
        return;
      }

      visiting.add(table);

      // Visit dependencies first
      const dependencies = this.getTableDependencies(table, relationships);
      for (const dep of dependencies) {
        if (tables.includes(dep)) {
          visit(dep);
        }
      }

      visiting.delete(table);
      visited.add(table);
      result.push(table);
    };

    for (const table of tables) {
      visit(table);
    }

    return result;
  }
}