import { FastifyInstance } from 'fastify';
import bcrypt from 'bcrypt';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
});

export async function authRoutes(fastify: FastifyInstance) {
  fastify.post('/login', async (request, reply) => {
    try {
      const { email, password } = loginSchema.parse(request.body);

      // In a real app, would query database for user
      const mockUser = {
        id: '1',
        email,
        name: 'Demo User',
        role: 'user' as const,
        plan: 'free' as const,
      };

      // In a real app, would verify password
      const isValid = await bcrypt.compare(password, await bcrypt.hash('password', 10));

      if (!isValid) {
        return reply.status(401).send({
          success: false,
          error: 'Invalid credentials',
        });
      }

      const token = fastify.jwt.sign(mockUser, { expiresIn: '7d' });

      return {
        success: true,
        data: {
          token,
          user: mockUser,
        },
      };
    } catch (error) {
      return reply.status(400).send({
        success: false,
        error: 'Invalid request data',
      });
    }
  });

  fastify.post('/register', async (request, reply) => {
    try {
      const { email, password, name } = registerSchema.parse(request.body);

      // In a real app, would create user in database
      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = {
        id: '1',
        email,
        name: name || email.split('@')[0],
        role: 'user' as const,
        plan: 'free' as const,
      };

      const token = fastify.jwt.sign(newUser, { expiresIn: '7d' });

      return {
        success: true,
        data: {
          token,
          user: newUser,
        },
      };
    } catch (error) {
      return reply.status(400).send({
        success: false,
        error: 'Invalid request data',
      });
    }
  });

  fastify.get('/me', async (request, reply) => {
    return {
      success: true,
      data: (request as any).user,
    };
  });
}