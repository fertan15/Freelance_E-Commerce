import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    gigId: z.string().uuid('Valid gigId is required'),
    tier: z.enum(['BASIC', 'STANDARD', 'PREMIUM']),
    requirements: z.string().trim().max(3000).optional(),
  }),
});

export const orderIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid order ID format'),
  }),
});

export const deliverOrderSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid order ID format'),
  }),
  body: z.object({
    deliveryNote: z.string().trim().max(2000).optional(),
  }),
});

export const listOrdersSchema = z.object({
  query: z.object({
    status: z.enum(['PENDING', 'IN_PROGRESS', 'DELIVERED', 'COMPLETED', 'CANCELLED']).optional(),
    sourceType: z.enum(['GIG_DIRECT', 'JOB_PROPOSAL']).optional(),
    role: z.enum(['client', 'freelancer']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }),
});

export const downloadDeliverableSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid order ID format'),
  }),
  query: z.object({
    token: z.string().min(16, 'Missing download signature token'),
    expires: z.coerce.number().int().positive('Missing expiration timestamp'),
  }),
});
