import { Command } from 'commander';
import { output } from '../utils/output';

export const diffCommand = new Command('diff')
  .argument('<sandbox>', 'Sandbox ID')
  .option('--since <snapshot>', 'Compare since snapshot', 'base')
  .description('Show changes since a snapshot')
  .action(async (sandbox: string, options) => {
    output.info(`Showing changes in ${sandbox} since ${options.since}`);
    output.table([
      ['users', 'INSERT', '5 rows'],
      ['orders', 'UPDATE', '2 rows'],
      ['products', 'DELETE', '1 row']
    ], ['Table', 'Operation', 'Count']);
  });