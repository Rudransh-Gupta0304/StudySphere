import { Note } from '../models/Note.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import {
  assertValidObjectId,
  resolveUserSubject,
} from '../utils/ownership.js';

export const getNotes = asyncHandler(async (req, res) => {
  const {
    search,
    tag,
    subject,
    pinned,
    sort = 'updated',
    page = 1,
    limit = 100,
  } = req.query;

  const filter = { user: req.user._id };

  if (subject) {
    assertValidObjectId(subject, 'subject filter ID');
    filter.subject = subject;
  }
  if (tag) {
    filter.tags = String(tag).trim().toLowerCase();
  }
  if (pinned === 'true') {
    filter.isPinned = true;
  }
  if (search && String(search).trim()) {
    const regex = new RegExp(
      String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i'
    );
    filter.$or = [{ title: regex }, { content: regex }, { tags: regex }];
  }

  const sortOrder =
    sort === 'title'
      ? { isPinned: -1, title: 1 }
      : { isPinned: -1, updatedAt: -1 };

  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.min(200, Math.max(1, Number(limit) || 100));
  const skip = (parsedPage - 1) * parsedLimit;

  const [notes, total] = await Promise.all([
    Note.find(filter)
      .populate('subject', 'code name color')
      .sort(sortOrder)
      .skip(skip)
      .limit(parsedLimit),
    Note.countDocuments(filter),
  ]);

  return sendSuccess(
    res,
    {
      notes,
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit,
        pages: Math.ceil(total / parsedLimit),
      },
    },
    'Notes retrieved'
  );
});

export const getNoteById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'note ID');

  const note = await Note.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('subject', 'code name color');

  if (!note) {
    throw new ApiError(404, 'Note not found');
  }

  return sendSuccess(res, { note }, 'Note retrieved');
});

export const createNote = asyncHandler(async (req, res) => {
  const { title, content, subject, subjectId, tags, isPinned, pinned } =
    req.body;

  const resolvedSubject = await resolveUserSubject(
    req.user._id,
    subject !== undefined ? subject : subjectId
  );

  const normalizedTags = Array.isArray(tags)
    ? [...new Set(tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))]
    : [];

  const note = await Note.create({
    user: req.user._id,
    title: String(title).trim(),
    content: content ? String(content) : '',
    subject: resolvedSubject || null,
    tags: normalizedTags,
    isPinned: Boolean(isPinned !== undefined ? isPinned : pinned),
  });

  const populated = await note.populate('subject', 'code name color');
  return sendSuccess(res, { note: populated }, 'Note created', 201);
});

export const updateNote = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'note ID');

  const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
  if (!note) {
    throw new ApiError(404, 'Note not found');
  }

  const { title, content, subject, subjectId, tags, isPinned, pinned } =
    req.body;

  if (title !== undefined) note.title = String(title).trim();
  if (content !== undefined) note.content = String(content);
  if (subject !== undefined || subjectId !== undefined) {
    note.subject = await resolveUserSubject(
      req.user._id,
      subject !== undefined ? subject : subjectId
    );
  }
  if (Array.isArray(tags)) {
    note.tags = [
      ...new Set(
        tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
      ),
    ];
  }
  if (isPinned !== undefined || pinned !== undefined) {
    note.isPinned = Boolean(isPinned !== undefined ? isPinned : pinned);
  }

  await note.save();
  const populated = await note.populate('subject', 'code name color');
  return sendSuccess(res, { note: populated }, 'Note updated');
});

export const togglePinNote = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'note ID');

  const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
  if (!note) {
    throw new ApiError(404, 'Note not found');
  }

  note.isPinned = !note.isPinned;
  await note.save();
  const populated = await note.populate('subject', 'code name color');
  return sendSuccess(res, { note: populated }, 'Note pin status updated');
});

export const deleteNote = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'note ID');

  const note = await Note.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!note) {
    throw new ApiError(404, 'Note not found');
  }

  return sendSuccess(res, { id: note._id }, 'Note deleted');
});

export const getNoteTags = asyncHandler(async (req, res) => {
  const aggregated = await Note.aggregate([
    { $match: { user: req.user._id } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $project: { _id: 0, tag: '$_id', count: 1 } },
  ]);

  return sendSuccess(res, { tags: aggregated }, 'Note tags retrieved');
});
