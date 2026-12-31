import { Router } from 'express';
import { body } from 'express-validator';
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getUpcomingEvents,
  updateEvent,
} from '../controllers/eventController.js';
import { EVENT_TYPES } from '../models/Event.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = Router();
const VALID_CATEGORIES = ['classes', 'assignments', 'exams', 'study', 'personal'];

router.use(protect);

router.get('/', getEvents);
router.get('/upcoming', getUpcomingEvents);
router.get('/:id', getEventById);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Event title is required'),
    body('eventType')
      .optional()
      .isIn(EVENT_TYPES)
      .withMessage(`Event type must be one of: ${EVENT_TYPES.join(', ')}`),
    body('category')
      .optional()
      .isIn(VALID_CATEGORIES)
      .withMessage(`Category must be one of: ${VALID_CATEGORIES.join(', ')}`),
  ],
  validateRequest,
  createEvent
);

router.put(
  '/:id',
  [
    body('eventType')
      .optional()
      .isIn(EVENT_TYPES)
      .withMessage(`Event type must be one of: ${EVENT_TYPES.join(', ')}`),
    body('category')
      .optional()
      .isIn(VALID_CATEGORIES)
      .withMessage(`Category must be one of: ${VALID_CATEGORIES.join(', ')}`),
  ],
  validateRequest,
  updateEvent
);

router.delete('/:id', deleteEvent);

export default router;
