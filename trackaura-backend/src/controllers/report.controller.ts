import { Response } from 'express';
import Report from '../models/Report';
import Habit from '../models/Habit';
import HabitLog from '../models/HabitLog';
import User from '../models/User';
import { sendSuccess, sendError } from '../utils/response.utils';
import { AuthRequest } from '../middlewares/auth.middleware';
import { getMonthDates } from '../utils/date.utils';
import { generateReportPDF } from '../services/pdf.service';

export const generateReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { month, year } = req.body;
    if (!month || !year) { sendError(res, 'Month and year required', 400); return; }

    const user = await User.findById(req.userId).select('-passwordHash');
    if (!user) { sendError(res, 'User not found', 404); return; }

    const habits = await Habit.find({ userId: req.userId, isArchived: false });
    const monthDates = getMonthDates(Number(year), Number(month));
    const logs = await HabitLog.find({ userId: req.userId, date: { $in: monthDates } });

    const completedLogs = logs.filter(l => l.completed);
    const totalPossible = habits.length * monthDates.length;
    const completionPercentage = totalPossible > 0 ? Math.round((completedLogs.length / totalPossible) * 100) : 0;
    const totalXPEarned = completedLogs.reduce((sum, l) => sum + l.xpEarned, 0);

    // Category breakdown
    const catMap: Record<string, { name: string; color: string; completed: number; total: number }> = {};
    for (const habit of habits) {
      const name = habit.categoryName || 'Uncategorized';
      const color = habit.categoryColor || '#EFA3B1';
      if (!catMap[name]) catMap[name] = { name, color, completed: 0, total: 0 };
      catMap[name].total += monthDates.length;
      catMap[name].completed += completedLogs.filter(l => String(l.habitId) === String(habit._id)).length;
    }

    const habitBreakdown = habits.map(habit => {
      const completions = completedLogs.filter(l => String(l.habitId) === String(habit._id)).length;
      return {
        title: habit.title,
        completions,
        percentage: monthDates.length > 0 ? Math.round((completions / monthDates.length) * 100) : 0,
        streak: habit.currentStreak,
      };
    });

    const summaryData = {
      totalHabits: habits.length,
      completedCount: completedLogs.length,
      completionPercentage,
      totalXPEarned,
      bestStreak: user.bestStreak,
      categoryBreakdown: Object.values(catMap).map(c => ({
        name: c.name,
        percentage: c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0,
        color: c.color,
      })),
      habitBreakdown,
    };

    const pdfUrl = await generateReportPDF({
      month: Number(month),
      year: Number(year),
      generatedAt: new Date(),
      summaryData
    });

    const report = await Report.create({
      userId: req.userId,
      month: Number(month),
      year: Number(year),
      generatedAt: new Date(),
      pdfUrl,
      summaryData,
    });

    sendSuccess(res, { report, userName: user.name }, 'Report generated', 201);
  } catch (err) {
    sendError(res, 'Failed to generate report', 500, err);
  }
};

export const getReports = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const reports = await Report.find({ userId: req.userId }).sort({ generatedAt: -1 });
    sendSuccess(res, reports);
  } catch (err) {
    sendError(res, 'Failed to fetch reports', 500, err);
  }
};

export const getReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const report = await Report.findOne({ _id: req.params.id, userId: req.userId });
    if (!report) { sendError(res, 'Report not found', 404); return; }
    const user = await User.findById(req.userId).select('name');
    sendSuccess(res, { report, userName: user?.name });
  } catch (err) {
    sendError(res, 'Failed to fetch report', 500, err);
  }
};
