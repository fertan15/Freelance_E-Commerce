import { prisma } from '../config/db.js';

const FREELANCER_BRIEF_SELECT = {
  id: true,
  name: true,
  avatarUrl: true,
  ratingAvg: true,
  reviewCount: true,
  skills: true,
  aiReviewSummary: true,
};

export const gigRepository = {
  create: (data) =>
    prisma.gig.create({
      data,
      include: {
        freelancer: { select: FREELANCER_BRIEF_SELECT },
      },
    }),

  findById: (id) =>
    prisma.gig.findUnique({
      where: { id },
      include: {
        freelancer: { select: FREELANCER_BRIEF_SELECT },
      },
    }),

  updateById: (id, data) =>
    prisma.gig.update({
      where: { id },
      data,
      include: {
        freelancer: { select: FREELANCER_BRIEF_SELECT },
      },
    }),

  deleteById: (id) =>
    prisma.gig.delete({
      where: { id },
    }),

  findMany: async ({ where, orderBy, skip, take }) => {
    const [items, total] = await Promise.all([
      prisma.gig.findMany({
        where,
        orderBy,
        skip,
        take,
        include: {
          freelancer: { select: FREELANCER_BRIEF_SELECT },
        },
      }),
      prisma.gig.count({ where }),
    ]);

    return { items, total };
  },

  findActiveForMatching: (limit = 20) =>
    prisma.gig.findMany({
      where: { isActive: true },
      orderBy: [{ freelancer: { ratingAvg: 'desc' } }, { createdAt: 'desc' }],
      take: limit,
      include: {
        freelancer: { select: FREELANCER_BRIEF_SELECT },
      },
    }),
};
