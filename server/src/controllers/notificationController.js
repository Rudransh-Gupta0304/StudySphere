import { Notification } from '../models/Notification.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { assertValidObjectId } from '../utils/ownership.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const { unreadOnly, type } = req.query;
  const filter = { user: req.user._id };

  if (unreadOnly === 'true') filter.isRead = false;
  if (type) filter.type = type;

  const [notifications, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).limit(100),
    Notification.countDocuments({ user: req.user._id, isRead: false }),
  ]);

  return sendSuccess(
    res,
    { notifications, unreadCount },
    'Notifications retrieved'
  );
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'notification ID');

  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true },
    { returnDocument: 'after' }
  );

  if (!notification) {
    throw new ApiError(404, 'Notification not found');
  }

  const unreadCount = await Notification.countDocuments({
    user: req.user._id,
    isRead: false,
  });

  return sendSuccess(
    res,
    { notification, unreadCount },
    'Notification marked as read'
  );
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { user: req.user._id, isRead: false },
    { $set: { isRead: true } }
  );

  return sendSuccess(
    res,
    { unreadCount: 0 },
    'All notifications marked as read'
  );
});

export const deleteNotification = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'notification ID');

  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!notification) {
    throw new ApiError(404, 'Notification not found');
  }

  const unreadCount = await Notification.countDocuments({
    user: req.user._id,
    isRead: false,
  });

  return sendSuccess(
    res,
    { id: notification._id, unreadCount },
    'Notification deleted'
  );
});

export const clearAllNotifications = asyncHandler(async (req, res) => {
  await Notification.deleteMany({ user: req.user._id });
  return sendSuccess(res, { unreadCount: 0 }, 'All notifications cleared');
});
