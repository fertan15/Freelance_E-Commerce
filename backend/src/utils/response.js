/**
 * Sends a standardized JSON success response.
 * @param {import('express').Response} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Short status description
 * @param {unknown} [data=null] - Response payload
 * @param {Record<string, unknown>|null} [meta=null] - Optional pagination or metadata
 * @returns {import('express').Response}
 */
export const sendSuccess = (res, statusCode, message, data = null, meta = null) => {
  const payload = {
    success: true,
    message,
    data,
  };

  if (meta !== null) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
};
