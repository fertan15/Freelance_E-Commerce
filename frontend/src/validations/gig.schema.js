import { z } from 'zod';

export const gigSchema = z.object({
  title: z.string().trim().min(5).max(150),
  description: z.string().trim().min(20).max(5000),
  category: z.string().trim().min(2).max(80),
  tags: z.string().optional().refine((value) => {
    const tags = (value || '').split(',').map((tag) => tag.trim()).filter(Boolean);
    return tags.length <= 15 && tags.every((tag) => tag.length <= 40);
  }, 'Use up to 15 tags, each no longer than 40 characters.'),
  priceBasic: z.coerce.number().positive(),
  priceStandard: z.coerce.number().positive(),
  pricePremium: z.coerce.number().positive(),
  deliveryDays: z.coerce.number().int().min(1).max(180),
}).refine((value) => value.priceBasic <= value.priceStandard && value.priceStandard <= value.pricePremium, {
  message: 'Keep prices in ascending order: Basic, Standard, Premium.',
  path: ['priceStandard'],
});
