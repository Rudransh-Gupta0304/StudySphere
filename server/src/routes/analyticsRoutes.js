import { Router } from 'express';
import {
  getDashboardAnalytics,
  getMonthlyAnalytics,
  getSubjectAnalytics,
  getWeeklyAnalytics,
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/dashboard', getDashboardAnalytics);
router.get('/weekly', getWeeklyAnalytics);
router.get('/monthly', getMonthlyAnalytics);
router.get('/subjects', getSubjectAnalytics);

export default router;
