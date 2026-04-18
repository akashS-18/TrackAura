import { TriggerType } from '../models/Notification';

/**
 * Habit insight summary shape used by all detection functions.
 */
export interface HabitInsightSummary {
  completionRate: number;        // 0-100
  totalHabits: number;
  currentStreak: number;
  bestStreak: number;
  pendingToday: string[];        // habit titles not completed today
  weakestHabits: string[];       // habits with < 30% completion in last 7 days
  strongestHabits: string[];     // habits with > 70% completion in last 7 days
  recentDrop: boolean;           // last 3 days worse than previous 7 days avg
  missedDays: number;            // days with 0 completions in last 7 days
  totalCompletedLast7: number;
  totalPossibleLast7: number;
  last3DaysRate: number;         // completion rate for last 3 days
  prev7DaysRate: number;         // completion rate for 7 days before that
  difficultyDistribution?: {
    easy: number;
    medium: number;
    hard: number;
  };
  consecutiveMissedDays?: number; // count of days in a row with 0 completions (for MOTIVATIONAL_NUDGE)
  milestoneStreak?: number;       // streak milestone hit (7, 30, 100) for STREAK_CELEBRATION
  timeOfDayStats?: {              // completion counts by time window over last 7 days
    morning: number;
    afternoon: number;
    evening: number;
    night: number;
  };
  weekOverWeekChange?: number;    // % change: (last3DaysRate - prev7DaysRate) / prev7DaysRate
}

/**
 * Triggers burnout warning if score > 70.
 */
export function detectBurnout(summary: HabitInsightSummary): TriggerType | null {
  const { burnoutScore } = calculateBurnoutScore(summary);
  if (burnoutScore >= 70) {
    return 'BURNOUT_WARNING';
  }
  return null;
}

/**
 * Calculates a Burnout Score (0-100) based on workload, difficulty, and drop-off rate.
 */
export function calculateBurnoutScore(summary: HabitInsightSummary) {
  const { completionRate, totalHabits, recentDrop, missedDays, difficultyDistribution } = summary;
  
  // 1. Habit Count Overload (0-25 pts)
  // Penalize having > 6 habits
  const countPts = totalHabits > 6 ? Math.min(25, (totalHabits - 6) * 5) : 0;

  // 2. Difficulty-Weighted Load (0-25 pts)
  // If user has many 'hard' habits, burnout risk increases
  let diffPts = 0;
  if (difficultyDistribution) {
    const { hard = 0, medium = 0 } = difficultyDistribution;
    // e.g. 3 hard habits = 15 pts, 5 medium = 10 pts
    diffPts = Math.min(25, (hard * 5) + (medium * 2));
  }

  // 3. Completion Rate Drop (0-25 pts)
  const dropPts = recentDrop ? 25 : 0;

  // 4. Missed Days Frequency (0-25 pts)
  // More than 2 missed days in last 7 indicates struggling
  const missedPts = missedDays >= 2 ? Math.min(25, (missedDays - 1) * 8) : 0;

  // Base burnout score
  let burnoutScore = Math.round(countPts + diffPts + dropPts + missedPts);
  
  // If user has very low completion overall, force higher bound
  if (completionRate <= 30 && totalHabits > 4) {
    burnoutScore = Math.max(burnoutScore, 65);
  }

  return { 
    burnoutScore: Math.min(100, burnoutScore), 
    factors: { countPts, diffPts, dropPts, missedPts } 
  };
}

/**
 * Identifies the lowest-impact or hardest habits that might be causing friction.
 */
export function suggestHabitsToReduce(summary: HabitInsightSummary): string[] {
  // Recommend dropping the weakest habits if burnout is high
  return summary.weakestHabits.slice(0, 2);
}

/**
 * Detects streak risk when user has pending habits today and an active streak.
 */
export function detectStreakRisk(summary: HabitInsightSummary): TriggerType | null {
  if (summary.pendingToday.length > 0 && summary.currentStreak > 0) {
    return 'STREAK_RISK';
  }
  return null;
}

/**
 * Detects habit risk when specific habits are repeatedly missed.
 */
export function detectHabitRisk(summary: HabitInsightSummary): TriggerType | null {
  if (summary.weakestHabits.length > 0) {
    return 'HABIT_RISK';
  }
  return null;
}

/**
 * Detects low consistency when overall completion rate is below 50%.
 */
export function detectLowConsistency(summary: HabitInsightSummary): TriggerType | null {
  if (summary.completionRate < 50) {
    return 'LOW_CONSISTENCY';
  }
  return null;
}

/**
 * Detects if a specific habit was missed that the user usually completes by this hour.
 */
export function detectMissedHabitAlert(summary: HabitInsightSummary): TriggerType | null {
  // Trigger if more than half pending habits are "weakest" (frequently missed)
  const missedAndWeak = summary.pendingToday.filter(h => summary.weakestHabits.includes(h));
  if (missedAndWeak.length > 0 && summary.pendingToday.length > 0) {
    return 'MISSED_HABIT_ALERT';
  }
  return null;
}

/**
 * Detects if user needs a motivational nudge (2+ consecutive missed days).
 */
export function detectMotivationalNudge(summary: HabitInsightSummary): TriggerType | null {
  if ((summary.consecutiveMissedDays || 0) >= 2 && summary.completionRate < 40) {
    return 'MOTIVATIONAL_NUDGE';
  }
  return null;
}

/**
 * Detects streak milestone celebrations (7, 30, 100 days).
 */
export function detectStreakCelebration(summary: HabitInsightSummary): TriggerType | null {
  const milestones = [7, 30, 100];
  if (summary.milestoneStreak && milestones.includes(summary.milestoneStreak)) {
    return 'STREAK_CELEBRATION';
  }
  return null;
}

/**
 * Runs all detection checks in priority order and returns the first match.
 * Priority: STREAK_CELEBRATION > BURNOUT > STREAK_RISK > MISSED_HABIT > HABIT_RISK > MOTIVATIONAL_NUDGE > LOW_CONSISTENCY
 */
export function detectTrigger(summary: HabitInsightSummary): TriggerType | null {
  return (
    detectStreakCelebration(summary) ||
    detectBurnout(summary) ||
    detectStreakRisk(summary) ||
    detectMissedHabitAlert(summary) ||
    detectHabitRisk(summary) ||
    detectMotivationalNudge(summary) ||
    detectLowConsistency(summary)
  );
}
