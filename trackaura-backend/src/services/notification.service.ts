import Habit from '../models/Habit';
import HabitLog from '../models/HabitLog';
import User from '../models/User';
import Notification from '../models/Notification';
import { toDateString } from '../utils/date.utils';
import { HabitInsightSummary, detectTrigger } from './detection.service';
import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Builds a comprehensive habit insight summary for a given user.
 * Queries habits, logs, and user data from the last 10 days.
 */
export async function buildHabitInsightSummary(userId: string): Promise<HabitInsightSummary> {
  const now = new Date();
  const today = toDateString(now);

  const habits = await Habit.find({ userId, isArchived: false });
  const totalHabits = habits.length;

  // Get user data for streaks
  const user = await User.findById(userId).select('currentStreak bestStreak');

  // Last 10 days of logs (need extra days for "previous 7" comparison)
  const tenDaysAgo = new Date(now);
  tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);

  const logs = await HabitLog.find({
    userId,
    date: { $gte: toDateString(tenDaysAgo) },
  });

  // Today's logs — find pending habits
  const todayLogs = logs.filter((l) => l.date === today);
  const completedTodayIds = new Set(
    todayLogs.filter((l) => l.completed).map((l) => String(l.habitId))
  );
  const pendingToday = habits
    .filter((h) => !completedTodayIds.has(String(h._id)))
    .map((h) => h.title);

  // Last 7 days
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const last7Str = toDateString(sevenDaysAgo);

  const last7Logs = logs.filter((l) => l.date >= last7Str);
  const completedLast7 = last7Logs.filter((l) => l.completed).length;
  const possibleLast7 = totalHabits * 7;
  const completionRate = possibleLast7 > 0 ? Math.round((completedLast7 / possibleLast7) * 100) : 0;

  // Per-habit stats over last 7 days
  const habitStats = habits.map((h) => {
    const hLogs = last7Logs.filter((l) => String(l.habitId) === String(h._id));
    const hCompleted = hLogs.filter((l) => l.completed).length;
    const pct = 7 > 0 ? (hCompleted / 7) * 100 : 0;
    return { title: h.title, pct };
  });

  const weakestHabits = habitStats.filter((h) => h.pct < 30).map((h) => h.title);
  const strongestHabits = habitStats.filter((h) => h.pct > 70).map((h) => h.title);

  // Days with zero completions in last 7 days
  const daySet = new Set<string>();
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    daySet.add(toDateString(d));
  }

  let missedDays = 0;
  for (const dateStr of daySet) {
    const dayCompleted = last7Logs.filter(
      (l) => l.date === dateStr && l.completed
    ).length;
    if (dayCompleted === 0) missedDays++;
  }

  // Recent drop: last 3 days vs previous 7 days average
  const threeDaysAgo = new Date(now);
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  const threeDaysStr = toDateString(threeDaysAgo);

  const last3Logs = logs.filter((l) => l.date >= threeDaysStr);
  const last3Completed = last3Logs.filter((l) => l.completed).length;
  const last3Possible = totalHabits * 3;
  const last3DaysRate = last3Possible > 0 ? Math.round((last3Completed / last3Possible) * 100) : 0;

  // Previous 7 days (from day -10 to day -3)
  const prev7Logs = logs.filter((l) => l.date < threeDaysStr);
  const prev7Completed = prev7Logs.filter((l) => l.completed).length;
  const prev7Possible = totalHabits * 7;
  const prev7DaysRate = prev7Possible > 0 ? Math.round((prev7Completed / prev7Possible) * 100) : 0;

  const recentDrop = last3DaysRate < prev7DaysRate - 15; // 15% drop threshold

  // Calculate difficulty distribution
  const difficultyDistribution = { easy: 0, medium: 0, hard: 0 };
  habits.forEach(h => {
    if (h.difficulty === 'easy') difficultyDistribution.easy++;
    else if (h.difficulty === 'hard') difficultyDistribution.hard++;
    else difficultyDistribution.medium++;
  });

  // Calculate consecutive missed days (going back from yesterday)
  let consecutiveMissedDays = 0;
  for (let i = 1; i <= 7; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dStr = toDateString(d);
    const dayCompleted = last7Logs.filter(l => l.date === dStr && l.completed).length;
    if (dayCompleted === 0) {
      consecutiveMissedDays++;
    } else {
      break;
    }
  }

  // Detect milestone streak (7, 30, 100) — flag only if exactly on a milestone today
  const streak = user?.currentStreak || 0;
  const MILESTONES = [7, 30, 100];
  const milestoneStreak = MILESTONES.includes(streak) ? streak : undefined;

  // Time-of-day breakdown using completionHour (0-23)
  const completedLogs7 = last7Logs.filter(l => l.completed && l.completionHour !== undefined);
  const timeOfDayStats = {
    morning:   completedLogs7.filter(l => (l.completionHour as number) >= 5  && (l.completionHour as number) < 12).length,
    afternoon: completedLogs7.filter(l => (l.completionHour as number) >= 12 && (l.completionHour as number) < 17).length,
    evening:   completedLogs7.filter(l => (l.completionHour as number) >= 17 && (l.completionHour as number) < 22).length,
    night:     completedLogs7.filter(l => (l.completionHour as number) >= 22 || (l.completionHour as number) < 5).length,
  };

  // Week-over-week percentage change
  const weekOverWeekChange = prev7DaysRate > 0
    ? Math.round(((last3DaysRate - prev7DaysRate) / prev7DaysRate) * 100)
    : 0;

  return {
    completionRate,
    totalHabits,
    currentStreak: user?.currentStreak || 0,
    bestStreak: user?.bestStreak || 0,
    pendingToday,
    weakestHabits,
    strongestHabits,
    recentDrop,
    missedDays,
    totalCompletedLast7: completedLast7,
    totalPossibleLast7: possibleLast7,
    last3DaysRate,
    prev7DaysRate,
    difficultyDistribution,
    consecutiveMissedDays,
    milestoneStreak,
    timeOfDayStats,
    weekOverWeekChange,
  };
}

