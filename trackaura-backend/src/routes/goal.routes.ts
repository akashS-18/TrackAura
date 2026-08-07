import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { getGoals, createGoal, updateProgress, toggleStatus, deleteGoal } from '../controllers/goal.controller';

const router = Router();

router.use(authMiddleware);
router.get('/', getGoals);
router.post('/', createGoal);
router.patch('/:id/progress', updateProgress);
router.patch('/:id/status', toggleStatus);
router.delete('/:id', deleteGoal);

export default router;
