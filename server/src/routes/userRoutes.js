import { Router } from 'express';
import { body } from 'express-validator';
import {
  exportUserData,
  getProfile,
  updatePreferences,
  updateProfile,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = Router();

router.use(protect);

router.get('/profile', getProfile);
router.put(
  '/profile',
  [
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Name cannot be empty')
      .isLength({ max: 100 }),
    body('email')
      .optional()
      .trim()
      .isEmail()
      .withMessage('Please provide a valid email address'),
    body('targetHoursPerWeek')
      .optional()
      .isFloat({ min: 1, max: 120 })
      .withMessage('Target hours must be between 1 and 120'),
  ],
  validateRequest,
  updateProfile
);

router.patch('/preferences', updatePreferences);
router.put('/preferences', updatePreferences);
router.get('/export', exportUserData);

export default router;
