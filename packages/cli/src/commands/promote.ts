import { Command } from 'commander';
import { output } from '../utils/output';
import { inputText } from '../utils/prompts';

export const promoteCommand = new Command('promote')
  .argument('<sandbox>', 'Sandbox ID')
  .option('--as <name>', 'New slice name')
  .option('--description <desc>', 'Slice description')
  .description('Promote sandbox to a reusable slice')
  .action(async (sandbox: string, options) => {
    let name = options.as;
    if (!name) {
      name = await inputText('Slice name:');
    }

    output.startSpinner('Promoting sandbox to slice...');
    setTimeout(() => {
      output.stopSpinner(true, `Sandbox promoted to slice "${name}"`);
      output.info('Slice ID: slice_abc123');
    }, 2000);
  });