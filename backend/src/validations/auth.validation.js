import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    password: z.string().min(8, 'Password must be at least 8 characters').max(100),
    role: z.enum(['CLIENT', 'FREELANCER'], {
      errorMap: () => ({ message: 'Role must be either CLIENT or FREELANCER' }),
    }),
    bio: z.string().trim().max(1000).optional(),
    skills: z.array(z.string().trim().min(1).max(50)).max(20).optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const updateProfileSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(100).optional(),
      bio: z.string().trim().max(1000).nullable().optional(),
      skills: z.array(z.string().trim().min(1).max(50)).max(20).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one profile field must be provided for update.',
    }),
});

export const userIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid user ID format'),
  }),
});
