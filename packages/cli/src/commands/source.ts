import { Command } from 'commander';
import { ApiClient } from '../utils/api';
import { output } from '../utils/output';
import { inputText, selectOption, confirmAction } from '../utils/prompts';
import type { DatabaseSource, CreateSourceRequest } from '@sandboxdb/types';

export const sourceCommand = new Command('source')
  .description('Manage database sources');

const addCommand = new Command('add')
  .argument('<name>', 'Source name')
  .option('--url <url>', 'Database connection URL')
  .option('--type <type>', 'Database type (postgres, mysql)')
  .option('--readonly', 'Mark as read-only source', true)
  .description('Add a new database source')
  .action(async (name: string, options) => {
    const api = new ApiClient();

    if (!api.isAuthenticated()) {
      output.error('Please login first: sandboxdb login');
      return;
    }

    try {
      let url = options.url;
      let type = options.type;

      if (!url) {
        url = await inputText('Database connection URL:');
      }

      if (!type) {
        type = await selectOption(
          'Database type:',
          ['postgres', 'mysql'],
          'postgres'
        );
      }

      const payload: CreateSourceRequest = {
        name,
        type,
        connectionUrl: url,
        isReadOnly: options.readonly,
      };

      output.startSpinner(`Testing connection to ${name}...`);

      const response = await api.post<DatabaseSource>('/sources', payload);

      if (response.success && response.data) {
        output.stopSpinner(true, `Source "${name}" added successfully`);
        output.info(`Source ID: ${response.data.id}`);
      } else {
        output.stopSpinner(false, response.error || 'Failed to add source');
      }
    } catch (error) {
      output.stopSpinner(false, 'Failed to add source');
      output.error(error instanceof Error ? error.message : 'Unknown error');
    }
  });

const listCommand = new Command('list')
  .description('List all database sources')
  .action(async () => {
    const api = new ApiClient();

    if (!api.isAuthenticated()) {
      output.error('Please login first: sandboxdb login');
      return;
    }

    try {
      const response = await api.get<DatabaseSource[]>('/sources');

      if (response.success && response.data) {
        if (response.data.length === 0) {
          output.info('No sources found. Add one with: sandboxdb source add');
          return;
        }

        const tableData = response.data.map(source => [
          source.name,
          source.type,
          source.isReadOnly ? 'Yes' : 'No',
          new Date(source.createdAt).toLocaleDateString(),
        ]);

        output.table(tableData, ['Name', 'Type', 'Read-only', 'Created']);
      } else {
        output.error(response.error || 'Failed to list sources');
      }
    } catch (error) {
      output.error(error instanceof Error ? error.message : 'Unknown error');
    }
  });

const removeCommand = new Command('remove')
  .argument('<name>', 'Source name to remove')
  .description('Remove a database source')
  .action(async (name: string) => {
    const api = new ApiClient();

    if (!api.isAuthenticated()) {
      output.error('Please login first: sandboxdb login');
      return;
    }

    const confirmed = await confirmAction(
      `Are you sure you want to remove source "${name}"?`
    );

    if (!confirmed) {
      output.info('Cancelled');
      return;
    }

    try {
      const response = await api.delete(`/sources/${name}`);

      if (response.success) {
        output.success(`Source "${name}" removed successfully`);
      } else {
        output.error(response.error || 'Failed to remove source');
      }
    } catch (error) {
      output.error(error instanceof Error ? error.message : 'Unknown error');
    }
  });

const testCommand = new Command('test')
  .argument('<name>', 'Source name to test')
  .description('Test connection to a database source')
  .action(async (name: string) => {
    const api = new ApiClient();

    if (!api.isAuthenticated()) {
      output.error('Please login first: sandboxdb login');
      return;
    }

    try {
      output.startSpinner(`Testing connection to ${name}...`);

      const response = await api.post(`/sources/${name}/test`);

      if (response.success) {
        output.stopSpinner(true, `Connection to "${name}" successful`);
      } else {
        output.stopSpinner(false, response.error || 'Connection failed');
      }
    } catch (error) {
      output.stopSpinner(false, 'Connection failed');
      output.error(error instanceof Error ? error.message : 'Unknown error');
    }
  });

sourceCommand.addCommand(addCommand);
sourceCommand.addCommand(listCommand);
sourceCommand.addCommand(removeCommand);
sourceCommand.addCommand(testCommand);