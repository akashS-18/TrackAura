import Achievement from '../models/Achievement';
import Habit from '../models/Habit';
import HabitLog from '../models/HabitLog';
import User from '../models/User';
import { BADGE_DEFINITIONS, BadgeDefinition } from '../config/constants';
import { toDateString } from '../utils/date.utils';

interface UnlockedBadge {
  key: string;
  title: string;
  description: string;
  icon: string;
}

/**
 * Checks and awards badges after a habit toggle.
 * Returns array of newly unlocked badges (for client toast notifications).
 */
export async function checkAndAwardBadges(
  userId: string,
  habitId: string,
  currentStreak: number
): Promise<UnlockedBadge[]> {
  const newBadges: UnlockedBadge[] = [];

  // Get existing badges for this user
  const existing = await Achievement.find({ userId }).select('badgeKey').lean();
  const earnedKeys = new Set(existing.map(a => a.badgeKey));

  // Helper: try to award a badge if not already earned
  const tryAward = async (def: BadgeDefinition) => {
    if (earnedKeys.has(def.key)) return;
    try {
      await Achievement.create({
        userId,
        title: def.title,
        description: def.description,
        icon: def.icon,
        type: def.type,
        badgeKey: def.key,
        criteria: { triggeredBy: habitId },
      });
      newBadges.push({ key: def.key, title: def.title, description: def.description, icon: def.icon });
      earnedKeys.add(def.key); // Prevent duplicate in same batch
    } catch (err: any) {
      // Unique index violation = already earned (race condition safe)
      if (err.code !== 11000) throw err;
    }
  };

  // ─── Streak Badges ───
  const streakBadges: Record<number, string> = { 7: 'STREAK_7', 14: 'STREAK_14', 30: 'STREAK_30', 60: 'STREAK_60', 100: 'STREAK_100' };
  for (const [threshold, key] of Object.entries(streakBadges)) {
    if (currentStreak >= Number(threshold)) {
      const def = BADGE_DEFINITIONS.find(b => b.key === key);
      if (def) await tryAward(def);
    }
  }

  // ─── Completion Count Badges ───
  const user = await User.findById(userId).lean();
  if (user) {
    // Total completions across all habits
    const totalCompletions = await HabitLog.countDocuments({ userId, completed: true });

    const completionBadges: Record<number, string> = { 50: 'TOTAL_50', 100: 'TOTAL_100', 500: 'TOTAL_500' };
    for (const [threshold, key] of Object.entries(completionBadges)) {
      if (totalCompletions >= Number(threshold)) {
        const def = BADGE_DEFINITIONS.find(b => b.key === key);
        if (def) await tryAward(def);
      }
    }

    // XP milestones
    const xpBadges: Record<number, string> = { 1000: 'XP_1000', 10000: 'XP_10000' };
    for (const [threshold, key] of Object.entries(xpBadges)) {
      if (user.totalXP >= Number(threshold)) {
        const def = BADGE_DEFINITIONS.find(b => b.key === key);
        if (def) await tryAward(def);
      }
    }

    // Level milestones
    const levelBadges: Record<number, string> = { 10: 'LEVEL_10', 25: 'LEVEL_25' };
    for (const [threshold, key] of Object.entries(levelBadges)) {
      if (user.level >= Number(threshold)) {
        const def = BADGE_DEFINITIONS.find(b => b.key === key);
        if (def) await tryAward(def);
      }
    }
  }

  // ─── Habit Count Badges ───
  const habitCount = await Habit.countDocuments({ userId, isArchived: false });
  const habitCountBadges: Record<number, string> = { 1: 'FIRST_HABIT', 5: 'FIVE_HABITS', 10: 'TEN_HABITS' };
  for (const [threshold, key] of Object.entries(habitCountBadges)) {
    if (habitCount >= Number(threshold)) {
      const def = BADGE_DEFINITIONS.find(b => b.key === key);
      if (def) await tryAward(def);
    }
  }

  // ─── Time-Based Badges (Early Bird / Night Owl) ───
  if (!earnedKeys.has('EARLY_BIRD')) {
    const earlyCount = await HabitLog.countDocuments({ userId, completed: true, completionHour: { $lt: 8 } });
    if (earlyCount >= 10) {
      const def = BADGE_DEFINITIONS.find(b => b.key === 'EARLY_BIRD');
      if (def) await tryAward(def);
    }
  }
  if (!earnedKeys.has('NIGHT_OWL')) {
    const nightCount = await HabitLog.countDocuments({ userId, completed: true, completionHour: { $gte: 20 } });
    if (nightCount >= 10) {
      const def = BADGE_DEFINITIONS.find(b => b.key === 'NIGHT_OWL');
      if (def) await tryAward(def);
    }
  }

  // ─── Perfect Week Badge ───
  if (!earnedKeys.has('PERFECT_WEEK')) {
    const now = new Date();
    const habits = await Habit.find({ userId, isArchived: false });
    if (habits.length > 0) {
      let perfectDays = 0;
      for (let i = 0; i < 7; i++) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const dateStr = toDateString(d);
        const dayLogs = await HabitLog.countDocuments({ userId, date: dateStr, completed: true });
        if (dayLogs >= habits.length) {
          perfectDays++;
        } else {
          break; // Must be consecutive
        }
      }
      if (perfectDays >= 7) {
        const def = BADGE_DEFINITIONS.find(b => b.key === 'PERFECT_WEEK');
        if (def) await tryAward(def);
      }
    }
  }

  return newBadges;
}

/**
 * Get all badges for a user, marking which are earned.
 */
export async function getUserBadges(userId: string) {
  const earned = await Achievement.find({ userId }).lean();
  const earnedMap = new Map(earned.map(a => [a.badgeKey, a]));

  return BADGE_DEFINITIONS.map(def => ({
    ...def,
    earned: earnedMap.has(def.key),
    unlockedAt: earnedMap.get(def.key)?.unlockedAt || null,
  }));
}
