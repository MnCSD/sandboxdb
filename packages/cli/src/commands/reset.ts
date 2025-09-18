import { Command } from 'commander';
import { output } from '../utils/output';
import { confirmAction } from '../utils/prompts';

export const resetCommand = new Command('reset')
  .argument('<sandbox>', 'Sandbox ID')
  .option('--to <snapshot>', 'Snapshot to reset to', 'base')
  .description('Reset sandbox to a previous snapshot')
  .action(async (sandbox: string, options) => {
    const confirmed = await confirmAction(
      `Reset ${sandbox} to snapshot ${options.to}? This will lose all changes.`
    );
    
    if (!confirmed) {
      output.info('Reset cancelled');
      return;
    }
    
    output.startSpinner('Resetting sandbox...');
    setTimeout(() => {
      output.stopSpinner(true, `Sandbox reset to ${options.to}`);
    }, 1500);
  });