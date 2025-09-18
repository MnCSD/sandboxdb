import { Command } from 'commander';
import { ApiClient } from '../utils/api';
import { output } from '../utils/output';

export const planCommand = new Command('plan')
  .description('Plan a database extraction')
  .requiredOption('--source <source>', 'Source database name')
  .option('--tables <tables>', 'Comma-separated list of tables')
  .option('--limit-per-table <limit>', 'Maximum rows per table', '1000')
  .option('--include-related', 'Include related tables', false)
  .action(async (options) => {
    const api = new ApiClient();

    if (!api.isAuthenticated()) {
      output.error('Please login first: sandboxdb login');
      return;
    }

    // Implementation stub
    output.info('Planning extraction...');
    output.info(`Source: ${options.source}`);
    if (options.tables) {
      output.info(`Tables: ${options.tables}`);
    }
    output.info(`Limit per table: ${options.limitPerTable}`);
    output.info(`Include related: ${options.includeRelated}`);
  });