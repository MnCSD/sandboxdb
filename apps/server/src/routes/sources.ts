import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { DatabaseSource, CreateSourceRequest } from '@sandboxdb/types';

const createSourceSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['postgres', 'mysql']),
  connectionUrl: z.string().min(1),
  isReadOnly: z.boolean().optional().default(true),
});

export async function sourcesRoutes(fastify: FastifyInstance) {
  // Mock data - in real app would come from database
  const mockSources: DatabaseSource[] = [
    {
      id: 'src_1',
      name: 'production',
      type: 'postgres',
      connectionUrl: 'postgres://readonly@prod.example.com/mydb',
      isReadOnly: true,
      createdAt: new Date('2025-01-01'),
      updatedAt: new Date('2025-01-01'),
    },
  ];

  fastify.get('/', async (request, reply) => {
    return {
      success: true,
      data: mockSources,
    };
  });

  fastify.post('/', async (request, reply) => {
    try {
      const sourceData = createSourceSchema.parse(request.body);

      // In real app, would test connection and save to database
      const newSource: DatabaseSource = {
        id: `src_${Date.now()}`,
        ...sourceData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockSources.push(newSource);

      return {
        success: true,
        data: newSource,
      };
    } catch (error) {
      return reply.status(400).send({
        success: false,
        error: 'Invalid source data',
      });
    }
  });

  fastify.get('/:sourceId/tables', async (request, reply) => {
    const { sourceId } = request.params as { sourceId: string };

    // Mock table data
    const mockTables = [
      { name: 'users', rowCount: 1500 },
      { name: 'orders', rowCount: 8200 },
      { name: 'products', rowCount: 450 },
      { name: 'payments', rowCount: 7800 },
    ];

    return {
      success: true,
      data: mockTables,
    };
  });

  fastify.post('/:sourceId/test', async (request, reply) => {
    const { sourceId } = request.params as { sourceId: string };

    // Mock connection test - support both ID and name lookup
    const source = mockSources.find(s => s.id === sourceId || s.name === sourceId);
    if (!source) {
      return reply.status(404).send({
        success: false,
        error: 'Source not found',
      });
    }

    // Simulate connection test delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
      success: true,
      message: 'Connection successful',
    };
  });

  fastify.delete('/:sourceId', async (request, reply) => {
    const { sourceId } = request.params as { sourceId: string };

    const index = mockSources.findIndex(s => s.id === sourceId || s.name === sourceId);
    if (index === -1) {
      return reply.status(404).send({
        success: false,
        error: 'Source not found',
      });
    }

    mockSources.splice(index, 1);

    return {
      success: true,
      message: 'Source deleted',
    };
  });
}