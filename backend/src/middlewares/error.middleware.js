import multer from 'multer';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/**
 * Handles unmatched routes by forwarding a 404 AppError.
 */
export const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found.`, 404));
};

/**
 * Centralized Express error handler mapping operational, Zod, Prisma, Multer, JWT, and OIDC errors.
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let details = err.details || null;

  // Zod validation error
  if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Request validation failed.';
    details = err.errors.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
  }
  // Prisma known request errors
  else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      statusCode = 409;
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'field';
      message = `A record with this ${target} already exists.`;
    } else if (err.code === 'P2025') {
      statusCode = 404;
      message = 'Requested record was not found.';
    } else if (err.code === 'P2003') {
      statusCode = 400;
      message = 'Invalid reference: related record does not exist.';
    } else {
      statusCode = 400;
      message = `Database error (${err.code}).`;
    }
  }
  // Multer file upload errors
  else if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Uploaded file exceeds the maximum allowed size limit.';
    } else {
      message = `File upload error: ${err.message}`;
    }
  }
  // JWT errors
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired.';
  }
  // OIDC errors
  else if (err.name === 'OIDCVerificationError') {
    statusCode = 401;
  }

  // Log unexpected server errors
  if (statusCode >= 500) {
    console.error('[ErrorHandler]', err);
  }

  const responsePayload = {
    success: false,
    message:
      env.NODE_ENV === 'production' && statusCode === 500 && !(err instanceof AppError)
        ? 'Internal Server Error'
        : message,
  };

  if (details) {
    responsePayload.details = details;
  }

  if (env.NODE_ENV === 'development' && statusCode >= 500 && err.stack) {
    responsePayload.stack = err.stack;
  }

  return res.status(statusCode).json(responsePayload);
};
