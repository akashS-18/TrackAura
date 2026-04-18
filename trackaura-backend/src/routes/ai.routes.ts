import { Router } from 'express';
import { getSuggestions, getWeeklyReport, chatStream, getChatHistory, getDailyCoaching, generateHabitPlan, generateDailyPlan, getTodayDailyPlan } from '../controllers/ai.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);
router.get('/', getSuggestions);
router.get('/weekly-report', getWeeklyReport);
router.get('/chat-history', getChatHistory);
router.post('/chat-stream', chatStream);
router.post('/daily-coaching', getDailyCoaching);
router.post('/generate-habits', generateHabitPlan);
router.post('/generate-daily-plan', generateDailyPlan);
router.get('/daily-plan/today', getTodayDailyPlan);

export default router;
