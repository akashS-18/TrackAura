import { Response } from 'express';
import HabitLog from '../models/HabitLog';
import Habit from '../models/Habit';
import User from '../models/User';
import { sendSuccess, sendError } from '../utils/response.utils';
import { AuthRequest } from '../middlewares/auth.middleware';
import { getMonthDates, toDateString } from '../utils/date.utils';
import { getLevel } from '../utils/level.utils';

export const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const today = toDateString(new Date());
    const user = await User.findById(req.userId).select('-passwordHash');
    if (!user) { sendError(res, 'User not found', 404); return; }

    const totalHabits = await Habit.countDocuments({ userId: req.userId, isArchived: false });
    const todayLogs = await HabitLog.find({ userId: req.userId, date: today });
    const completedToday = todayLogs.filter(l => l.completed).length;

    // Monthly stats
    const now = new Date();
    const monthDates = getMonthDates(now.getFullYear(), now.getMonth() + 1);
    const monthLogs = await HabitLog.find({
      userId: req.userId,
      date: { $in: monthDates },
      completed: true,
    });

    const possibleMonthlyCompletions = totalHabits * now.getDate();
    const monthlyCompletionPct = possibleMonthlyCompletions > 0
      ? Math.round((monthLogs.length / possibleMonthlyCompletions) * 100)
      : 0;

    const levelInfo = getLevel(user.totalXP);

    // Category-wise progress (this month)
    const habits = await Habit.find({ userId: req.userId, isArchived: false });
    const categoryMap: Record<string, { name: string; color: string; total: number; completed: number }> = {};
    for (const habit of habits) {
      const catName = habit.categoryName || 'Uncategorized';
      const catColor = habit.categoryColor || '#EFA3B1';
      if (!categoryMap[catName]) categoryMap[catName] = { name: catName, color: catColor, total: 0, completed: 0 };
      categoryMap[catName].total += monthDates.length;
      categoryMap[catName].completed += monthLogs.filter(l => String(l.habitId) === String(habit._id)).length;
    }

    const categoryProgress = Object.values(categoryMap).map(c => ({
      name: c.name,
      color: c.color,
      percentage: c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0,
    }));

    sendSuccess(res, {
      user: {
        id: user._id, name: user.name, email: user.email,
        totalXP: user.totalXP, level: user.level, currentStreak: user.currentStreak,
        bestStreak: user.bestStreak, themeMode: user.themeMode,
        levelInfo,
      },
      today: { total: totalHabits, completed: completedToday, percentage: totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0 },
      monthly: { completionPercentage: monthlyCompletionPct, logsCount: monthLogs.length },
      categoryProgress,
    });
  } catch (err) {
    sendError(res, 'Failed to get dashboard stats', 500, err);
  }
};

