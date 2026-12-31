import { User } from '../models/User.js';
import { Subject } from '../models/Subject.js';
import { Task } from '../models/Task.js';
import { Event } from '../models/Event.js';
import { Note } from '../models/Note.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

const ALLOWED_PROFILE_FIELDS = [
  'name',
  'avatar',
  'avatarColor',
  'university',
  'course',
  'semester',
  'gpa',
  'bio',
  'targetHoursPerWeek',
];

const ALLOWED_PREFERENCE_FIELDS = [
  'compactMode',
  'showWeekends',
  'startWeekOnMonday',
  'defaultCalendarView',
  'notifyAssignments',
  'notifyExams',
  'notifyStudyGoals',
];

export const getProfile = asyncHandler(async (req, res) => {
  return sendSuccess(res, { user: req.user.toJSON() }, 'Profile retrieved');
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  for (const field of ALLOWED_PROFILE_FIELDS) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (req.body.email !== undefined) {
    const normalizedEmail = String(req.body.email).trim().toLowerCase();
    if (normalizedEmail !== req.user.email) {
      const exists = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.user._id },
      });
      if (exists) {
        throw new ApiError(409, 'Email address is already in use');
      }
      updates.email = normalizedEmail;
    }
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  return sendSuccess(res, { user: user.toJSON() }, 'Profile updated');
});

export const updatePreferences = asyncHandler(async (req, res) => {
  const currentPrefs = req.user.preferences?.toObject
    ? req.user.preferences.toObject()
    : { ...(req.user.preferences || {}) };

  for (const field of ALLOWED_PREFERENCE_FIELDS) {
    if (req.body[field] !== undefined) {
      currentPrefs[field] = req.body[field];
    }
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { preferences: currentPrefs },
    { returnDocument: 'after', runValidators: true }
  );

  return sendSuccess(res, { user: user.toJSON() }, 'Preferences updated');
});

export const exportUserData = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [subjects, tasks, events, notes] = await Promise.all([
    Subject.find({ user: userId }).sort({ createdAt: 1 }),
    Task.find({ user: userId }).sort({ dueDate: 1 }),
    Event.find({ user: userId }).sort({ startDate: 1 }),
    Note.find({ user: userId }).sort({ isPinned: -1, updatedAt: -1 }),
  ]);

  return sendSuccess(
    res,
    {
      exportedAt: new Date().toISOString(),
      user: req.user.toJSON(),
      subjects,
      tasks,
      events,
      notes,
    },
    'Academic data exported successfully'
  );
});
