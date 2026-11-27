import { z } from 'zod';

export const jobIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid job ID format'),
  }),
});

export const createJobSchema = z.object({
  body: z
    .object({
      title: z.string().trim().min(5, 'Title must be at least 5 characters').max(150),
      description: z.string().trim().min(20, 'Description must be at least 20 characters').max(5000),
      category: z.string().trim().min(2).max(80),
      requiredSkills: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
      budgetMin: z.coerce.number().positive(),
      budgetMax: z.coerce.number().positive(),
      deadlineDays: z.coerce.number().int().min(1).max(365),
    })
    .refine((data) => data.budgetMax >= data.budgetMin, {
      message: 'budgetMax must be greater than or equal to budgetMin',
      path: ['budgetMax'],
    }),
});

export const updateJobSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid job ID format'),
  }),
  body: z
    .object({
      title: z.string().trim().min(5).max(150).optional(),
      description: z.string().trim().min(20).max(5000).optional(),
      category: z.string().trim().min(2).max(80).optional(),
      requiredSkills: z.array(z.string().trim().min(1).max(50)).max(20).optional(),
      budgetMin: z.coerce.number().positive().optional(),
      budgetMax: z.coerce.number().positive().optional(),
      deadlineDays: z.coerce.number().int().min(1).max(365).optional(),
      status: z.enum(['OPEN', 'CANCELLED']).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided to update the job.',
    }),
});

export const listJobsSchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    category: z.string().trim().optional(),
    skill: z.string().trim().optional(),
    minBudget: z.coerce.number().nonnegative().optional(),
    maxBudget: z.coerce.number().positive().optional(),
    status: z.enum(['OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
    clientId: z.string().uuid().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }),
});
