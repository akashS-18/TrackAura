import { create } from 'zustand';
import api from '../lib/api';

export interface Badge {
  key: string;
  title: string;
  description: string;
  icon: string;
  type: 'streak' | 'completion' | 'consistency' | 'special';
  earned: boolean;
  unlockedAt: string | null;
}

export interface StreakIntelligence {
  riskScore: number;
  weakDays: { day: string; dayIndex: number; avgCompletion: number }[];
  isWeakDayToday: boolean;
  streakHistory: { date: string; completedAll: boolean }[];
  currentStreak: number;
  bestStreak: number;
  pendingToday: string[];
  prediction: string;
  burnoutScore: number;
}

export interface DailyCoaching {
  sections: {
    yesterdayAnalysis: string;
    optimization: string;
    pattern: string;
    actionPlan: string;
  };
  raw?: string;
}

interface GamificationState {
  badges: Badge[];
  streakIntelligence: StreakIntelligence | null;
  dailyCoaching: DailyCoaching | null;
  badgesLoading: boolean;
  streakLoading: boolean;
  coachingLoading: boolean;
  fetchBadges: () => Promise<void>;
  fetchStreakIntelligence: () => Promise<void>;
  fetchDailyCoaching: () => Promise<void>;
}

export const useGamificationStore = create<GamificationState>((set) => ({
  badges: [],
  streakIntelligence: null,
  dailyCoaching: null,
  badgesLoading: false,
  streakLoading: false,
  coachingLoading: false,

  fetchBadges: async () => {
    set({ badgesLoading: true });
    try {
      const { data } = await api.get('/badges');
      set({ badges: data, badgesLoading: false });
    } catch {
      set({ badgesLoading: false });
    }
  },

  fetchStreakIntelligence: async () => {
    set({ streakLoading: true });
    try {
      const { data } = await api.get('/analytics/streak-intelligence');
      set({ streakIntelligence: data, streakLoading: false });
    } catch {
      set({ streakLoading: false });
    }
  },

  fetchDailyCoaching: async () => {
    set({ coachingLoading: true });
    try {
      const { data } = await api.post('/ai/daily-coaching');
      set({ dailyCoaching: data, coachingLoading: false });
    } catch {
      set({ coachingLoading: false });
    }
  },
}));
