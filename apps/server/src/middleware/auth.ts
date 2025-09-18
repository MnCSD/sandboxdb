import { FastifyRequest, FastifyReply } from 'fastify';

const publicRoutes = [
  '/health',
  '/api/auth/login',
  '/api/auth/register',
];

export async function authMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  // Skip auth for public routes
  if (publicRoutes.some(route => request.url.startsWith(route))) {
    return;
  }

  try {
    const token = request.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return reply.status(401).send({ error: 'Missing authorization token' });
    }

    const decoded = request.server.jwt.verify(token);
    (request as any).user = decoded;
  } catch (err) {
    return reply.status(401).send({ error: 'Invalid token' });
  }
}