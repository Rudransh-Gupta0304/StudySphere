import {
  CATEGORY_TO_EVENT_TYPE,
  Event,
  EVENT_TYPE_COLORS,
  EVENT_TYPE_TO_CATEGORY,
} from '../models/Event.js';
import { Notification } from '../models/Notification.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import {
  assertValidObjectId,
  resolveUserSubject,
} from '../utils/ownership.js';

function normalizeEventType(eventType, category) {
  if (eventType && EVENT_TYPE_TO_CATEGORY[eventType]) {
    return {
      eventType,
      category: EVENT_TYPE_TO_CATEGORY[eventType],
    };
  }
  if (category && CATEGORY_TO_EVENT_TYPE[category]) {
    return {
      eventType: CATEGORY_TO_EVENT_TYPE[category],
      category,
    };
  }
  return { eventType: 'Classes', category: 'classes' };
}

export const getEvents = asyncHandler(async (req, res) => {
  const { start, end, eventType, category, subject } = req.query;
  const filter = { user: req.user._id };

  if (start || end) {
    filter.startDate = {};
    if (start) filter.startDate.$gte = new Date(start);
    if (end) filter.startDate.$lte = new Date(end);
  }
  if (eventType && EVENT_TYPE_TO_CATEGORY[eventType]) {
    filter.eventType = eventType;
  } else if (category && CATEGORY_TO_EVENT_TYPE[category]) {
    filter.category = category;
  }
  if (subject) {
    assertValidObjectId(subject, 'subject filter ID');
    filter.subject = subject;
  }

  const events = await Event.find(filter)
    .populate('subject', 'code name color')
    .sort({ startDate: 1 });

  return sendSuccess(res, { events, count: events.length }, 'Events retrieved');
});

export const getUpcomingEvents = asyncHandler(async (req, res) => {
  const days = Math.min(90, Math.max(1, Number(req.query.days) || 14));
  const now = new Date();
  const horizon = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  const events = await Event.find({
    user: req.user._id,
    startDate: { $gte: now, $lte: horizon },
  })
    .populate('subject', 'code name color')
    .sort({ startDate: 1 });

  const conflicts = [];
  for (let i = 0; i < events.length - 1; i += 1) {
    const current = events[i];
    const next = events[i + 1];
    if (
      !current.allDay &&
      !next.allDay &&
      new Date(current.endDate) > new Date(next.startDate)
    ) {
      conflicts.push({
        firstEventId: current._id,
        secondEventId: next._id,
        firstTitle: current.title,
        secondTitle: next.title,
      });
    }
  }

  return sendSuccess(
    res,
    { events, count: events.length, conflicts, windowDays: days },
    'Upcoming events retrieved'
  );
});

export const getEventById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'event ID');

  const event = await Event.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('subject', 'code name color');

  if (!event) {
    throw new ApiError(404, 'Event not found');
  }

  return sendSuccess(res, { event }, 'Event retrieved');
});

export const createEvent = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    eventType,
    category,
    startDate,
    endDate,
    start,
    end,
    allDay,
    location,
    subject,
    subjectId,
    color,
  } = req.body;

  const parsedStart = new Date(startDate || start);
  const parsedEnd = new Date(endDate || end || parsedStart);

  if (Number.isNaN(parsedStart.getTime()) || Number.isNaN(parsedEnd.getTime())) {
    throw new ApiError(400, 'Valid start and end dates are required');
  }
  if (parsedEnd < parsedStart) {
    throw new ApiError(400, 'End date cannot be earlier than start date');
  }

  const resolvedSubject = await resolveUserSubject(
    req.user._id,
    subject !== undefined ? subject : subjectId
  );

  const normalized = normalizeEventType(eventType, category);

  const event = await Event.create({
    user: req.user._id,
    title: String(title).trim(),
    description: description ? String(description).trim() : '',
    eventType: normalized.eventType,
    category: normalized.category,
    startDate: parsedStart,
    endDate: parsedEnd,
    allDay: Boolean(allDay),
    location: location ? String(location).trim() : '',
    subject: resolvedSubject || null,
    color: color || EVENT_TYPE_COLORS[normalized.eventType],
  });

  if (
    event.category === 'exams' &&
    req.user.preferences?.notifyExams !== false
  ) {
    await Notification.create({
      user: req.user._id,
      title: `Exam scheduled: ${event.title}`,
      message: `Scheduled for ${parsedStart.toLocaleDateString()} at ${parsedStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
      type: 'exams',
      relatedModel: 'Event',
      relatedId: event._id,
    });
  }

  const populated = await event.populate('subject', 'code name color');
  return sendSuccess(res, { event: populated }, 'Event created', 201);
});

export const updateEvent = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'event ID');

  const event = await Event.findOne({ _id: req.params.id, user: req.user._id });
  if (!event) {
    throw new ApiError(404, 'Event not found');
  }

  const {
    title,
    description,
    eventType,
    category,
    startDate,
    endDate,
    start,
    end,
    allDay,
    location,
    subject,
    subjectId,
    color,
  } = req.body;

  if (title !== undefined) event.title = String(title).trim();
  if (description !== undefined) event.description = String(description).trim();
  if (location !== undefined) event.location = String(location).trim();
  if (allDay !== undefined) event.allDay = Boolean(allDay);

  if (eventType !== undefined || category !== undefined) {
    const normalized = normalizeEventType(eventType, category);
    event.eventType = normalized.eventType;
    event.category = normalized.category;
    if (!color) {
      event.color = EVENT_TYPE_COLORS[normalized.eventType];
    }
  }
  if (color !== undefined) event.color = color;

  const nextStart =
    startDate !== undefined || start !== undefined
      ? new Date(startDate || start)
      : event.startDate;
  const nextEnd =
    endDate !== undefined || end !== undefined
      ? new Date(endDate || end)
      : event.endDate;

  if (Number.isNaN(nextStart.getTime()) || Number.isNaN(nextEnd.getTime())) {
    throw new ApiError(400, 'Invalid date values provided');
  }
  if (nextEnd < nextStart) {
    throw new ApiError(400, 'End date cannot be earlier than start date');
  }

  event.startDate = nextStart;
  event.endDate = nextEnd;

  if (subject !== undefined || subjectId !== undefined) {
    event.subject = await resolveUserSubject(
      req.user._id,
      subject !== undefined ? subject : subjectId
    );
  }

  await event.save();
  const populated = await event.populate('subject', 'code name color');
  return sendSuccess(res, { event: populated }, 'Event updated');
});

export const deleteEvent = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'event ID');

  const event = await Event.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!event) {
    throw new ApiError(404, 'Event not found');
  }

  return sendSuccess(res, { id: event._id }, 'Event deleted');
});
