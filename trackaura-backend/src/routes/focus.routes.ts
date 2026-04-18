import { Router } from 'express';
import { startSession, completeSession, cancelSession, getSessionHistory } from '../controllers/focus.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.post('/start', startSession as any);
router.post('/:id/complete', completeSession as any);
router.post('/:id/cancel', cancelSession as any);
router.get('/history', getSessionHistory as any);

export default router;
