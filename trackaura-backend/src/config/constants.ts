// ─── XP Values ───
export const XP_VALUES = {
  HABIT_COMPLETE: 10,
  ALL_HABITS_BONUS: 50,
  STREAK_7_BONUS: 100,
  STREAK_30_BONUS: 250,
};

// ─── Difficulty Multipliers ───
export const DIFFICULTY_MULTIPLIER: Record<string, number> = {
  easy: 1,
  medium: 1.5,
  hard: 2.5,
};

// ─── Streak XP Bonus Multiplier ───
export function getStreakBonusMultiplier(streak: number): number {
  if (streak >= 30) return 1.5;
  if (streak >= 7) return 1.2;
  return 1.0;
}

// ─── 25-Level System ───
export const LEVEL_THRESHOLDS = [
  { level: 1,  minXP: 0,     maxXP: 100,   title: 'Beginner' },
  { level: 2,  minXP: 101,   maxXP: 250,   title: 'Apprentice' },
  { level: 3,  minXP: 251,   maxXP: 450,   title: 'Novice' },
  { level: 4,  minXP: 451,   maxXP: 700,   title: 'Student' },
  { level: 5,  minXP: 701,   maxXP: 1000,  title: 'Consistent' },
  { level: 6,  minXP: 1001,  maxXP: 1400,  title: 'Committed' },
  { level: 7,  minXP: 1401,  maxXP: 1900,  title: 'Dedicated' },
  { level: 8,  minXP: 1901,  maxXP: 2500,  title: 'Disciplined' },
  { level: 9,  minXP: 2501,  maxXP: 3200,  title: 'Focused' },
  { level: 10, minXP: 3201,  maxXP: 4000,  title: 'Determined' },
  { level: 11, minXP: 4001,  maxXP: 5000,  title: 'Resilient' },
  { level: 12, minXP: 5001,  maxXP: 6200,  title: 'Relentless' },
  { level: 13, minXP: 6201,  maxXP: 7600,  title: 'Warrior' },
  { level: 14, minXP: 7601,  maxXP: 9200,  title: 'Achiever' },
  { level: 15, minXP: 9201,  maxXP: 11000, title: 'Master' },
  { level: 16, minXP: 11001, maxXP: 13200, title: 'Expert' },
  { level: 17, minXP: 13201, maxXP: 15800, title: 'Sage' },
  { level: 18, minXP: 15801, maxXP: 18800, title: 'Legend' },
  { level: 19, minXP: 18801, maxXP: 22200, title: 'Champion' },
  { level: 20, minXP: 22201, maxXP: 26000, title: 'Elite' },
  { level: 21, minXP: 26001, maxXP: 30500, title: 'Grandmaster' },
  { level: 22, minXP: 30501, maxXP: 36000, title: 'Ascendant' },
  { level: 23, minXP: 36001, maxXP: 42500, title: 'Transcendent' },
  { level: 24, minXP: 42501, maxXP: 50000, title: 'Aura King' },
  { level: 25, minXP: 50001, maxXP: Infinity, title: 'Aura God' },
];

// ─── Badge Definitions ───
export interface BadgeDefinition {
  key: string;
  title: string;
  description: string;
  icon: string;
  type: 'streak' | 'completion' | 'consistency' | 'special';
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  // Streak badges
  { key: 'STREAK_7',     title: '7-Day Warrior',      description: 'Maintain a 7-day streak on any habit',       icon: '🔥', type: 'streak' },
  { key: 'STREAK_14',    title: 'Two-Week Titan',      description: 'Maintain a 14-day streak on any habit',      icon: '💪', type: 'streak' },
  { key: 'STREAK_30',    title: '30-Day Legend',        description: 'Maintain a 30-day streak on any habit',      icon: '🏆', type: 'streak' },
  { key: 'STREAK_60',    title: 'Consistency King',     description: 'Maintain a 60-day streak on any habit',      icon: '👑', type: 'streak' },
  { key: 'STREAK_100',   title: 'Unstoppable',          description: 'Maintain a 100-day streak on any habit',     icon: '⚡', type: 'streak' },

  // Completion badges
  { key: 'FIRST_HABIT',      title: 'First Step',          description: 'Create your first habit',                   icon: '🌱', type: 'completion' },
  { key: 'FIVE_HABITS',      title: 'Habit Builder',       description: 'Create 5 habits',                           icon: '🧱', type: 'completion' },
  { key: 'TEN_HABITS',       title: 'Habit Architect',     description: 'Create 10 habits',                          icon: '🏗️', type: 'completion' },
  { key: 'TOTAL_50',         title: 'Half Century',        description: 'Complete 50 total habit check-ins',          icon: '📌', type: 'completion' },
  { key: 'TOTAL_100',        title: 'Century Club',        description: 'Complete 100 total habit check-ins',         icon: '💯', type: 'completion' },
  { key: 'TOTAL_500',        title: 'Aura Machine',        description: 'Complete 500 total habit check-ins',         icon: '🤖', type: 'completion' },

  // Consistency badges
  { key: 'PERFECT_WEEK',     title: 'Perfect Week',        description: 'Complete all habits every day for 7 days',   icon: '⭐', type: 'consistency' },
  { key: 'CONSISTENT_MONTH', title: 'Monthly Master',      description: 'Maintain 80%+ completion for a full month',  icon: '📅', type: 'consistency' },
  { key: 'EARLY_BIRD',       title: 'Early Bird',          description: 'Complete 10+ habits before 8 AM',            icon: '🌅', type: 'consistency' },
  { key: 'NIGHT_OWL',        title: 'Night Owl',           description: 'Complete 10+ habits after 8 PM',             icon: '🦉', type: 'consistency' },

  // Special badges
  { key: 'LEVEL_10',         title: 'Double Digits',       description: 'Reach Level 10',                            icon: '🎯', type: 'special' },
  { key: 'LEVEL_25',         title: 'Max Level',           description: 'Reach Level 25 — Aura God',                 icon: '✨', type: 'special' },
  { key: 'XP_1000',          title: 'XP Milestone',        description: 'Earn 1,000 total XP',                       icon: '💎', type: 'special' },
  { key: 'XP_10000',         title: 'XP Titan',            description: 'Earn 10,000 total XP',                      icon: '🌟', type: 'special' },
];

// ─── Default Categories ───
export const DEFAULT_CATEGORIES = [
  { name: 'Health', colorHex: '#BEE8D3', icon: '💪' },
  { name: 'Study', colorHex: '#CFE8FF', icon: '📚' },
  { name: 'Fitness', colorHex: '#FCE6A8', icon: '🏃' },
  { name: 'Mindfulness', colorHex: '#EFA3B1', icon: '🧘' },
  { name: 'Work', colorHex: '#D4C5F9', icon: '💼' },
  { name: 'Social', colorHex: '#FFD4B2', icon: '👥' },
  { name: 'Hobby', colorHex: '#C8F6D0', icon: '🎨' },
  { name: 'Finance', colorHex: '#B2E8FF', icon: '💰' },
];

export const AI_MOCK_SUGGESTIONS = [
  { text: 'You are strongest on weekdays — try to maintain consistency on weekends too.', type: 'pattern' },
  { text: 'Your Health habits are more consistent than Study habits. Review your study schedule.', type: 'comparison' },
  { text: 'Try moving your reading habit to morning for better retention.', type: 'timing' },
  { text: 'Your 7-day streak is great! Keep it up — you are building lasting discipline.', type: 'motivation' },
  { text: 'You tend to skip habits on Mondays. Consider a lighter Monday routine.', type: 'schedule' },
];
