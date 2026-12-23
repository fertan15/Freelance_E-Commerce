import { z } from 'zod';

export const jobSchema = z.object({
  title: z.string().trim().min(5).max(150),
  description: z.string().trim().min(20).max(5000),
  category: z.string().trim().min(2).max(80),
  requiredSkills: z.string().optional().refine((value) => {
    const skills = (value || '').split(',').map((skill) => skill.trim()).filter(Boolean);
    return skills.length <= 20 && skills.every((skill) => skill.length <= 50);
  }, 'Use up to 20 skills, each no longer than 50 characters.'),
  budgetMin: z.coerce.number().positive(),
  budgetMax: z.coerce.number().positive(),
  deadlineDays: z.coerce.number().int().min(1).max(365),
}).refine((value) => value.budgetMax >= value.budgetMin, {
  message: 'Maximum budget must be at least the minimum budget.',
  path: ['budgetMax'],
});

export const proposalSchema = z.object({
  coverLetter: z.string().trim().min(15).max(4000),
  proposedPrice: z.coerce.number().positive(),
  deliveryDays: z.coerce.number().int().min(1).max(365),
});
