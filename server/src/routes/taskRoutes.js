import { Router } from 'express';
import { body } from 'express-validator';
import {
  bulkUpdateTaskStatus,
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
  updateTaskStatus,
} from '../controllers/taskController.js';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getTasks);
router.patch(
  '/bulk-status',
  [
    body('taskIds')
      .isArray({ min: 1 })
      .withMessage('taskIds must be a non-empty array'),
    body('status')
      .isIn(TASK_STATUSES)
      .withMessage(`Status must be one of: ${TASK_STATUSES.join(', ')}`),
  ],
  validateRequest,
  bulkUpdateTaskStatus
);
router.get('/:id', getTaskById);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Task title is required'),
    body('dueDate')
      .notEmpty()
      .withMessage('Due date is required')
      .isISO8601()
      .withMessage('Due date must be a valid date'),
    body('priority')
      .optional()
      .isIn(TASK_PRIORITIES)
      .withMessage(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`),
    body('progress')
      .optional()
      .isFloat({ min: 0, max: 100 })
      .withMessage('Progress must be between 0 and 100'),
  ],
  validateRequest,
  createTask
);

router.put(
  '/:id',
  [
    body('dueDate')
      .optional()
      .isISO8601()
      .withMessage('Due date must be a valid date'),
    body('priority')
      .optional()
      .isIn(TASK_PRIORITIES)
      .withMessage(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`),
    body('status')
      .optional()
      .isIn(TASK_STATUSES)
      .withMessage(`Status must be one of: ${TASK_STATUSES.join(', ')}`),
    body('progress')
      .optional()
      .isFloat({ min: 0, max: 100 })
      .withMessage('Progress must be between 0 and 100'),
  ],
  validateRequest,
  updateTask
);

router.patch(
  '/:id/status',
  [
    body('status')
      .optional()
      .isIn(TASK_STATUSES)
      .withMessage(`Status must be one of: ${TASK_STATUSES.join(', ')}`),
  ],
  validateRequest,
  updateTaskStatus
);

router.delete('/:id', deleteTask);

export default router;
