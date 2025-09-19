import { FastifyInstance } from 'fastify';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { neon } from '@neondatabase/serverless';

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
  const sql = neon(process.env.DATABASE_URL!);

  fastify.post('/login', async (request, reply) => {
    try {
      const { email, password } = loginSchema.parse(request.body);

      // Query database for user
      const users = await sql`
        SELECT id, email, name, role, plan, password_hash, is_active
        FROM users
        WHERE email = ${email}
        LIMIT 1
      `;

      const user = users[0];
      if (!user || !user.is_active) {
        return reply.status(401).send({
          success: false,
          error: 'Invalid credentials',
        });
      }

      // Verify password
      const isValid = await bcrypt.compare(password, user.password_hash);

      if (!isValid) {
        return reply.status(401).send({
          success: false,
          error: 'Invalid credentials',
        });
      }

      // Update last login time
      await sql`
        UPDATE users
        SET last_login_at = NOW()
        WHERE id = ${user.id}
      `;

      const userPayload = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        plan: user.plan,
      };

      const token = fastify.jwt.sign(userPayload, { expiresIn: '7d' });

      return {
        success: true,
        data: {
          token,
          user: userPayload,
        },
      };
    } catch (error) {
      console.error('Login error:', error);
      return reply.status(400).send({
        success: false,
        error: 'Invalid request data',
      });
    }
  });

  fastify.post('/register', async (request, reply) => {
    try {
      const { email, password, name } = registerSchema.parse(request.body);

      // Check if user already exists
      const existingUsers = await sql`
        SELECT id FROM users WHERE email = ${email} LIMIT 1
      `;

      if (existingUsers.length > 0) {
        return reply.status(400).send({
          success: false,
          error: 'User already exists',
        });
      }

      // Create user in database
      const hashedPassword = await bcrypt.hash(password, 10);
      const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const [newUser] = await sql`
        INSERT INTO users (id, email, name, password_hash, role, plan, is_active)
        VALUES (${userId}, ${email}, ${name || email.split('@')[0]}, ${hashedPassword}, 'user', 'free', true)
        RETURNING id, email, name, role, plan
      `;

      // Create default quota for the user
      await sql`
        INSERT INTO user_quotas (
          user_id, plan, max_sources, max_slices_per_month, max_storage_gb,
          max_sandboxes, max_sandbox_ttl, current_sources, current_slices_this_month,
          current_storage_gb, current_sandboxes
        )
        VALUES (
          ${userId}, 'free', 1, 5, 1, 1, 24, 0, 0, 0, 0
        )
      `;

      const userPayload = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        plan: newUser.plan,
      };

      const token = fastify.jwt.sign(userPayload, { expiresIn: '7d' });

      return {
        success: true,
        data: {
          token,
          user: userPayload,
        },
      };
    } catch (error) {
      console.error('Registration error:', error);
      return reply.status(400).send({
        success: false,
        error: 'Registration failed',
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