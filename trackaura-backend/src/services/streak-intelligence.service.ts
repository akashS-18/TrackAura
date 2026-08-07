import Habit from '../models/Habit';
import HabitLog from '../models/HabitLog';
import User from '../models/User';
import { toDateString } from '../utils/date.utils';

export interface StreakIntelligence {
  riskScore: number; // 0-100
  weakDays: { day: string; dayIndex: number; avgCompletion: number }[];
  isWeakDayToday: boolean;
  streakHistory: { date: string; completedAll: boolean }[];
  currentStreak: number;
  bestStreak: number;
  pendingToday: string[];
  prediction: string;
  burnoutScore: number;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Computes a Streak Risk Score (0–100) and weak-day analysis for a user.
 *
 * Components:
 *   - Missed days (last 7):         0-30 pts
 *   - Recent drop detected:         0-25 pts
 *   - Today is weak day:            0-20 pts
 *   - Pending habits ratio:         0-25 pts
 */
export async function getStreakIntelligence(userId: string): Promise<StreakIntelligence> {
  const now = new Date();
  const today = toDateString(now);
  const todayDow = now.getDay();

  const habits = await Habit.find({ userId, isArchived: false });
  const totalHabits = habits.length;
  const user = await User.findById(userId).select('currentStreak bestStreak').lean();

  // Get last 30 days of logs for pattern analysis
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const logs = await HabitLog.find({
    userId,
    date: { $gte: toDateString(thirtyDaysAgo) },
  }).lean();

  // ─── Day-of-Week Analysis ───
  // Count completions by day-of-week over last 30 days
  const dowStats: { total: number; completed: number }[] = Array.from({ length: 7 }, () => ({ total: 0, completed: 0 }));

  for (let i = 0; i < 30; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = toDateString(d);
    const dow = d.getDay();
    dowStats[dow].total += totalHabits;
    const dayCompleted = logs.filter(l => l.date === dateStr && l.completed).length;
    dowStats[dow].completed += dayCompleted;
  }

  const weakDays = dowStats
    .map((stat, idx) => ({
      day: DAY_NAMES[idx],
      dayIndex: idx,
      avgCompletion: stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0,
    }))
    .filter(d => d.avgCompletion < 50)
    .sort((a, b) => a.avgCompletion - b.avgCompletion);

  const isWeakDayToday = weakDays.some(d => d.dayIndex === todayDow);

  // ─── Last 7 Days Stats ───
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const last7Str = toDateString(sevenDaysAgo);
  const last7Logs = logs.filter(l => l.date >= last7Str);
  const completedLast7 = last7Logs.filter(l => l.completed).length;
  const possibleLast7 = totalHabits * 7;

  let missedDaysCount = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = toDateString(d);
    const dayCompleted = last7Logs.filter(l => l.date === dateStr && l.completed).length;
    if (dayCompleted === 0 && totalHabits > 0) missedDaysCount++;
  }

  // ─── Recent Drop ───
  const threeDaysAgo = new Date(now);
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  const threeDaysStr = toDateString(threeDaysAgo);
  const last3Completed = logs.filter(l => l.date >= threeDaysStr && l.completed).length;
  const last3Possible = totalHabits * 3;
  const last3Rate = last3Possible > 0 ? (last3Completed / last3Possible) * 100 : 0;

  const prev7Logs = logs.filter(l => l.date < threeDaysStr && l.date >= last7Str);
  const prev7Completed = prev7Logs.filter(l => l.completed).length;
  const prev7Possible = totalHabits * 4; // 7-3 = 4 days
  const prev7Rate = prev7Possible > 0 ? (prev7Completed / prev7Possible) * 100 : 0;
  const recentDrop = last3Rate < prev7Rate - 15;

  // ─── Pending Today ───
  const todayLogs = logs.filter(l => l.date === today);
  const completedTodayIds = new Set(todayLogs.filter(l => l.completed).map(l => String(l.habitId)));
  const pendingToday = habits.filter(h => !completedTodayIds.has(String(h._id))).map(h => h.title);

  // ─── Risk Score Calculation ───
  const missedDaysPts = totalHabits > 0 ? (missedDaysCount / 7) * 30 : 0;
  const recentDropPts = recentDrop ? 25 : 0;
  const weakDayPts = isWeakDayToday ? 20 : 0;
  const pendingPts = totalHabits > 0 ? (pendingToday.length / totalHabits) * 25 : 0;

  const riskScore = Math.min(100, Math.round(missedDaysPts + recentDropPts + weakDayPts + pendingPts));

  // ─── Streak History (last 14 days) ───
  const streakHistory: { date: string; completedAll: boolean }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = toDateString(d);
    const dayCompleted = logs.filter(l => l.date === dateStr && l.completed).length;
    streakHistory.push({ date: dateStr, completedAll: totalHabits > 0 && dayCompleted >= totalHabits });
  }

  // ─── Prediction Text ───
  let prediction = '';
  if (riskScore >= 70) {
    prediction = `⚠️ High risk of breaking your streak today. ${isWeakDayToday ? `${DAY_NAMES[todayDow]}s are historically your weakest day.` : 'Your recent consistency has dropped significantly.'}`;
  } else if (riskScore >= 40) {
    prediction = `⚡ Moderate risk. ${pendingToday.length} habit${pendingToday.length !== 1 ? 's' : ''} still pending. ${weakDays.length > 0 ? `Watch out for ${weakDays.map(d => d.day + 's').join(', ')}.` : ''}`;
  } else {
    prediction = `✅ Low risk. You're on track! ${user?.currentStreak ? `Current streak: ${user.currentStreak} days.` : 'Keep building momentum.'}`;
  }

  // ─── Burnout Score Calculation ───
  const { buildHabitInsightSummary } = await import('./notification.service');
  const { calculateBurnoutScore } = await import('./detection.service');
  const summary = await buildHabitInsightSummary(userId);
  const { burnoutScore } = calculateBurnoutScore(summary);

  return {
    riskScore,
    weakDays,
    isWeakDayToday,
    streakHistory,
    currentStreak: user?.currentStreak || 0,
    bestStreak: user?.bestStreak || 0,
    pendingToday,
    prediction,
    burnoutScore,
  };
}
