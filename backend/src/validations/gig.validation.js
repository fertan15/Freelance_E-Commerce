import { z } from 'zod';

export const gigIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid gig ID format'),
  }),
});

export const createGigSchema = z.object({
  body: z
    .object({
      title: z.string().trim().min(5, 'Title must be at least 5 characters').max(150),
      description: z.string().trim().min(20, 'Description must be at least 20 characters').max(5000),
      category: z.string().trim().min(2).max(80),
      tags: z.array(z.string().trim().min(1).max(40)).max(15).default([]),
      priceBasic: z.coerce.number().positive(),
      priceStandard: z.coerce.number().positive(),
      pricePremium: z.coerce.number().positive(),
      deliveryDays: z.coerce.number().int().min(1).max(180),
    })
    .refine(
      (data) => data.priceBasic <= data.priceStandard && data.priceStandard <= data.pricePremium,
      {
        message: 'Pricing must satisfy priceBasic <= priceStandard <= pricePremium',
        path: ['priceStandard'],
      }
    ),
});

export const updateGigSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid gig ID format'),
  }),
  body: z
    .object({
      title: z.string().trim().min(5).max(150).optional(),
      description: z.string().trim().min(20).max(5000).optional(),
      category: z.string().trim().min(2).max(80).optional(),
      tags: z.array(z.string().trim().min(1).max(40)).max(15).optional(),
      priceBasic: z.coerce.number().positive().optional(),
      priceStandard: z.coerce.number().positive().optional(),
      pricePremium: z.coerce.number().positive().optional(),
      deliveryDays: z.coerce.number().int().min(1).max(180).optional(),
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided to update the gig.',
    }),
});

export const listGigsSchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    category: z.string().trim().optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().positive().optional(),
    freelancerId: z.string().uuid().optional(),
    isActive: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
    sortBy: z.enum(['newest', 'price_asc', 'price_desc']).default('newest'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }),
});
