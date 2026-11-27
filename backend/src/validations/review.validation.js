import { z } from 'zod';

export const createReviewSchema = z.object({
  body: z.object({
    orderId: z.string().uuid('Valid orderId is required'),
    rating: z.coerce.number().int().min(1, 'Rating must be between 1 and 5').max(5),
    comment: z.string().trim().min(3, 'Comment must be at least 3 characters').max(2000),
  }),
});

export const freelancerReviewsParamSchema = z.object({
  params: z.object({
    freelancerId: z.string().uuid('Invalid freelancer ID format'),
  }),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }),
});
