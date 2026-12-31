import { User } from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/apiResponse.js';
import { AUTH_COOKIE_NAME, verifyToken } from '../utils/jwt.js';

export const protect = asyncHandler(async (req, _res, next) => {
  let token = null;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (req.cookies && req.cookies[AUTH_COOKIE_NAME]) {
    token = req.cookies[AUTH_COOKIE_NAME];
  }

  if (!token) {
    throw new ApiError(401, 'Authentication required. Please log in.');
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Session expired. Please log in again.');
    }
    throw new ApiError(401, 'Invalid authentication token.');
  }

  if (!isDbConnected()) {
    throw new ApiError(
      503,
      'Database is currently unavailable. Please verify MongoDB connection and try again.'
    );
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, 'User account no longer exists.');
  }

  req.user = user;
  next();
});
