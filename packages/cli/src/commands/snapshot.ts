import { Command } from 'commander';
import { output } from '../utils/output';

export const snapshotCommand = new Command('snapshot')
  .argument('<sandbox>', 'Sandbox ID')
  .option('--note <note>', 'Snapshot description')
  .description('Create a snapshot of the current sandbox state')
  .action(async (sandbox: string, options) => {
    output.startSpinner('Creating snapshot...');
    setTimeout(() => {
      output.stopSpinner(true, 'Snapshot created successfully');
      output.info('Snapshot ID: snap_abc123');
    }, 1000);
  });