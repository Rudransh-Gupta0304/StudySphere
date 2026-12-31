import { sendError } from '../utils/apiResponse.js';

/**
 * Creates a lightweight sliding-window in-memory rate limiter middleware.
 * Useful for protecting authentication endpoints against brute-force attempts.
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  maxRequests = 30,
  message = 'Too many requests. Please try again later.',
} = {}) {
  const hits = new Map();

  return function rateLimitMiddleware(req, res, next) {
    const now = Date.now();
    const key =
      req.ip ||
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      'unknown';

    const record = hits.get(key);
    if (!record || now > record.resetAt) {
      const nextRecord = { count: 1, resetAt: now + windowMs };
      hits.set(key, nextRecord);
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(maxRequests - 1));
      return next();
    }

    record.count += 1;
    const remaining = Math.max(0, maxRequests - record.count);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (record.count > maxRequests) {
      const retryAfterSec = Math.ceil((record.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(Math.max(1, retryAfterSec)));
      return sendError(res, message, 429);
    }

    return next();
  };
}
