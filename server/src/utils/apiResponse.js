export function sendSuccess(
  res,
  data = null,
  message = 'Operation completed successfully',
  statusCode = 200
) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function sendError(
  res,
  message = 'Something went wrong',
  statusCode = 500,
  errors = []
) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

export function asyncHandler(fn) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
