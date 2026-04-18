import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import FocusSession from '../models/FocusSession';
import User from '../models/User';
import { sendSuccess, sendError } from '../utils/response.utils';

/**
 * POST /api/focus/start
 * Starts a new focus session.
 */
export const startSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { duration = 25, type = 'pomodoro', habitId } = req.body;

    // Reject if a session is already active (optional logic)
    const active = await FocusSession.findOne({ userId, completed: false });
    if (active) {
      sendError(res, 'A session is already active', 400);
      return;
    }

    const session = await FocusSession.create({
      userId,
      duration,
      type,
      habitId,
      startTime: new Date()
    });

    sendSuccess(res, session, 'Focus session started');
  } catch (err) {
    sendError(res, 'Failed to start session', 500, err);
  }
};

import Habit from '../models/Habit';
import HabitLog from '../models/HabitLog';
import { awardXP, getXPForCompletion } from '../services/xp.service';
import { recalculateStreak } from '../services/streak.service';
import { todayString } from '../utils/date.utils';

/**
 * POST /api/focus/:id/complete
 * Marks a session as complete and optionally rewards XP.
 */
export const completeSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    const session = await FocusSession.findOne({ _id: id, userId });
    if (!session) {
      sendError(res, 'Session not found', 404);
      return;
    }

    if (session.completed) {
      sendSuccess(res, session, 'Session already completed');
      return;
    }

    session.completed = true;
    session.endTime = new Date();
    await session.save();

    // Reward XP for completing a Pomodoro
    if (session.type === 'pomodoro') {
      const xpReward = Math.round((session.duration / 25) * 5); 
      await awardXP(userId!, xpReward);

      // If a habit was focused on, automatically log it as complete for today
      if (session.habitId) {
        const habitIdStr = session.habitId.toString();
        const habit = await Habit.findOne({ _id: habitIdStr, userId });
        const logDate = todayString();
        
        if (habit) {
          let log = await HabitLog.findOne({ habitId: habitIdStr, date: logDate });
          const currentHour = new Date().getHours();
          
          if (!log || !log.completed) {
            const habitXpAmount = getXPForCompletion(habit.difficulty || 'medium', habit.currentStreak || 0);
            await awardXP(userId!, habitXpAmount);

            if (log) {
              log.completed = true;
              log.xpEarned = habitXpAmount;
              log.notes = 'Completed via Focus Mode';
              log.completionTimestamp = new Date();
              log.completionHour = currentHour;
              await log.save();
            } else {
              log = await HabitLog.create({
                userId,
                habitId: habitIdStr,
                date: logDate,
                completed: true,
                xpEarned: habitXpAmount,
                notes: 'Completed via Focus Mode',
                completionTimestamp: new Date(),
                completionHour: currentHour,
              });
            }

            habit.totalCompletions += 1;
            await habit.save();

            const streak = await recalculateStreak(habitIdStr, logDate);

            // Check for badge unlocks
            try {
              const { checkAndAwardBadges } = await import('../services/badge.service');
              await checkAndAwardBadges(userId!, habitIdStr, streak);
            } catch (badgeErr) {
              console.error('Badge check error:', badgeErr);
            }
          }
        }
      }
    }

    sendSuccess(res, session, 'Session completed successfully');
  } catch (err) {
    sendError(res, 'Failed to complete session', 500, err);
  }
};

/**
 * POST /api/focus/:id/cancel
 * Cancels (deletes) an active session without reward.
 */
export const cancelSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    await FocusSession.findOneAndDelete({ _id: id, userId });

    sendSuccess(res, null, 'Session cancelled');
  } catch (err) {
    sendError(res, 'Failed to cancel session', 500, err);
  }
};

/**
 * GET /api/focus/history
 * Gets user's focus session history.
 */
export const getSessionHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    
    // Get last 50 completed sessions
    const sessions = await FocusSession.find({ userId, completed: true })
      .sort({ startTime: -1 })
      .limit(50)
      .populate('habitId', 'title icon color');

    // Aggregate stats
    const stats = await FocusSession.aggregate([
      { $match: { userId, completed: true, type: 'pomodoro' } },
      { $group: { _id: null, totalMinutes: { $sum: '$duration' }, count: { $sum: 1 } } }
    ]);

    const totalMinutes = stats[0]?.totalMinutes || 0;
    const pomodorosCompleted = stats[0]?.count || 0;

    sendSuccess(res, { sessions, stats: { totalMinutes, pomodorosCompleted } }, 'History retrieved');
  } catch (err) {
    sendError(res, 'Failed to get history', 500, err);
  }
};
