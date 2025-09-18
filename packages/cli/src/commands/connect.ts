import { Command } from 'commander';
import { output } from '../utils/output';

export const connectCommand = new Command('connect')
  .argument('<sandbox>', 'Sandbox ID')
  .description('Get connection details for a sandbox')
  .action(async (sandbox: string) => {
    output.info(`Connection details for sandbox: ${sandbox}`);
    output.info('postgres://user:pass@host/sandbox_db');
  });