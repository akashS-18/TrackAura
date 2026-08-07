import { LEVEL_THRESHOLDS } from '../config/constants';

export const getLevel = (totalXP: number): { level: number; title: string; minXP: number; maxXP: number; progressPercent: number } => {
  let current = LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  for (const threshold of LEVEL_THRESHOLDS) {
    if (totalXP >= threshold.minXP && totalXP <= threshold.maxXP) {
      current = threshold;
      break;
    }
  }
  const range = current.maxXP === Infinity ? 500 : current.maxXP - current.minXP;
  const progress = totalXP - current.minXP;
  const progressPercent = Math.min(100, Math.round((progress / range) * 100));
  return { level: current.level, title: current.title, minXP: current.minXP, maxXP: current.maxXP, progressPercent };
};
