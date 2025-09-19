import { Command } from 'commander';
import chalk from 'chalk';
import { ApiClient } from '../utils/api';
import { output } from '../utils/output';

interface TableInfo {
  name: string;
  schema?: string;
  rowCount: number;
  estimatedSize?: string;
  columns: Array<{
    name: string;
    type: string;
    nullable: boolean;
    isPrimaryKey?: boolean;
    isForeignKey?: boolean;
  }>;
}

interface DatabasePlan {
  database: string;
  totalTables: number;
  totalRows: number;
  estimatedSize: string;
  tables: TableInfo[];
}

export const planCommand = new Command('plan')
  .description('Analyze database structure and create extraction plan')
  .argument('<source>', 'Source name or ID to analyze')
  .option('--detailed', 'Show detailed column information')
  .action(async (source: string, options) => {
    const api = new ApiClient();

    if (!api.isAuthenticated()) {
      output.error('Please login first: sandboxdb login');
      return;
    }

    output.startSpinner(`Analyzing database structure for "${source}"...`);

    try {
      const response = await api.get<{
        source: { id: string; name: string; type: string };
        plan: DatabasePlan;
      }>(`/sources/${source}/plan`);

      if (response.success && response.data) {
        output.stopSpinner(true, `Analysis complete for "${response.data.source.name}"`);

        const { source: sourceInfo, plan } = response.data;

        // Display summary header
        output.log('');
        output.log(chalk.bold.cyan(`📊 Database Extraction Plan`));
        output.log('');
        output.log(chalk.bold(`Database: `) + chalk.cyan(plan.database));
        output.log(chalk.bold(`Source: `) + chalk.cyan(sourceInfo.name) + chalk.gray(` (${sourceInfo.type.toUpperCase()})`));
        output.log(chalk.bold(`Tables: `) + chalk.yellow(plan.totalTables.toLocaleString()));
        output.log(chalk.bold(`Total Rows: `) + chalk.green(plan.totalRows.toLocaleString()));
        output.log(chalk.bold(`Estimated Size: `) + chalk.magenta(plan.estimatedSize));
        output.log('');

        // Display tables
        if (plan.tables.length === 0) {
          output.warn('No tables found in this database');
          return;
        }

        // Sort tables by row count (descending)
        const sortedTables = plan.tables.sort((a, b) => b.rowCount - a.rowCount);

        if (options.detailed) {
          // Detailed view with column information
          for (const table of sortedTables) {
            const tableName = table.schema ? `${table.schema}.${table.name}` : table.name;

            output.log(chalk.bold.white(`🗃️  ${tableName}`));
            output.log(`   ${chalk.gray('Rows:')} ${chalk.yellow(table.rowCount.toLocaleString())}`);
            output.log(`   ${chalk.gray('Columns:')} ${chalk.cyan(table.columns.length)}`);

            if (table.columns.length > 0) {
              output.log(`   ${chalk.gray('Schema:')}`);

              const columnData = table.columns.map(col => {
                const name = col.isPrimaryKey ? chalk.bold.yellow(`${col.name} 🔑`) :
                            col.isForeignKey ? chalk.bold.blue(`${col.name} 🔗`) :
                            col.name;
                const type = chalk.dim(col.type);
                const nullable = col.nullable ? chalk.gray('NULL') : chalk.green('NOT NULL');

                return [
                  `     ${name}`,
                  type,
                  nullable
                ];
              });

              output.table(columnData, [
                chalk.gray('Column'),
                chalk.gray('Type'),
                chalk.gray('Nullable')
              ]);
            }

            output.log('');
          }
        } else {
          // Summary table view
          const tableData = sortedTables.map(table => {
            const tableName = table.schema ? `${table.schema}.${table.name}` : table.name;
            const nameDisplay = chalk.bold.cyan(tableName);
            const rowCountDisplay = table.rowCount > 0 ?
              chalk.green(table.rowCount.toLocaleString()) :
              chalk.gray('0');
            const columnsDisplay = chalk.dim(table.columns.length.toString());

            // Show key indicators
            const hasKeys = table.columns.some(c => c.isPrimaryKey || c.isForeignKey);
            const keyIndicator = hasKeys ? chalk.yellow('🔑') : chalk.gray('-');

            return [
              nameDisplay,
              rowCountDisplay,
              columnsDisplay,
              keyIndicator
            ];
          });

          output.table(tableData, [
            chalk.bold('Table'),
            chalk.bold('Rows'),
            chalk.bold('Columns'),
            chalk.bold('Keys')
          ]);
        }

        // Show extraction suggestions
        output.log('');
        output.log(chalk.bold.green('💡 Next Steps:'));

        const largestTables = sortedTables.slice(0, 3).map(t =>
          t.schema ? `${t.schema}.${t.name}` : t.name
        );

        if (largestTables.length > 0) {
          output.log(chalk.gray('   Extract largest tables:'));
          output.log(chalk.cyan(`   sandboxdb extract ${sourceInfo.name} --tables ${largestTables.join(',')}`));
        }

        if (!options.detailed) {
          output.log(chalk.gray('   View detailed schema:'));
          output.log(chalk.cyan(`   sandboxdb plan ${sourceInfo.name} --detailed`));
        }

        output.log('');

      } else {
        output.stopSpinner(false, response.error || 'Failed to analyze database');
      }
    } catch (error) {
      output.stopSpinner(false, 'Failed to analyze database');
      output.error(error instanceof Error ? error.message : 'Unknown error');
    }
  });