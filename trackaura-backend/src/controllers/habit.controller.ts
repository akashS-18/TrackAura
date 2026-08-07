import { Response } from 'express';
import Habit from '../models/Habit';
import HabitLog from '../models/HabitLog';
import { sendSuccess, sendError } from '../utils/response.utils';
import { AuthRequest } from '../middlewares/auth.middleware';
import { awardXP, getXPForCompletion, getXPAllHabitsBonus } from '../services/xp.service';
import { recalculateStreak } from '../services/streak.service';
import { todayString } from '../utils/date.utils';

export const getHabits = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const habits = await Habit.find({ userId: req.userId, isArchived: false }).sort({ createdAt: -1 });
    sendSuccess(res, habits);
  } catch (err) {
    sendError(res, 'Failed to fetch habits', 500, err);
  }
};

export const createHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, icon, emoji, categoryId, categoryName, categoryColor, targetFrequency, difficulty, weight, scheduleDays, preferredTime, reminderTime, notes } = req.body;
    if (!title) { sendError(res, 'Habit title is required', 400); return; }
    const habit = await Habit.create({ userId: req.userId, title, icon, emoji, categoryId, categoryName, categoryColor, targetFrequency, difficulty, weight, scheduleDays, preferredTime, reminderTime, notes });
    sendSuccess(res, habit, 'Habit created', 201);
  } catch (err) {
    sendError(res, 'Failed to create habit', 500, err);
  }
};

export const updateHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    );
    if (!habit) { sendError(res, 'Habit not found', 404); return; }
    sendSuccess(res, habit, 'Habit updated');
  } catch (err) {
    sendError(res, 'Failed to update habit', 500, err);
  }
};

export const deleteHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const habit = await Habit.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!habit) { sendError(res, 'Habit not found', 404); return; }
    await HabitLog.deleteMany({ habitId: req.params.id });
    sendSuccess(res, null, 'Habit deleted');
  } catch (err) {
    sendError(res, 'Failed to delete habit', 500, err);
  }
};

export const archiveHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { isArchived: true },
      { new: true }
    );
    if (!habit) { sendError(res, 'Habit not found', 404); return; }
    sendSuccess(res, habit, 'Habit archived');
  } catch (err) {
    sendError(res, 'Failed to archive habit', 500, err);
  }
};

export const toggleHabitLog = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { habitId } = req.params;
    const { date, completed, notes } = req.body;
    const logDate = date || todayString();

    const habit = await Habit.findOne({ _id: habitId, userId: req.userId });
    if (!habit) { sendError(res, 'Habit not found', 404); return; }

    let log = await HabitLog.findOne({ habitId, date: logDate });
    const xpAmount = getXPForCompletion(habit.difficulty || 'medium', habit.currentStreak || 0);
    const currentHour = new Date().getHours();

    if (log) {
      const wasCompleted = log.completed;
      log.completed = completed;
      log.notes = notes;
      if (completed && !wasCompleted) {
        log.xpEarned = xpAmount;
        log.completionTimestamp = new Date();
        log.completionHour = currentHour;
        await awardXP(req.userId!, xpAmount);
        habit.totalCompletions += 1;
      } else if (!completed && wasCompleted) {
        log.xpEarned = 0;
        await awardXP(req.userId!, -xpAmount);
        habit.totalCompletions = Math.max(0, habit.totalCompletions - 1);
      }
      await log.save();
    } else {
      const xp = completed ? xpAmount : 0;
      log = await HabitLog.create({
        userId: req.userId,
        habitId,
        date: logDate,
        completed,
        xpEarned: xp,
        completionTimestamp: completed ? new Date() : undefined,
        completionHour: completed ? currentHour : undefined,
        notes,
      });
      if (completed) {
        await awardXP(req.userId!, xp);
        habit.totalCompletions += 1;
      }
    }

    await habit.save();

    // Recalculate streak
    const streak = await recalculateStreak(habitId, logDate);

    // Check if all habits completed today for bonus XP
    const allHabits = await Habit.find({ userId: req.userId, isArchived: false });
    const todayLogs = await HabitLog.find({ userId: req.userId, date: logDate, completed: true });
    if (completed && todayLogs.length === allHabits.length) {
      await awardXP(req.userId!, getXPAllHabitsBonus());
    }

    // Check for badge unlocks
    let newBadges: any[] = [];
    try {
      const { checkAndAwardBadges } = await import('../services/badge.service');
      newBadges = await checkAndAwardBadges(req.userId!, habitId, streak);
    } catch (badgeErr) {
      console.error('Badge check error (non-fatal):', badgeErr);
    }

    sendSuccess(res, { log, streak, xpEarned: completed ? xpAmount : 0, newBadges }, 'Habit log updated');
  } catch (err) {
    sendError(res, 'Failed to update habit log', 500, err);
  }
};

export const getHabitLogs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { month, year } = req.query;
    const habitId = req.params.habitId;
    
    let query: Record<string, unknown> = { userId: req.userId };
    if (habitId) query.habitId = habitId;
    
    if (month && year) {
      const mm = String(month).padStart(2, '0');
      const startDate = `${year}-${mm}-01`;
      const endDate = `${year}-${mm}-31`;
      query.date = { $gte: startDate, $lte: endDate };
    }

    const logs = await HabitLog.find(query).sort({ date: 1 });
    sendSuccess(res, logs);
  } catch (err) {
    sendError(res, 'Failed to fetch habit logs', 500, err);
  }
};
