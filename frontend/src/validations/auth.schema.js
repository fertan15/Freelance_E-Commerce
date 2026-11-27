import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.').toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
  email: z.string().trim().email('Enter a valid email address.').toLowerCase(),
  password: z.string().min(8, 'Use at least 8 characters.').max(100),
  role: z.enum(['CLIENT', 'FREELANCER']),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  bio: z.string().max(1000).optional(),
  skills: z.string().optional().refine((value) => {
    const skills = (value || '').split(',').map((skill) => skill.trim()).filter(Boolean);
    return skills.length <= 20 && skills.every((skill) => skill.length > 0 && skill.length <= 50);
  }, 'Use up to 20 skills, each no longer than 50 characters.'),
});
