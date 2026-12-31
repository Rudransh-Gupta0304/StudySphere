import { Router } from 'express';
import { body } from 'express-validator';
import {
  createNote,
  deleteNote,
  getNoteById,
  getNotes,
  getNoteTags,
  togglePinNote,
  updateNote,
} from '../controllers/noteController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getNotes);
router.get('/tags', getNoteTags);
router.get('/:id', getNoteById);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Note title is required'),
    body('tags')
      .optional()
      .isArray()
      .withMessage('Tags must be an array of strings'),
  ],
  validateRequest,
  createNote
);

router.put(
  '/:id',
  [
    body('title')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Note title cannot be empty'),
    body('tags')
      .optional()
      .isArray()
      .withMessage('Tags must be an array of strings'),
  ],
  validateRequest,
  updateNote
);

router.patch('/:id/pin', togglePinNote);
router.delete('/:id', deleteNote);

export default router;
