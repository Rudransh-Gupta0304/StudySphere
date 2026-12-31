import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  return sendError(
    res,
    `Route not found: ${req.method} ${req.originalUrl}`,
    404
  );
}

export function errorHandler(err, _req, res, _next) {
  if (err.statusCode) {
    return sendError(res, err.message, err.statusCode, err.errors || []);
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    return sendError(res, 'Validation failed', 400, errors);
  }

  if (err.name === 'CastError') {
    return sendError(res, `Invalid value for ${err.path}`, 400);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return sendError(res, `Duplicate value for ${field}`, 409);
  }

  if (err.name === 'JsonWebTokenError') {
    return sendError(res, 'Invalid authentication token', 401);
  }

  if (err.name === 'TokenExpiredError') {
    return sendError(res, 'Session expired. Please log in again.', 401);
  }

  if (
    err.name === 'MongooseServerSelectionError' ||
    err.name === 'MongoNetworkError' ||
    (err.name === 'MongooseError' &&
      /buffering timed out|before initial connection/i.test(err.message))
  ) {
    return sendError(
      res,
      'Database connection is currently unavailable. Please verify MongoDB Atlas configuration and try again.',
      503
    );
  }

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    console.error('[StudySphere API Error]', err);
  }

  return sendError(
    res,
    isProd ? 'Internal server error' : err.message || 'Internal server error',
    500
  );
}
