import { Router } from 'express';
import {
  getHabits, createHabit, updateHabit, deleteHabit, archiveHabit,
  toggleHabitLog, getHabitLogs,
} from '../controllers/habit.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);
router.get('/', getHabits);
router.post('/', createHabit);
router.put('/:id', updateHabit);
router.delete('/:id', deleteHabit);
router.put('/:id/archive', archiveHabit);

// Habit logs
router.get('/logs/all', getHabitLogs);
router.get('/:habitId/logs', getHabitLogs);
router.post('/:habitId/toggle', toggleHabitLog);

export default router;
