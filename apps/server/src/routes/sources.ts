import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { neon } from '@neondatabase/serverless';
import type { DatabaseSource, CreateSourceRequest } from '@sandboxdb/types';
import { testDatabaseConnection } from '../utils/connection-test';
import { inspectDatabase } from '../utils/database-inspector';

const createSourceSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['postgres', 'mysql']),
  connectionUrl: z.string().min(1),
  isReadOnly: z.boolean().optional().default(true),
});

export async function sourcesRoutes(fastify: FastifyInstance) {
  const sql = neon(process.env.DATABASE_URL!);

  fastify.get('/', async (request, reply) => {
    try {
      const user = (request as any).user;
      if (!user) {
        return reply.status(401).send({
          success: false,
          error: 'Authentication required',
        });
      }

      const sources = await sql`
        SELECT id, name, type, connection_url, is_read_only, created_at, updated_at
        FROM database_sources
        WHERE user_id = ${user.id}
        ORDER BY created_at DESC
      `;

      // Convert snake_case to camelCase for frontend compatibility
      const formattedSources = sources.map(source => ({
        id: source.id,
        name: source.name,
        type: source.type,
        connectionUrl: source.connection_url,
        isReadOnly: source.is_read_only,
        createdAt: source.created_at,
        updatedAt: source.updated_at,
      }));

      return {
        success: true,
        data: formattedSources,
      };
    } catch (error) {
      console.error('Error fetching sources:', error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to fetch sources',
      });
    }
  });

  fastify.post('/', async (request, reply) => {
    try {
      const user = (request as any).user;
      if (!user) {
        return reply.status(401).send({
          success: false,
          error: 'Authentication required',
        });
      }

      const sourceData = createSourceSchema.parse(request.body);

      // Check if user has reached their source quota (disabled for dev)
      // const quotas = await sql`
      //   SELECT max_sources, current_sources
      //   FROM user_quotas
      //   WHERE user_id = ${user.id}
      //   LIMIT 1
      // `;

      // const quota = quotas[0];
      // if (quota && quota.current_sources >= quota.max_sources) {
      //   return reply.status(400).send({
      //     success: false,
      //     error: 'Source quota exceeded',
      //   });
      // }

      // Check if source name already exists for this user
      const existingSources = await sql`
        SELECT id FROM database_sources
        WHERE user_id = ${user.id} AND name = ${sourceData.name}
        LIMIT 1
      `;

      if (existingSources.length > 0) {
        return reply.status(400).send({
          success: false,
          error: 'Source with this name already exists',
        });
      }

      // Test the connection before saving
      const testResult = await testDatabaseConnection(sourceData.connectionUrl, sourceData.type);
      if (!testResult.success) {
        return reply.status(400).send({
          success: false,
          error: `Connection test failed: ${testResult.message}`,
          details: testResult.error,
        });
      }

      const sourceId = `src_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const [newSource] = await sql`
        INSERT INTO database_sources (id, user_id, name, type, connection_url, is_read_only)
        VALUES (${sourceId}, ${user.id}, ${sourceData.name}, ${sourceData.type}, ${sourceData.connectionUrl}, ${sourceData.isReadOnly})
        RETURNING id, name, type, connection_url, is_read_only, created_at, updated_at
      `;

      // Update user quota (disabled for dev)
      // if (quota) {
      //   await sql`
      //     UPDATE user_quotas
      //     SET current_sources = current_sources + 1
      //     WHERE user_id = ${user.id}
      //   `;
      // }

      // Convert snake_case to camelCase for frontend compatibility
      const formattedSource = {
        id: newSource.id,
        name: newSource.name,
        type: newSource.type,
        connectionUrl: newSource.connection_url,
        isReadOnly: newSource.is_read_only,
        createdAt: newSource.created_at,
        updatedAt: newSource.updated_at,
      };

      return {
        success: true,
        data: formattedSource,
      };
    } catch (error) {
      console.error('Error creating source:', error);
      return reply.status(400).send({
        success: false,
        error: 'Failed to create source',
      });
    }
  });

  fastify.get('/:sourceId/tables', async (request, reply) => {
    try {
      const user = (request as any).user;
      if (!user) {
        return reply.status(401).send({
          success: false,
          error: 'Authentication required',
        });
      }

      const { sourceId } = request.params as { sourceId: string };

      // Verify user owns this source
      const sources = await sql`
        SELECT id, name, type, connection_url
        FROM database_sources
        WHERE id = ${sourceId} AND user_id = ${user.id}
        LIMIT 1
      `;

      if (sources.length === 0) {
        return reply.status(404).send({
          success: false,
          error: 'Source not found',
        });
      }

      // Mock table data for now - in real implementation would connect to the actual database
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
    } catch (error) {
      console.error('Error fetching tables:', error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to fetch tables',
      });
    }
  });

  fastify.post('/:sourceId/test', async (request, reply) => {
    try {
      const user = (request as any).user;
      if (!user) {
        return reply.status(401).send({
          success: false,
          error: 'Authentication required',
        });
      }

      const { sourceId } = request.params as { sourceId: string };

      // Find source by ID
      let sources = await sql`
        SELECT id, name, type, connection_url
        FROM database_sources
        WHERE user_id = ${user.id} AND id = ${sourceId}
        LIMIT 1
      `;

      // If not found by ID, try by name
      if (sources.length === 0) {
        sources = await sql`
          SELECT id, name, type, connection_url
          FROM database_sources
          WHERE user_id = ${user.id} AND name = ${sourceId}
          LIMIT 1
        `;
      }

      if (sources.length === 0) {
        return reply.status(404).send({
          success: false,
          error: 'Source not found',
        });
      }

      const source = sources[0];

      // Test the actual database connection
      const testResult = await testDatabaseConnection(source.connection_url, source.type);

      if (testResult.success) {
        return {
          success: true,
          message: testResult.message,
        };
      } else {
        return reply.status(400).send({
          success: false,
          error: testResult.message,
          details: testResult.error,
        });
      }
    } catch (error) {
      console.error('Error testing source:', error);
      return reply.status(500).send({
        success: false,
        error: 'Connection test failed',
      });
    }
  });

  fastify.delete('/:sourceId', async (request, reply) => {
    try {
      const user = (request as any).user;
      if (!user) {
        return reply.status(401).send({
          success: false,
          error: 'Authentication required',
        });
      }

      const { sourceId } = request.params as { sourceId: string };

      // Find source by ID
      let sources = await sql`
        SELECT id, name
        FROM database_sources
        WHERE user_id = ${user.id} AND id = ${sourceId}
        LIMIT 1
      `;

      // If not found by ID, try by name
      if (sources.length === 0) {
        sources = await sql`
          SELECT id, name
          FROM database_sources
          WHERE user_id = ${user.id} AND name = ${sourceId}
          LIMIT 1
        `;
      }

      if (sources.length === 0) {
        return reply.status(404).send({
          success: false,
          error: 'Source not found',
        });
      }

      const sourceToDelete = sources[0];

      // Delete the source
      await sql`
        DELETE FROM database_sources
        WHERE id = ${sourceToDelete.id}
      `;

      // Update user quota (disabled for dev)
      // await sql`
      //   UPDATE user_quotas
      //   SET current_sources = GREATEST(current_sources - 1, 0)
      //   WHERE user_id = ${user.id}
      // `;

      return {
        success: true,
        message: 'Source deleted',
      };
    } catch (error) {
      console.error('Error deleting source:', error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to delete source',
      });
    }
  });

  fastify.get('/:sourceId/plan', async (request, reply) => {
    try {
      const user = (request as any).user;
      if (!user) {
        return reply.status(401).send({
          success: false,
          error: 'Authentication required',
        });
      }

      const { sourceId } = request.params as { sourceId: string };

      // Find source by ID
      let sources = await sql`
        SELECT id, name, type, connection_url
        FROM database_sources
        WHERE user_id = ${user.id} AND id = ${sourceId}
        LIMIT 1
      `;

      // If not found by ID, try by name
      if (sources.length === 0) {
        sources = await sql`
          SELECT id, name, type, connection_url
          FROM database_sources
          WHERE user_id = ${user.id} AND name = ${sourceId}
          LIMIT 1
        `;
      }

      if (sources.length === 0) {
        return reply.status(404).send({
          success: false,
          error: 'Source not found',
        });
      }

      const source = sources[0];

      // Inspect the database to get real table information
      const plan = await inspectDatabase(source.connection_url, source.type);

      return {
        success: true,
        data: {
          source: {
            id: source.id,
            name: source.name,
            type: source.type
          },
          plan
        },
      };
    } catch (error) {
      console.error('Error creating database plan:', error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to create database plan',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });
}