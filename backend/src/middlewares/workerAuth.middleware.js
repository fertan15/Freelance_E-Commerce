import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const oauth2Client = new OAuth2Client();

/**
 * Constant-time string comparison to prevent timing side-channel attacks on shared secrets.
 * @param {string} provided
 * @param {string} expected
 * @returns {boolean}
 */
const safeCompare = (provided, expected) => {
  if (typeof provided !== 'string' || typeof expected !== 'string') {
    return false;
  }
  const providedBuf = Buffer.from(provided, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
};

/**
 * Dual-mode worker endpoint authenticator:
 * - TASK_DRIVER=local: Validates `x-worker-secret` against `LOCAL_WORKER_SECRET`.
 * - TASK_DRIVER=cloudtasks: Verifies Google Cloud Tasks OIDC Bearer JWT via Google Auth Library,
 *   asserting `email === TASKS_INVOKER_SA_EMAIL` and `email_verified === true`.
 */
export const verifyWorkerAuth = asyncHandler(async (req, _res, next) => {
  if (env.TASK_DRIVER === 'local') {
    const workerSecret = req.headers['x-worker-secret'];
    if (!workerSecret || !safeCompare(String(workerSecret), env.LOCAL_WORKER_SECRET)) {
      throw new AppError('Unauthorized worker request: invalid x-worker-secret header.', 401);
    }
    req.workerIdentity = { mode: 'local', verified: true };
    return next();
  }

  // Cloud Tasks OIDC Mode
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Unauthorized worker request: missing OIDC Bearer token.', 401);
  }

  const idToken = authHeader.slice(7).trim();
  let ticket;
  try {
    ticket = await oauth2Client.verifyIdToken({
      idToken,
      audience: env.WORKER_BASE_URL,
    });
  } catch (err) {
    const oidcErr = new AppError(`Invalid Cloud Tasks OIDC token: ${err.message}`, 401);
    oidcErr.name = 'OIDCVerificationError';
    throw oidcErr;
  }

  const payload = ticket.getPayload();
  if (!payload || payload.email_verified !== true || payload.email !== env.TASKS_INVOKER_SA_EMAIL) {
    throw new AppError(
      'Forbidden worker request: OIDC token identity does not match TASKS_INVOKER_SA_EMAIL.',
      403
    );
  }

  req.workerIdentity = {
    mode: 'cloudtasks',
    email: payload.email,
    sub: payload.sub,
  };
  return next();
});
