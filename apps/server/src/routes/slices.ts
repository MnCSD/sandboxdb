import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { SliceInfo, CreateSliceRequest, ExtractionJob } from '@sandboxdb/types';

const createSliceSchema = z.object({
  sourceId: z.string(),
  name: z.string().optional(),
  tables: z.array(z.string()),
  filters: z.record(z.any()).optional(),
  limits: z.record(z.number()).optional(),
  includeRelated: z.boolean().optional(),
  maskingProfile: z.string().optional(),
  outputFormat: z.enum(['duckdb', 'sqlite']).optional().default('duckdb'),
});

export async function slicesRoutes(fastify: FastifyInstance) {
  const mockSlices: SliceInfo[] = [];
  const mockJobs: ExtractionJob[] = [];

  fastify.get('/', async (request, reply) => {
    return {
      success: true,
      data: mockSlices,
    };
  });

  fastify.post('/', async (request, reply) => {
    try {
      const sliceData = createSliceSchema.parse(request.body);

      const newSlice: SliceInfo = {
        id: `slice_${Date.now()}`,
        name: sliceData.name || `Extract from ${sliceData.sourceId}`,
        sourceId: sliceData.sourceId,
        manifest: {
          source: sliceData.sourceId,
          filters: sliceData.filters || {},
          limits: sliceData.limits || { _default: 1000 },
          maskingProfile: sliceData.maskingProfile || 'pii-defaults',
          tables: sliceData.tables.reduce((acc, table) => {
            acc[table] = sliceData.limits?.[table] || sliceData.limits?._default || 1000;
            return acc;
          }, {} as Record<string, number>),
          createdAt: new Date().toISOString(),
          hash: `sha256:${Math.random().toString(36)}`,
          includeRelated: sliceData.includeRelated || false,
          outputFormat: sliceData.outputFormat,
        },
        filePath: `/slices/${Date.now()}.${sliceData.outputFormat}`,
        fileSize: 0,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Create extraction job
      const job: ExtractionJob = {
        id: `job_${Date.now()}`,
        sliceId: newSlice.id,
        status: 'pending',
        progress: 0,
        totalRows: 0,
        processedRows: 0,
        startedAt: new Date(),
      };

      mockSlices.push(newSlice);
      mockJobs.push(job);

      // Simulate extraction process
      setTimeout(() => {
        job.status = 'running';
        job.totalRows = 5000;
        job.currentTable = 'users';
      }, 1000);

      setTimeout(() => {
        job.status = 'completed';
        job.progress = 100;
        job.processedRows = job.totalRows;
        job.completedAt = new Date();
        newSlice.status = 'completed';
        newSlice.fileSize = 1024 * 1024; // 1MB
      }, 10000);

      return {
        success: true,
        data: newSlice,
      };
    } catch (error) {
      return reply.status(400).send({
        success: false,
        error: 'Invalid slice data',
      });
    }
  });

  fastify.get('/:sliceId', async (request, reply) => {
    const { sliceId } = request.params as { sliceId: string };
    const slice = mockSlices.find(s => s.id === sliceId);

    if (!slice) {
      return reply.status(404).send({
        success: false,
        error: 'Slice not found',
      });
    }

    return {
      success: true,
      data: slice,
    };
  });

  fastify.get('/:sliceId/status', async (request, reply) => {
    const { sliceId } = request.params as { sliceId: string };
    const job = mockJobs.find(j => j.sliceId === sliceId);

    if (!job) {
      return reply.status(404).send({
        success: false,
        error: 'Job not found',
      });
    }

    return {
      success: true,
      data: job,
    };
  });
}