/**
 * Generates a proactive notification for the user.
 * Returns the saved notification or null if no trigger was detected.
 */
export async function generateNotification(userId: string) {
  const summary = await buildHabitInsightSummary(userId);
  const trigger = detectTrigger(summary);

  if (!trigger) return null;

  // AI smart notification 24-hour rate limiting
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const existingAlert = await Notification.findOne({
    userId,
    createdAt: { $gte: todayStart }
  });

  if (existingAlert) {
    // Already sent a proactive alert today, prevent spam
    return null;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('GEMINI_API_KEY not configured');
    return null;
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const prompt = `You are AsHH, the AI habit coach inside TrackAura.

Generate a short, high-impact notification message for the user.

Context:
${JSON.stringify(summary, null, 2)}

Trigger:
${trigger}

Rules:
- Max 2–3 lines only
- Clear, actionable
- Slight urgency if needed
- Friendly but premium tone
- No fluff
- Focus on action

Trigger meanings:
- STREAK_RISK → user may lose streak today
- LOW_CONSISTENCY → user is inconsistent recently
- HABIT_RISK → specific habit repeatedly missed
- BURNOUT_WARNING → user overloaded or dropping performance
- REMINDER_OPTIMIZATION → suggest better timing
- MISSED_HABIT_ALERT → a habit they usually do by now is still pending (mention the habit by name)
- MOTIVATIONAL_NUDGE → user hasn't logged anything for 2+ days, they need a warm re-engagement message
- STREAK_CELEBRATION → user just hit a milestone streak (7, 30, or 100 days) — celebrate enthusiastically!

Output format:
- Message only (no explanation, no quotes, no prefix)`;

  try {
    const result = await model.generateContent(prompt);
    const message = result.response.text().trim();

    const notification = await Notification.create({
      userId,
      trigger,
      message,
    });

    await deliverNotification(notification);
    return notification;
  } catch (err) {
    console.error('Gemini notification generation error:', err);

    // Fallback messages per trigger
    const fallbacks: Record<string, string> = {
      STREAK_RISK: 'Your streak is at risk today. Complete your pending habits to keep it alive.',
      BURNOUT_WARNING: 'You seem overloaded. Consider pausing 1-2 habits to regain focus.',
      HABIT_RISK: 'Some habits are being consistently missed. Try lighter versions to stay on track.',
      LOW_CONSISTENCY: 'Your consistency has dropped recently. Focus on just 2-3 core habits today.',
      REMINDER_OPTIMIZATION: 'Try adjusting your habit reminders for better timing.',
      MISSED_HABIT_ALERT: `"${summary.pendingToday[0] || 'A key habit'}" is still pending — you usually do it by now. Don't break the chain!`,
      MOTIVATIONAL_NUDGE: `It's been ${summary.consecutiveMissedDays || 2}+ days since you last logged. A single habit today is all it takes to restart your momentum.`,
      STREAK_CELEBRATION: `🔥 ${summary.milestoneStreak}-day streak! You've crossed a major milestone. Keep this fire alive!`,
    };

    const notification = await Notification.create({
      userId,
      trigger,
      message: fallbacks[trigger] || 'Stay consistent — every small step counts.',
    });

    await deliverNotification(notification);
    return notification;
  }
}

/**
 * Handles multi-channel routing logic (prep for web-push payload mapping)
 */
async function deliverNotification(notification: any) {
  // Always save to in-app notification center (already done via Notification.create)
  
  // Future architecture for Web Push:
  const activePushTriggers = ['STREAK_RISK', 'MISSED_HABIT_ALERT', 'BURNOUT_WARNING', 'WEEKLY_REPORT_READY'];
  if (activePushTriggers.includes(notification.trigger)) {
    // const user = await User.findById(notification.userId).select('pushSubscriptions');
    // if (user && user.pushSubscriptions.length > 0) {
    //   const payload = JSON.stringify({ title: 'TrackAura Coach', body: notification.message });
    //   user.pushSubscriptions.forEach(sub => {
    //     webpush.sendNotification(sub, payload).catch(err => console.error('Push error', err));
    //   });
    // }
  }
}

/**
 * Generates a weekly AI report via Gemini.
 */
export async function generateWeeklyReport(userId: string): Promise<string> {
  const summary = await buildHabitInsightSummary(userId);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return 'Weekly report unavailable. AI service not configured.';
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  // Build a readable time-of-day peak string
  const tod = summary.timeOfDayStats || { morning: 0, afternoon: 0, evening: 0, night: 0 };
  const peakTime = Object.entries(tod).reduce((a, b) => (b[1] > a[1] ? b : a), ['none', 0])[0];

  // Difficulty-weighted score this week
  const diffDist = summary.difficultyDistribution || { easy: 0, medium: 0, hard: 0 };
  const weightedScore = Math.round(
    (diffDist.easy * 1 + diffDist.medium * 1.5 + diffDist.hard * 2.5) * (summary.completionRate / 100)
  );

  const trendText =
    summary.weekOverWeekChange !== undefined
      ? summary.weekOverWeekChange > 0
        ? `+${summary.weekOverWeekChange}% vs prior period`
        : `${summary.weekOverWeekChange}% vs prior period`
      : 'trend data unavailable';

  const prompt = `You are AsHH, the elite AI habit coach inside TrackAura.

Generate a highly personalized, data-driven weekly behavior report. Every section must reference specific numbers from the data below.

KEY METRICS:
- This week's completion rate: ${summary.completionRate}% (${trendText})
- Streak: ${summary.currentStreak} days current / ${summary.bestStreak} days best
- Habits tracked: ${summary.totalHabits} (${diffDist.easy} easy, ${diffDist.medium} medium, ${diffDist.hard} hard)
- Difficulty-weighted score: ${weightedScore} pts
- Peak completion time: ${peakTime} (morning=${tod.morning}, afternoon=${tod.afternoon}, evening=${tod.evening}, night=${tod.night})
- Missed days this week: ${summary.missedDays}/7
- Strongest habits: ${summary.strongestHabits.join(', ') || 'none yet'}
- Weakest habits (<30%): ${summary.weakestHabits.join(', ') || 'none'}
- Recent drop detected: ${summary.recentDrop ? 'YES — last 3 days rate dropped significantly' : 'No'}
- Consecutive missed days: ${summary.consecutiveMissedDays || 0}

FULL DATA (for deeper analysis):
${JSON.stringify({ last3DaysRate: summary.last3DaysRate, prev7DaysRate: summary.prev7DaysRate, difficultyDistribution: diffDist, timeOfDayStats: tod }, null, 2)}

RULES:
- 120–180 words total
- Premium, warm, coach-like tone — not robotic
- Every section must cite a specific number or habit name from the data
- Connect time-of-day patterns to performance when relevant
- If recentDrop is YES, acknowledge it directly with empathy
- If weekOverWeekChange is positive, highlight the improvement energetically

Output format (use EXACTLY these headers on separate lines, no markdown, no bullets):

Weekly Overview: [Performance summary + week-over-week trend with numbers]
Strongest Habit: [Best-performing habit with % or streak]
Weakest Pattern: [What slipped and why — link to time-of-day or difficulty if relevant]
Key Insight: [One specific, data-driven pattern — reference morning/afternoon/evening stats or difficulty mix]
Improvement Suggestion: [One concrete, specific action for next week]
Motivational Closing: [One sentence — energizing, personal, not generic]

Do not add any text, markdown, or explanation outside these 6 sections.`;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (err) {
    console.error('Gemini weekly report error:', err);
    return `Weekly Overview: You completed ${summary.completionRate}% of your habits this week.\nStrongest Habit: ${summary.strongestHabits[0] || 'Keep tracking to find your strongest habit.'}\nWeakest Pattern: ${summary.weakestHabits[0] || 'No weak patterns detected yet.'}\nKey Insight: Consistency is key — even small completions matter.\nImprovement Suggestion: Focus on completing at least 2 habits daily.\nMotivational Closing: Every step forward counts. Keep going!`;
  }
}
