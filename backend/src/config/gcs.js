import { Storage } from '@google-cloud/storage';
import { env } from './env.js';
import { AppError } from '../utils/AppError.js';

let storageClient = null;

/**
 * Lazily initializes the Google Cloud Storage client using Application Default Credentials (ADC).
 * Never requires static JSON key files.
 * @returns {Storage}
 */
export const getStorageClient = () => {
  if (env.STORAGE_DRIVER !== 'gcs') {
    throw new AppError('GCS client requested while STORAGE_DRIVER is not set to "gcs".', 500);
  }
  if (!storageClient) {
    storageClient = new Storage();
  }
  return storageClient;
};

/**
 * Returns the configured public GCS bucket reference for avatars and gig thumbnails.
 * @returns {import('@google-cloud/storage').Bucket}
 */
export const getPublicBucket = () => {
  return getStorageClient().bucket(env.GCS_PUBLIC_BUCKET);
};

/**
 * Returns the configured private GCS bucket reference for order deliverables.
 * @returns {import('@google-cloud/storage').Bucket}
 */
export const getPrivateBucket = () => {
  return getStorageClient().bucket(env.GCS_PRIVATE_BUCKET);
};
