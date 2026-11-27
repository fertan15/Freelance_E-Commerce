import { z } from 'zod';

export const generateGigSchema = z.object({
  body: z.object({
    skills: z.union([
      z.array(z.string().trim().min(1)).min(1, 'Provide at least one skill bullet point'),
      z.string().trim().min(3, 'Provide skill bullet points'),
    ]),
    targetAudience: z.string().trim().max(300).optional(),
    notes: z.string().trim().max(1000).optional(),
  }),
});

export const generateJobBriefSchema = z.object({
  body: z.object({
    idea: z.string().trim().min(10, 'Describe your project idea in at least 10 characters').max(2000),
    budgetHint: z.string().trim().max(100).optional(),
    timelineHint: z.string().trim().max(100).optional(),
  }),
});

export const matchRecommendationsSchema = z.object({
  body: z
    .object({
      jobRequestId: z.string().uuid('Invalid jobRequestId').optional(),
      freelancerId: z.string().uuid('Invalid freelancerId').optional(),
      limit: z.coerce.number().int().min(1).max(10).default(5),
    })
    .refine(
      (data) => Boolean(data.jobRequestId) !== Boolean(data.freelancerId),
      {
        message: 'Provide exactly one of jobRequestId or freelancerId.',
      }
    ),
});

export const summarizeReviewsSchema = z.object({
  params: z.object({
    freelancerId: z.string().uuid('Invalid freelancer ID format'),
  }),
});
