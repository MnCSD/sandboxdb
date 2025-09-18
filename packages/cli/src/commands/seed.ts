import { Command } from 'commander';
import { output } from '../utils/output';

export const seedCommand = new Command('seed')
  .argument('<sandbox>', 'Sandbox ID')
  .requiredOption('--table <table>', 'Table to seed')
  .option('--rows <count>', 'Number of rows to generate', '50')
  .option('--profile <profile>', 'Data generation profile', 'demo-people')
  .description('Generate synthetic data for a table')
  .action(async (sandbox: string, options) => {
    output.info(`Seeding ${options.rows} rows into ${options.table}`);
    output.info(`Sandbox: ${sandbox}, Profile: ${options.profile}`);
  });