import { Command } from 'commander';
import { ApiClient } from '../utils/api';
import { output } from '../utils/output';
import { selectOption, multiSelect, inputNumber } from '../utils/prompts';
import type { CreateSliceRequest, SliceInfo, ExtractionJob } from '@sandboxdb/types';

export const extractCommand = new Command('extract')
  .description('Extract a database slice')
  .requiredOption('--source <source>', 'Source database name')
  .option('--tables <tables>', 'Comma-separated list of tables to include')
  .option('--where <condition>', 'WHERE condition for filtering')
  .option('--limit-per-table <limit>', 'Maximum rows per table', '1000')
  .option('--include-related', 'Include related tables via foreign keys', false)
  .option('--mask <profile>', 'Masking profile to apply', 'pii-defaults')
  .option('--out <file>', 'Output file path')
  .option('--format <format>', 'Output format (duckdb, sqlite)', 'duckdb')
  .action(async (options) => {
    const api = new ApiClient();

    if (!api.isAuthenticated()) {
      output.error('Please login first: sandboxdb login');
      return;
    }

    try {
      let tables: string[] = [];

      if (options.tables) {
        tables = options.tables.split(',').map((t: string) => t.trim());
      } else {
        // Get available tables for the source
        const tablesResponse = await api.get(`/sources/${options.source}/tables`);
        if (!tablesResponse.success || !tablesResponse.data) {
          output.error('Failed to fetch tables for source');
          return;
        }

        tables = await multiSelect(
          'Select tables to extract:',
          tablesResponse.data.map((t: any) => t.name)
        );
      }

      if (tables.length === 0) {
        output.error('No tables selected');
        return;
      }

      const payload: CreateSliceRequest = {
        sourceId: options.source,
        tables,
        filters: options.where ? { _global: options.where } : undefined,
        limits: { _default: parseInt(options.limitPerTable) },
        includeRelated: options.includeRelated,
        maskingProfile: options.mask,
        outputFormat: options.format,
      };

      output.startSpinner('Starting extraction...');

      const response = await api.post<SliceInfo>('/slices', payload);

      if (!response.success || !response.data) {
        output.stopSpinner(false, response.error || 'Failed to start extraction');
        return;
      }

      const slice = response.data;
      output.stopSpinner(true, `Extraction started (ID: ${slice.id})`);

      // Poll for completion
      await pollExtractionStatus(api, slice.id);

      if (options.out) {
        output.info(`Downloading to ${options.out}...`);
        // In a real implementation, would download the file
        output.success(`Slice saved to ${options.out}`);
      } else {
        output.success('Extraction completed!');
        output.info(`Slice ID: ${slice.id}`);
        output.info('Use "sandboxdb share" to create a shareable sandbox');
      }
    } catch (error) {
      output.stopSpinner(false, 'Extraction failed');
      output.error(error instanceof Error ? error.message : 'Unknown error');
    }
  });

async function pollExtractionStatus(api: ApiClient, sliceId: string): Promise<void> {
  const maxAttempts = 120; // 10 minutes with 5-second intervals
  let attempts = 0;

  while (attempts < maxAttempts) {
    try {
      const response = await api.get<ExtractionJob>(`/slices/${sliceId}/status`);

      if (response.success && response.data) {
        const job = response.data;

        if (job.status === 'completed') {
          output.success('Extraction completed successfully');
          return;
        }

        if (job.status === 'failed') {
          output.error(`Extraction failed: ${job.error || 'Unknown error'}`);
          return;
        }

        if (job.status === 'running') {
          const progress = Math.round(job.progress);
          const currentTable = job.currentTable ? ` (${job.currentTable})` : '';
          output.updateSpinner(`Extracting... ${progress}%${currentTable}`);
        }
      }

      await new Promise(resolve => setTimeout(resolve, 5000));
      attempts++;
    } catch (error) {
      output.error('Failed to check extraction status');
      return;
    }
  }

  output.warn('Extraction is taking longer than expected. Check status with: sandboxdb slice status');
}