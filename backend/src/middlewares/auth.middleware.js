import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Verifies the JWT Bearer token and attaches the authenticated user to `req.user`.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required. Provide a Bearer token.', 401);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError('Authentication token is empty.', 401);
  }

  const decoded = jwt.verify(token, env.JWT_SECRET);

  const user = await prisma.user.findUnique({
    where: { id: decoded.sub },
    select: {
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
    },
  });

  if (!user) {
    throw new AppError('User associated with this token no longer exists.', 401);
  }

  req.user = user;
  next();
});

/**
 * Enforces Role-Based Access Control (RBAC) on protected routes.
 * @param {...('CLIENT'|'FREELANCER'|'ADMIN')} allowedRoles
 * @returns {import('express').RequestHandler}
 */
export const requireRole = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new AppError(
        `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
        403
      )
    );
  }

  return next();
};
