import { Router } from 'express';
import { getDashboardStats, getAnalytics, getStreakIntelligenceData } from '../controllers/analytics.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);
router.get('/dashboard', getDashboardStats);
router.get('/streak-intelligence', getStreakIntelligenceData);
router.get('/', getAnalytics);

export default router;
