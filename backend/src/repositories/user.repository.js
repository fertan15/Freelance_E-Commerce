import { prisma } from '../config/db.js';

export const PUBLIC_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  bio: true,
  skills: true,
  avatarUrl: true,
  ratingAvg: true,
  reviewCount: true,
  aiReviewSummary: true,
  createdAt: true,
  updatedAt: true,
};

export const userRepository = {
  findByEmailWithPassword: (email) =>
    prisma.user.findUnique({
      where: { email },
    }),

  findById: (id) =>
    prisma.user.findUnique({
      where: { id },
      select: PUBLIC_USER_SELECT,
    }),

  create: (data) =>
    prisma.user.create({
      data,
      select: PUBLIC_USER_SELECT,
    }),

  updateById: (id, data) =>
    prisma.user.update({
      where: { id },
      data,
      select: PUBLIC_USER_SELECT,
    }),
};
