import { validationResult } from 'express-validator';
import { sendError } from '../utils/apiResponse.js';

export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((item) => ({
      field: item.path || item.param,
      message: item.msg,
    }));
    return sendError(res, 'Validation failed', 400, errors);
  }
  return next();
}
