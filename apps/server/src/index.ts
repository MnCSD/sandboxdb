import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
// import multipart from '@fastify/multipart';
import { authRoutes } from './routes/auth';
import { sourcesRoutes } from './routes/sources';
import { slicesRoutes } from './routes/slices';
import { sandboxesRoutes } from './routes/sandboxes';
import { authMiddleware } from './middleware/auth';

const server = Fastify({
  logger: true,
});

async function start() {
  try {
    // Register plugins
    await server.register(cors, {
      origin: process.env.CORS_ORIGIN || ['http://localhost:3000', 'http://localhost:3002'],
      credentials: true,
    });

    await server.register(jwt, {
      secret: process.env.JWT_SECRET || 'your-secret-key',
    });

    // await server.register(multipart);

    // Register middleware
    server.addHook('onRequest', authMiddleware);

    // Register routes
    await server.register(authRoutes, { prefix: '/api/auth' });
    await server.register(sourcesRoutes, { prefix: '/api/sources' });
    await server.register(slicesRoutes, { prefix: '/api/slices' });
    await server.register(sandboxesRoutes, { prefix: '/api/sandboxes' });

    // Health check
    server.get('/health', async (request, reply) => {
      return { status: 'ok', timestamp: new Date().toISOString() };
    });

    const port = parseInt(process.env.PORT || '3001');
    const host = process.env.HOST || '0.0.0.0';

    await server.listen({ port, host });
    console.log(`🚀 SandboxDB server running on http://${host}:${port}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}

start();