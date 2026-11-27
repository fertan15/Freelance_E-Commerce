/**
 * Wraps an asynchronous Express route handler to forward rejected promises to error middleware.
 * @param {import('express').RequestHandler} fn - Async Express controller/middleware
 * @returns {import('express').RequestHandler}
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