export const getAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const m = Number(month) || now.getMonth() + 1;
    const y = Number(year) || now.getFullYear();

    const habits = await Habit.find({ userId: req.userId, isArchived: false });
    const totalHabits = habits.length;
    const monthDates = getMonthDates(y, m);

    const logs = await HabitLog.find({
      userId: req.userId,
      date: { $in: monthDates },
    });

    // Daily completion data
    const dailyData = monthDates.map(date => {
      const dayLogs = logs.filter(l => l.date === date);
      const completed = dayLogs.filter(l => l.completed).length;
      return {
        date,
        day: new Date(date).getDate(),
        completed,
        total: totalHabits,
        percentage: totalHabits > 0 ? Math.round((completed / totalHabits) * 100) : 0,
      };
    });

    // Weekly breakdown
    const weeklyData: { week: number; completed: number; total: number; percentage: number }[] = [];
    for (let w = 1; w <= 5; w++) {
      const weekDates = monthDates.filter(d => {
        const day = new Date(d).getDate();
        return Math.ceil(day / 7) === w;
      });
      const weekLogs = logs.filter(l => weekDates.includes(l.date) && l.completed);
      const weekTotal = totalHabits * weekDates.length;
      weeklyData.push({
        week: w,
        completed: weekLogs.length,
        total: weekTotal,
        percentage: weekTotal > 0 ? Math.round((weekLogs.length / weekTotal) * 100) : 0,
      });
    }

    // Category breakdown
    const categoryMap: Record<string, { name: string; color: string; completed: number; total: number }> = {};
    for (const habit of habits) {
      const catName = habit.categoryName || 'Uncategorized';
      const catColor = habit.categoryColor || '#EFA3B1';
      if (!categoryMap[catName]) categoryMap[catName] = { name: catName, color: catColor, completed: 0, total: 0 };
      categoryMap[catName].total += monthDates.length;
      categoryMap[catName].completed += logs.filter(l => String(l.habitId) === String(habit._id) && l.completed).length;
    }
    const categoryData = Object.values(categoryMap).map(c => ({
      name: c.name,
      color: c.color,
      percentage: c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0,
      completions: c.completed,
    }));

    // Habit performance
    const habitData = habits.map(habit => {
      const habitLogs = logs.filter(l => String(l.habitId) === String(habit._id));
      const completed = habitLogs.filter(l => l.completed).length;
      return {
        id: habit._id,
        title: habit.title,
        icon: habit.icon || habit.emoji,
        completions: completed,
        total: monthDates.length,
        percentage: monthDates.length > 0 ? Math.round((completed / monthDates.length) * 100) : 0,
        currentStreak: habit.currentStreak,
        bestStreak: habit.bestStreak,
      };
    });

    const totalCompleted = logs.filter(l => l.completed).length;
    const totalPossible = totalHabits * monthDates.length;

    sendSuccess(res, {
      overview: {
        totalHabits,
        totalCompleted,
        totalPossible,
        completionPercentage: totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0,
      },
      dailyData,
      weeklyData,
      categoryData,
      habitData: habitData.sort((a, b) => b.percentage - a.percentage),

      // ─── Time-of-Day Distribution ───
      timeOfDayData: (() => {
        const morningLogs = logs.filter(l => l.completed && l.completionHour !== undefined && l.completionHour < 12).length;
        const afternoonLogs = logs.filter(l => l.completed && l.completionHour !== undefined && l.completionHour >= 12 && l.completionHour < 18).length;
        const eveningLogs = logs.filter(l => l.completed && l.completionHour !== undefined && l.completionHour >= 18).length;
        const total = morningLogs + afternoonLogs + eveningLogs;
        return [
          { name: 'Morning', value: morningLogs, percentage: total > 0 ? Math.round((morningLogs / total) * 100) : 0 },
          { name: 'Afternoon', value: afternoonLogs, percentage: total > 0 ? Math.round((afternoonLogs / total) * 100) : 0 },
          { name: 'Evening', value: eveningLogs, percentage: total > 0 ? Math.round((eveningLogs / total) * 100) : 0 },
        ];
      })(),

      // ─── Day-of-Week Breakdown ───
      dayOfWeekData: (() => {
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return dayNames.map((name, idx) => {
          const dayDates = monthDates.filter(d => new Date(d).getDay() === idx);
          const dayLogs = logs.filter(l => dayDates.includes(l.date) && l.completed);
          const possible = totalHabits * dayDates.length;
          return {
            name,
            completed: dayLogs.length,
            total: possible,
            percentage: possible > 0 ? Math.round((dayLogs.length / possible) * 100) : 0,
          };
        });
      })(),
    });
  } catch (err) {
    sendError(res, 'Failed to get analytics', 500, err);
  }
};

/**
 * GET /api/analytics/streak-intelligence
 * Returns streak risk score, weak days, and prediction.
 */
export const getStreakIntelligenceData = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) { sendError(res, 'User not authenticated', 401); return; }

    const { getStreakIntelligence } = await import('../services/streak-intelligence.service');
    const intelligence = await getStreakIntelligence(userId);

    sendSuccess(res, intelligence, 'Streak intelligence data retrieved');
  } catch (err) {
    sendError(res, 'Failed to get streak intelligence', 500, err);
  }
};
