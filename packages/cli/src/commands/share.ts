import { Command } from 'commander';
import { ApiClient } from '../utils/api';
import { output } from '../utils/output';

export const shareCommand = new Command('share')
  .argument('<slice>', 'Slice ID or file path')
  .option('--ttl <hours>', 'Time to live in hours', '24')
  .option('--mode <mode>', 'Sandbox mode (readonly, writable)', 'readonly')
  .option('--name <name>', 'Sandbox name')
  .description('Share a slice as an ephemeral sandbox')
  .action(async (slice: string, options) => {
    const api = new ApiClient();

    if (!api.isAuthenticated()) {
      output.error('Please login first: sandboxdb login');
      return;
    }

    // Implementation stub
    output.startSpinner('Creating sandbox...');
    // Simulate API call
    setTimeout(() => {
      output.stopSpinner(true, 'Sandbox created successfully');
      output.success('Sandbox URL: https://sandboxdb.com/sbx_abc123');
      output.info('Connection string: postgres://user:pass@host/sbx_abc123');
    }, 2000);
  });