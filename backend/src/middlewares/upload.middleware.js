import path from 'path';
import multer from 'multer';
import { AppError } from '../utils/AppError.js';

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const ALLOWED_DELIVERABLE_MIME_TYPES = new Set([
  'application/zip',
  'application/x-zip-compressed',
  'application/pdf',
  'application/json',
  'application/gzip',
  'application/x-tar',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
  'text/csv',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/octet-stream',
]);

const BLOCKED_EXTENSIONS = new Set([
  '.exe',
  '.bat',
  '.cmd',
  '.sh',
  '.ps1',
  '.msi',
  '.dll',
  '.vbs',
  '.scr',
]);

const memoryStorage = multer.memoryStorage();

/**
 * Multer middleware for public image uploads (avatars and gig thumbnails). Max 5 MB.
 */
export const uploadImage = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!IMAGE_MIME_TYPES.has(file.mimetype)) {
      return cb(new AppError('Only JPEG, PNG, and WebP images are allowed.', 400));
    }
    return cb(null, true);
  },
});

/**
 * Multer middleware for private order deliverable uploads. Max 25 MB.
 */
export const uploadDeliverable = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (BLOCKED_EXTENSIONS.has(ext)) {
      return cb(new AppError(`Executable file type "${ext}" is not permitted.`, 400));
    }
    if (!ALLOWED_DELIVERABLE_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new AppError(
          `Unsupported deliverable MIME type "${file.mimetype}". Allowed: zip, pdf, images, text, json, csv, tar.gz, docx.`,
          400
        )
      );
    }
    return cb(null, true);
  },
});
