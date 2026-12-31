import { Task, TASK_STATUSES } from '../models/Task.js';
import { Notification } from '../models/Notification.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import {
  assertValidObjectId,
  resolveUserSubject,
} from '../utils/ownership.js';

export const getTasks = asyncHandler(async (req, res) => {
  const {
    status,
    priority,
    subject,
    dueBefore,
    dueAfter,
    overdue,
    sort = 'dueDate',
    page = 1,
    limit = 100,
  } = req.query;

  const filter = { user: req.user._id };

  if (overdue === 'true') {
    filter.completed = false;
    filter.dueDate = { $lt: new Date() };
  } else {
    if (status && TASK_STATUSES.includes(status)) {
      filter.status = status;
    }
    if (dueBefore || dueAfter) {
      filter.dueDate = {};
      if (dueAfter) filter.dueDate.$gte = new Date(dueAfter);
      if (dueBefore) filter.dueDate.$lte = new Date(dueBefore);
    }
  }
  if (priority) {
    filter.priority = priority;
  }
  if (subject) {
    assertValidObjectId(subject, 'subject filter ID');
    filter.subject = subject;
  }

  const sortOptions = {
    dueDate: { completed: 1, dueDate: 1 },
    newest: { createdAt: -1 },
    priority: { completed: 1, priority: 1, dueDate: 1 },
  };

  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.min(200, Math.max(1, Number(limit) || 100));
  const skip = (parsedPage - 1) * parsedLimit;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate('subject', 'code name color')
      .sort(sortOptions[sort] || sortOptions.dueDate)
      .skip(skip)
      .limit(parsedLimit),
    Task.countDocuments(filter),
  ]);

  return sendSuccess(
    res,
    {
      tasks,
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit,
        pages: Math.ceil(total / parsedLimit),
      },
    },
    'Tasks retrieved'
  );
});

export const getTaskById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'task ID');

  const task = await Task.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('subject', 'code name color');

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  return sendSuccess(res, { task }, 'Task retrieved');
});

export const createTask = asyncHandler(async (req, res) => {
  const { title, description, subject, subjectId, dueDate, priority, progress } =
    req.body;

  const resolvedSubject = await resolveUserSubject(
    req.user._id,
    subject !== undefined ? subject : subjectId
  );

  const numericProgress =
    progress !== undefined ? Math.min(100, Math.max(0, Number(progress))) : 0;
  const isCompleted = numericProgress === 100;

  const task = await Task.create({
    user: req.user._id,
    title: String(title).trim(),
    description: description ? String(description).trim() : '',
    subject: resolvedSubject || null,
    dueDate: new Date(dueDate),
    priority: priority || 'Medium',
    progress: numericProgress,
    completed: isCompleted,
    status: isCompleted
      ? 'completed'
      : numericProgress > 0
        ? 'in-progress'
        : 'pending',
    completedAt: isCompleted ? new Date() : null,
  });

  if (
    task.priority === 'High' &&
    req.user.preferences?.notifyAssignments !== false
  ) {
    await Notification.create({
      user: req.user._id,
      title: `High-priority task added: ${task.title}`,
      message: `Due on ${new Date(task.dueDate).toLocaleDateString()}.`,
      type: 'assignments',
      relatedModel: 'Task',
      relatedId: task._id,
    });
  }

  const populated = await task.populate('subject', 'code name color');
  return sendSuccess(res, { task: populated }, 'Task created', 201);
});

export const updateTask = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'task ID');

  const existing = await Task.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!existing) {
    throw new ApiError(404, 'Task not found');
  }

  const {
    title,
    description,
    subject,
    subjectId,
    dueDate,
    priority,
    status,
    progress,
    completed,
  } = req.body;

  if (title !== undefined) existing.title = String(title).trim();
  if (description !== undefined)
    existing.description = String(description).trim();
  if (subject !== undefined || subjectId !== undefined) {
    existing.subject = await resolveUserSubject(
      req.user._id,
      subject !== undefined ? subject : subjectId
    );
  }
  if (dueDate !== undefined) existing.dueDate = new Date(dueDate);
  if (priority !== undefined) existing.priority = priority;
  if (progress !== undefined) {
    existing.progress = Math.min(100, Math.max(0, Number(progress)));
  }

  if (status !== undefined) {
    existing.status = status;
    existing.completed = status === 'completed';
    if (existing.completed) {
      existing.progress = 100;
      existing.completedAt = existing.completedAt || new Date();
    } else {
      existing.completedAt = null;
    }
  } else if (completed !== undefined) {
    existing.completed = Boolean(completed);
    existing.status = existing.completed
      ? 'completed'
      : existing.progress > 0
        ? 'in-progress'
        : 'pending';
    if (existing.completed) {
      existing.progress = 100;
      existing.completedAt = existing.completedAt || new Date();
    } else {
      if (existing.progress === 100) existing.progress = 50;
      existing.completedAt = null;
    }
  }

  await existing.save();
  const populated = await existing.populate('subject', 'code name color');
  return sendSuccess(res, { task: populated }, 'Task updated');
});

export const updateTaskStatus = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'task ID');

  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  const nextStatus =
    req.body.status || (task.completed ? 'pending' : 'completed');

  if (!TASK_STATUSES.includes(nextStatus)) {
    throw new ApiError(400, 'Invalid task status');
  }

  task.status = nextStatus;
  task.completed = nextStatus === 'completed';
  if (task.completed) {
    task.progress = 100;
    task.completedAt = new Date();
  } else {
    if (task.progress === 100) task.progress = 50;
    task.completedAt = null;
  }

  await task.save();
  const populated = await task.populate('subject', 'code name color');
  return sendSuccess(res, { task: populated }, 'Task status updated');
});

export const deleteTask = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'task ID');

  const task = await Task.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  return sendSuccess(res, { id: task._id }, 'Task deleted');
});

export const bulkUpdateTaskStatus = asyncHandler(async (req, res) => {
  const { taskIds, status } = req.body;

  if (!Array.isArray(taskIds) || taskIds.length === 0) {
    throw new ApiError(400, 'taskIds must be a non-empty array');
  }
  if (!TASK_STATUSES.includes(status)) {
    throw new ApiError(400, 'Invalid task status');
  }

  for (const id of taskIds) {
    assertValidObjectId(id, 'task ID');
  }

  const isCompleted = status === 'completed';
  const update = {
    status,
    completed: isCompleted,
    completedAt: isCompleted ? new Date() : null,
  };
  if (isCompleted) {
    update.progress = 100;
  }

  const result = await Task.updateMany(
    { _id: { $in: taskIds }, user: req.user._id },
    { $set: update }
  );

  return sendSuccess(
    res,
    { modifiedCount: result.modifiedCount, status },
    'Tasks updated'
  );
});
