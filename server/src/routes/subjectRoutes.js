import { Router } from 'express';
import { body } from 'express-validator';
import {
  createSubject,
  deleteSubject,
  getSubjectById,
  getSubjects,
  updateSubject,
  updateSubjectProgress,
} from '../controllers/subjectController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getSubjects);
router.get('/:id', getSubjectById);

router.post(
  '/',
  [
    body('code').trim().notEmpty().withMessage('Subject code is required'),
    body('name').trim().notEmpty().withMessage('Subject name is required'),
    body('syllabusCompleted')
      .optional()
      .isFloat({ min: 0, max: 100 })
      .withMessage('Syllabus progress must be between 0 and 100'),
    body('credits')
      .optional()
      .isFloat({ min: 0, max: 12 })
      .withMessage('Credits must be between 0 and 12'),
  ],
  validateRequest,
  createSubject
);

router.put(
  '/:id',
  [
    body('syllabusCompleted')
      .optional()
      .isFloat({ min: 0, max: 100 })
      .withMessage('Syllabus progress must be between 0 and 100'),
    body('credits')
      .optional()
      .isFloat({ min: 0, max: 12 })
      .withMessage('Credits must be between 0 and 12'),
  ],
  validateRequest,
  updateSubject
);

router.patch(
  '/:id/progress',
  [
    body('syllabusCompleted')
      .notEmpty()
      .withMessage('syllabusCompleted is required')
      .isFloat({ min: 0, max: 100 })
      .withMessage('Syllabus progress must be between 0 and 100'),
  ],
  validateRequest,
  updateSubjectProgress
);

router.delete('/:id', deleteSubject);

export default router;
