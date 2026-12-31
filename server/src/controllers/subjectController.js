import { Subject } from '../models/Subject.js';
import { Task } from '../models/Task.js';
import { Note } from '../models/Note.js';
import { Event } from '../models/Event.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { assertValidObjectId } from '../utils/ownership.js';

export const getSubjects = asyncHandler(async (req, res) => {
  const subjects = await Subject.find({ user: req.user._id }).sort({
    createdAt: 1,
  });

  return sendSuccess(
    res,
    { subjects, count: subjects.length },
    'Subjects retrieved'
  );
});

export const getSubjectById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'subject ID');

  const subject = await Subject.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!subject) {
    throw new ApiError(404, 'Subject not found');
  }

  const [tasks, notes, events] = await Promise.all([
    Task.find({ user: req.user._id, subject: subject._id }).sort({
      dueDate: 1,
    }),
    Note.find({ user: req.user._id, subject: subject._id }).sort({
      isPinned: -1,
      updatedAt: -1,
    }),
    Event.find({ user: req.user._id, subject: subject._id }).sort({
      startDate: 1,
    }),
  ]);

  return sendSuccess(
    res,
    { subject, tasks, notes, events },
    'Subject details retrieved'
  );
});

export const createSubject = asyncHandler(async (req, res) => {
  const {
    code,
    name,
    description,
    color,
    instructor,
    credits,
    syllabusCompleted,
    studyHours,
    nextClass,
  } = req.body;

  const subject = await Subject.create({
    user: req.user._id,
    code: String(code).trim().toUpperCase(),
    name: String(name).trim(),
    description: description ? String(description).trim() : '',
    color: color || '#3B82F6',
    instructor: instructor ? String(instructor).trim() : 'TBA',
    credits: credits !== undefined ? Number(credits) : 3,
    syllabusCompleted:
      syllabusCompleted !== undefined ? Number(syllabusCompleted) : 0,
    studyHours: studyHours !== undefined ? Number(studyHours) : 0,
    nextClass: nextClass ? String(nextClass).trim() : 'Schedule flexible',
  });

  return sendSuccess(res, { subject }, 'Subject created', 201);
});

export const updateSubject = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'subject ID');

  const allowedFields = [
    'code',
    'name',
    'description',
    'color',
    'instructor',
    'credits',
    'syllabusCompleted',
    'studyHours',
    'nextClass',
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const subject = await Subject.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    updates,
    { returnDocument: 'after', runValidators: true }
  );

  if (!subject) {
    throw new ApiError(404, 'Subject not found');
  }

  return sendSuccess(res, { subject }, 'Subject updated');
});

export const updateSubjectProgress = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'subject ID');

  const progress = Math.min(
    100,
    Math.max(0, Number(req.body.syllabusCompleted))
  );
  if (Number.isNaN(progress)) {
    throw new ApiError(400, 'syllabusCompleted must be a valid number');
  }

  const subject = await Subject.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { syllabusCompleted: progress },
    { returnDocument: 'after', runValidators: true }
  );

  if (!subject) {
    throw new ApiError(404, 'Subject not found');
  }

  return sendSuccess(res, { subject }, 'Subject progress updated');
});

export const deleteSubject = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'subject ID');

  const subject = await Subject.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!subject) {
    throw new ApiError(404, 'Subject not found');
  }

  await Promise.all([
    Task.updateMany(
      { user: req.user._id, subject: subject._id },
      { $set: { subject: null } }
    ),
    Note.updateMany(
      { user: req.user._id, subject: subject._id },
      { $set: { subject: null } }
    ),
    Event.updateMany(
      { user: req.user._id, subject: subject._id },
      { $set: { subject: null } }
    ),
  ]);

  return sendSuccess(res, { id: subject._id }, 'Subject deleted');
});
