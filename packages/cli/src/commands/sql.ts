import { Command } from 'commander';
import { output } from '../utils/output';

export const sqlCommand = new Command('sql')
  .argument('<sandbox>', 'Sandbox ID')
  .option('--file <file>', 'SQL file to execute')
  .option('--query <query>', 'SQL query to execute')
  .description('Execute SQL against a sandbox')
  .action(async (sandbox: string, options) => {
    if (options.file) {
      output.info(`Executing SQL file ${options.file} on ${sandbox}`);
    } else if (options.query) {
      output.info(`Executing query on ${sandbox}: ${options.query}`);
    } else {
      output.error('Please provide either --file or --query');
    }
  });