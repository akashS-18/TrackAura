import HabitLog from '../models/HabitLog';
import Habit from '../models/Habit';
import { getPrevDate } from '../utils/date.utils';

/**
 * Recalculates and saves the streak for a given habit based on logs.
 */
export const recalculateStreak = async (habitId: string, date: string): Promise<number> => {
  let streak = 0;
  let currentDate = date;

  const habit = await Habit.findById(habitId);
  if (!habit) return 0;
  
  const scheduleDays = habit.scheduleDays || [];

  // Count consecutive completed days going backwards from 'date'
  while (true) {
    const d = new Date(currentDate + 'T00:00:00');
    const dayOfWeek = d.getDay();

    // If day is not scheduled, skip checking log, maintain streak count without incrementing
    if (scheduleDays.length > 0 && !scheduleDays.includes(dayOfWeek)) {
      currentDate = getPrevDate(currentDate);
      continue;
    }

    const log = await HabitLog.findOne({ habitId, date: currentDate, completed: true });
    if (!log) break;
    streak++;
    currentDate = getPrevDate(currentDate);
  }

  // Update habit streaks
  habit.currentStreak = streak;
  if (streak > (habit.bestStreak || 0)) {
    habit.bestStreak = streak;
  }
  await habit.save();

  return streak;
};

/**
 * Recalculates overall user streak based on daily all-habit completion.
 */
export const recalculateUserStreak = async (userId: string, date: string): Promise<void> => {
  // Simplified: check if user completed at least one habit today
  const logs = await HabitLog.find({ userId, date, completed: true });
  // User streak logic can be enhanced based on product requirements
  console.log(`User ${userId} completed ${logs.length} habits on ${date}`);
};
