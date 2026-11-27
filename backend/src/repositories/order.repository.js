import { prisma } from '../config/db.js';

const ORDER_INCLUDE = {
  gig: { select: { id: true, title: true, thumbnailUrl: true } },
  jobRequest: { select: { id: true, title: true, status: true } },
  proposal: { select: { id: true, proposedPrice: true, deliveryDays: true } },
  client: { select: { id: true, name: true, email: true, avatarUrl: true } },
  freelancer: { select: { id: true, name: true, email: true, avatarUrl: true } },
  review: true,
};

export const orderRepository = {
  create: (data) =>
    prisma.order.create({
      data,
      include: ORDER_INCLUDE,
    }),

  findById: (id) =>
    prisma.order.findUnique({
      where: { id },
      include: ORDER_INCLUDE,
    }),

  updateById: (id, data) =>
    prisma.order.update({
      where: { id },
      data,
      include: ORDER_INCLUDE,
    }),

  findMany: async ({ where, skip, take }) => {
    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: ORDER_INCLUDE,
      }),
      prisma.order.count({ where }),
    ]);

    return { items, total };
  },

  /**
   * Atomically marks an order COMPLETED and updates its linked JobRequest to COMPLETED if present.
   */
  completeOrderTransaction: async (orderId, jobRequestId) => {
    return prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: { status: 'COMPLETED' },
        include: ORDER_INCLUDE,
      });

      if (jobRequestId) {
        await tx.jobRequest.update({
          where: { id: jobRequestId },
          data: { status: 'COMPLETED' },
        });
      }

      return updatedOrder;
    });
  },
};
