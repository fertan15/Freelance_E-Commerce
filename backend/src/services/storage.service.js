import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { env } from '../config/env.js';
import { getPrivateBucket, getPublicBucket } from '../config/gcs.js';
import { AppError } from '../utils/AppError.js';

const UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');
const PUBLIC_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'public');
const PRIVATE_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'private');

const DELIVERABLE_TTL_SECONDS = 15 * 60; // 15 minutes

/**
 * Ensures local upload directories exist at server boot when running locally.
 * Safe to invoke regardless of STORAGE_DRIVER.
 * @returns {Promise<void>}
 */
export const ensureLocalUploadDirs = async () => {
  await Promise.all([
    fs.mkdir(path.join(PUBLIC_UPLOADS_DIR, 'avatars'), { recursive: true }),
    fs.mkdir(path.join(PUBLIC_UPLOADS_DIR, 'gigs'), { recursive: true }),
    fs.mkdir(path.join(PRIVATE_UPLOADS_DIR, 'deliverables'), { recursive: true }),
  ]);
};

/**
 * Generates an HMAC-SHA256 signature for local private deliverable downloads.
 * @param {string} orderId
 * @param {string} objectPath
 * @param {number} expiresUnix
 * @returns {string}
 */
const signLocalDownload = (orderId, objectPath, expiresUnix) => {
  const payload = `${orderId}:${objectPath}:${expiresUnix}`;
  return crypto
    .createHmac('sha256', env.LOCAL_SIGNING_SECRET)
    .update(payload)
    .digest('hex');
};

/**
 * Sanitizes file extensions to safe alphanumeric suffixes.
 * @param {string} originalname
 * @returns {string}
 */
const getSafeExtension = (originalname = '') => {
  const ext = path.extname(originalname).toLowerCase();
  return /^\.[a-z0-9]{1,10}$/.test(ext) ? ext : '';
};

export const storageService = {
  /**
   * Uploads a public asset (avatar or gig thumbnail) to local disk or GCS public bucket.
   * @param {Object} params
   * @param {Buffer} params.buffer
   * @param {string} params.originalname
   * @param {string} params.mimetype
   * @param {'avatars'|'gigs'} params.folder
   * @returns {Promise<{ objectPath: string, url: string }>}
   */
  async uploadPublicFile({ buffer, originalname, mimetype, folder }) {
    const ext = getSafeExtension(originalname);
    const filename = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    const objectPath = `${folder}/${filename}`;

    if (env.STORAGE_DRIVER === 'gcs') {
      const bucket = getPublicBucket();
      const file = bucket.file(objectPath);
      await file.save(buffer, {
        metadata: {
          contentType: mimetype,
          cacheControl: 'public, max-age=31536000',
        },
        resumable: false,
      });

      return {
        objectPath,
        url: `https://storage.googleapis.com/${env.GCS_PUBLIC_BUCKET}/${objectPath}`,
      };
    }

    const targetDir = path.join(PUBLIC_UPLOADS_DIR, folder);
    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(path.join(targetDir, filename), buffer);

    return {
      objectPath,
      url: `${env.BASE_URL}/uploads/${objectPath}`,
    };
  },

  /**
   * Uploads a private order deliverable to local private disk or GCS private bucket.
   * @param {Object} params
   * @param {Buffer} params.buffer
   * @param {string} params.originalname
   * @param {string} params.mimetype
   * @param {string} params.orderId
   * @returns {Promise<{ objectPath: string }>}
   */
  async uploadPrivateDeliverable({ buffer, originalname, mimetype, orderId }) {
    const ext = getSafeExtension(originalname);
    const filename = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    const objectPath = `deliverables/${orderId}/${filename}`;

    if (env.STORAGE_DRIVER === 'gcs') {
      const bucket = getPrivateBucket();
      const file = bucket.file(objectPath);
      await file.save(buffer, {
        metadata: {
          contentType: mimetype,
        },
        resumable: false,
      });

      return { objectPath };
    }

    const targetDir = path.join(PRIVATE_UPLOADS_DIR, 'deliverables', orderId);
    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(path.join(targetDir, filename), buffer);

    return { objectPath };
  },

  /**
   * Generates a 15-minute short-lived download URL (HMAC-signed local URL or GCS V4 Signed URL).
   * @param {Object} params
   * @param {string} params.orderId
   * @param {string} params.objectPath
   * @returns {Promise<{ downloadUrl: string, expiresAt: string, driver: string }>}
   */
  async getDeliverableDownloadUrl({ orderId, objectPath }) {
    if (!objectPath) {
      throw new AppError('No deliverable file has been uploaded for this order yet.', 404);
    }

    if (env.STORAGE_DRIVER === 'gcs') {
      const expiresMs = Date.now() + DELIVERABLE_TTL_SECONDS * 1000;
      const file = getPrivateBucket().file(objectPath);
      const [signedUrl] = await file.getSignedUrl({
        version: 'v4',
        action: 'read',
        expires: expiresMs,
      });

      return {
        downloadUrl: signedUrl,
        expiresAt: new Date(expiresMs).toISOString(),
        driver: 'gcs',
      };
    }

    const expiresUnix = Math.floor(Date.now() / 1000) + DELIVERABLE_TTL_SECONDS;
    const token = signLocalDownload(orderId, objectPath, expiresUnix);
    const downloadUrl = `${env.BASE_URL}/api/v1/orders/${orderId}/download?token=${token}&expires=${expiresUnix}`;

    return {
      downloadUrl,
      expiresAt: new Date(expiresUnix * 1000).toISOString(),
      driver: 'local',
    };
  },

  /**
   * Verifies a local HMAC-signed deliverable download token and returns the safe absolute path.
   * @param {Object} params
   * @param {string} params.orderId
   * @param {string} params.objectPath
   * @param {string} params.token
   * @param {number} params.expires
   * @returns {Promise<{ filePath: string, filename: string }>}
   */
  async verifyAndResolveLocalDeliverable({ orderId, objectPath, token, expires }) {
    if (env.STORAGE_DRIVER !== 'local') {
      throw new AppError('Local download endpoint is only active when STORAGE_DRIVER=local.', 400);
    }

    const nowUnix = Math.floor(Date.now() / 1000);
    if (!Number.isFinite(expires) || expires < nowUnix) {
      throw new AppError('Download link has expired. Request a new signed URL.', 403);
    }

    const expectedToken = signLocalDownload(orderId, objectPath, expires);
    const providedBuf = Buffer.from(String(token), 'utf8');
    const expectedBuf = Buffer.from(expectedToken, 'utf8');

    if (
      providedBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(providedBuf, expectedBuf)
    ) {
      throw new AppError('Invalid download signature token.', 403);
    }

    const resolvedPath = path.resolve(PRIVATE_UPLOADS_DIR, objectPath);
    if (!resolvedPath.startsWith(PRIVATE_UPLOADS_DIR + path.sep)) {
      throw new AppError('Invalid deliverable object path.', 400);
    }

    try {
      await fs.access(resolvedPath);
    } catch {
      throw new AppError('Deliverable file not found on local storage.', 404);
    }

    return {
      filePath: resolvedPath,
      filename: path.basename(resolvedPath),
    };
  },
};
