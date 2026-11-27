import { prisma } from '../config/db.js';

export const reviewRepository = {
  /**
   * Creates a review and atomically recalculates the freelancer's ratingAvg and reviewCount.
   */
  createAndUpdateFreelancerStats: async ({
    orderId,
    gigId,
    jobRequestId,
    clientId,
    freelancerId,
    rating,
    comment,
  }) => {
    return prisma.$transaction(async (tx) => {
      const review = await tx.review.create({
        data: {
          orderId,
          gigId,
          jobRequestId,
          clientId,
          freelancerId,
          rating,
          comment,
        },
        include: {
          client: { select: { id: true, name: true, avatarUrl: true } },
          freelancer: { select: { id: true, name: true } },
        },
      });

      const aggregate = await tx.review.aggregate({
        where: { freelancerId },
        _avg: { rating: true },
        _count: { id: true },
      });

      const ratingAvg = Number((aggregate._avg.rating ?? 0).toFixed(2));
      const reviewCount = aggregate._count.id;

      await tx.user.update({
        where: { id: freelancerId },
        data: {
          ratingAvg,
          reviewCount,
        },
      });

      return { review, ratingAvg, reviewCount };
    });
  },

  findByFreelancerId: async ({ freelancerId, skip, take }) => {
    const where = { freelancerId };
    const [items, total] = await Promise.all([
      prisma.review.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: {
          client: { select: { id: true, name: true, avatarUrl: true } },
          gig: { select: { id: true, title: true } },
          jobRequest: { select: { id: true, title: true } },
        },
      }),
      prisma.review.count({ where }),
    ]);

    return { items, total };
  },

  findAllForFreelancer: (freelancerId, limit = 50) =>
    prisma.review.findMany({
      where: { freelancerId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        rating: true,
        comment: true,
        createdAt: true,
      },
    }),
};
