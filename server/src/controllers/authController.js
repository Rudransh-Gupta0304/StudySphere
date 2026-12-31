import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { isDbConnected } from '../config/db.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../utils/jwt.js';

function assertDbReady() {
  if (!isDbConnected()) {
    throw new ApiError(
      503,
      'Database is currently unavailable. Please verify MongoDB connection and try again.'
    );
  }
}

export const register = asyncHandler(async (req, res) => {
  assertDbReady();
  const { name, email, password, course, semester, university } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password,
    course: course ? String(course).trim() : 'Computer Science',
    semester: semester ? String(semester).trim() : 'Fall 2026',
    university: university ? String(university).trim() : '',
  });

  await Notification.create({
    user: user._id,
    title: 'Welcome to StudySphere!',
    message:
      'Start by adding your enrolled subjects, scheduling classes on your calendar, or creating your first study note.',
    type: 'system',
  });

  const token = signToken(user._id);
  setAuthCookie(res, token);

  return sendSuccess(
    res,
    { user: user.toJSON(), token },
    'Account registered successfully',
    201
  );
});

export const login = asyncHandler(async (req, res) => {
  assertDbReady();
  const { email, password } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select(
    '+password'
  );
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signToken(user._id);
  setAuthCookie(res, token);

  return sendSuccess(
    res,
    { user: user.toJSON(), token },
    'Logged in successfully'
  );
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, { user: req.user.toJSON() }, 'User profile loaded');
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  return sendSuccess(res, null, 'Logged out successfully');
});

export const changePassword = asyncHandler(async (req, res) => {
  assertDbReady();
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User account not found');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  if (currentPassword === newPassword) {
    throw new ApiError(
      400,
      'New password must be different from your current password'
    );
  }

  user.password = newPassword;
  await user.save();

  const token = signToken(user._id);
  setAuthCookie(res, token);

  return sendSuccess(
    res,
    { token },
    'Password updated successfully'
  );
});
