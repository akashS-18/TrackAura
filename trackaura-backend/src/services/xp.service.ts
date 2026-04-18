import User from '../models/User';
import { getLevel } from '../utils/level.utils';
import { XP_VALUES, DIFFICULTY_MULTIPLIER, getStreakBonusMultiplier } from '../config/constants';

/**
 * Awards XP to a user and recalculates their level.
 */
export const awardXP = async (userId: string, amount: number): Promise<void> => {
  const user = await User.findById(userId);
  if (!user) return;

  user.totalXP = Math.max(0, user.totalXP + amount);
  const levelInfo = getLevel(user.totalXP);
  user.level = levelInfo.level;
  await user.save();
};

/**
 * Calculates XP earned for completing a habit based on difficulty and current streak.
 * Formula: BASE_XP * DIFFICULTY_MULTIPLIER * STREAK_BONUS
 */
export const getXPForCompletion = (
  difficulty: string = 'medium',
  currentStreak: number = 0
): number => {
  const base = XP_VALUES.HABIT_COMPLETE;
  const diffMultiplier = DIFFICULTY_MULTIPLIER[difficulty] || DIFFICULTY_MULTIPLIER.medium;
  const streakMultiplier = getStreakBonusMultiplier(currentStreak);
  return Math.round(base * diffMultiplier * streakMultiplier);
};

export const getXPAllHabitsBonus = (): number => XP_VALUES.ALL_HABITS_BONUS;
export const getXP7DayBonus = (): number => XP_VALUES.STREAK_7_BONUS;
export const getXP30DayBonus = (): number => XP_VALUES.STREAK_30_BONUS;
