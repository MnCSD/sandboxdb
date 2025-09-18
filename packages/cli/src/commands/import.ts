import { Command } from 'commander';
import { output } from '../utils/output';

export const importCommand = new Command('import')
  .argument('<sandbox>', 'Sandbox ID')
  .requiredOption('--table <table>', 'Target table')
  .requiredOption('--file <file>', 'CSV file to import')
  .option('--mode <mode>', 'Import mode (insert, upsert, replace)', 'insert')
  .description('Import data from CSV into a table')
  .action(async (sandbox: string, options) => {
    output.info(`Importing ${options.file} into ${options.table}`);
    output.info(`Sandbox: ${sandbox}, Mode: ${options.mode}`);
  });