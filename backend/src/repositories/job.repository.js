import { prisma } from '../config/db.js';

const CLIENT_BRIEF_SELECT = {
  id: true,
  name: true,
  avatarUrl: true,
};

export const jobRepository = {
  create: (data) =>
    prisma.jobRequest.create({
      data,
      include: {
        client: { select: CLIENT_BRIEF_SELECT },
      },
    }),

  findById: (id) =>
    prisma.jobRequest.findUnique({
      where: { id },
      include: {
        client: { select: CLIENT_BRIEF_SELECT },
        _count: { select: { proposals: true } },
      },
    }),

  updateById: (id, data) =>
    prisma.jobRequest.update({
      where: { id },
      data,
      include: {
        client: { select: CLIENT_BRIEF_SELECT },
      },
    }),

  deleteById: (id) =>
    prisma.jobRequest.delete({
      where: { id },
    }),

  findMany: async ({ where, orderBy, skip, take }) => {
    const [items, total] = await Promise.all([
      prisma.jobRequest.findMany({
        where,
        orderBy,
        skip,
        take,
        include: {
          client: { select: CLIENT_BRIEF_SELECT },
          _count: { select: { proposals: true } },
        },
      }),
      prisma.jobRequest.count({ where }),
    ]);

    return { items, total };
  },

  findOpenForMatching: (limit = 20) =>
    prisma.jobRequest.findMany({
      where: { status: 'OPEN' },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        client: { select: CLIENT_BRIEF_SELECT },
      },
    }),
};
