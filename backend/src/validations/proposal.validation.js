import { z } from 'zod';

export const jobProposalsParamSchema = z.object({
  params: z.object({
    jobId: z.string().uuid('Invalid job ID format'),
  }),
});

export const createProposalSchema = z.object({
  params: z.object({
    jobId: z.string().uuid('Invalid job ID format'),
  }),
  body: z.object({
    coverLetter: z.string().trim().min(15, 'Cover letter must be at least 15 characters').max(4000),
    proposedPrice: z.coerce.number().positive('Proposed price must be positive'),
    deliveryDays: z.coerce.number().int().min(1).max(365),
  }),
});

export const proposalIdParamSchema = z.object({
  params: z.object({
    proposalId: z.string().uuid('Invalid proposal ID format'),
  }),
});
