import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { SandboxInfo, CreateSandboxRequest } from '@sandboxdb/types';

const createSandboxSchema = z.object({
  sliceId: z.string(),
  name: z.string(),
  mode: z.enum(['readonly', 'writable']),
  ttl: z.number().min(1).max(168), // 1 hour to 1 week
});

export async function sandboxesRoutes(fastify: FastifyInstance) {
  const mockSandboxes: SandboxInfo[] = [];

  fastify.get('/', async (request, reply) => {
    return {
      success: true,
      data: mockSandboxes,
    };
  });

  fastify.post('/', async (request, reply) => {
    try {
      const sandboxData = createSandboxSchema.parse(request.body);

      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + sandboxData.ttl);

      const newSandbox: SandboxInfo = {
        id: `sbx_${Math.random().toString(36).substring(2, 15)}`,
        name: sandboxData.name,
        sliceId: sandboxData.sliceId,
        mode: sandboxData.mode,
        status: 'creating',
        postgresUrl: `postgres://sandbox:pass@db.sandboxdb.com:5432/${Math.random().toString(36).substring(2, 15)}`,
        ttl: sandboxData.ttl,
        expiresAt,
        createdAt: new Date(),
        updatedAt: new Date(),
        ownerId: (request as any).user.id,
      };

      mockSandboxes.push(newSandbox);

      // Simulate sandbox creation
      setTimeout(() => {
        newSandbox.status = 'active';
        newSandbox.updatedAt = new Date();
      }, 3000);

      return {
        success: true,
        data: newSandbox,
      };
    } catch (error) {
      return reply.status(400).send({
        success: false,
        error: 'Invalid sandbox data',
      });
    }
  });

  fastify.get('/:sandboxId', async (request, reply) => {
    const { sandboxId } = request.params as { sandboxId: string };
    const sandbox = mockSandboxes.find(s => s.id === sandboxId);

    if (!sandbox) {
      return reply.status(404).send({
        success: false,
        error: 'Sandbox not found',
      });
    }

    return {
      success: true,
      data: sandbox,
    };
  });

  fastify.delete('/:sandboxId', async (request, reply) => {
    const { sandboxId } = request.params as { sandboxId: string };
    const index = mockSandboxes.findIndex(s => s.id === sandboxId);

    if (index === -1) {
      return reply.status(404).send({
        success: false,
        error: 'Sandbox not found',
      });
    }

    mockSandboxes.splice(index, 1);

    return {
      success: true,
      message: 'Sandbox deleted',
    };
  });
}