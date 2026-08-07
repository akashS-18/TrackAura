import { create } from 'zustand';
import api from '../lib/api';

export interface RecommendedHabit {
  habitId: string;
  title: string;
  bestTimeWindow: string;
  priorityScore: number;
  reasoning: string;
}

export interface FallbackHabit {
  habitId: string;
  title: string;
  reducedTarget: string;
}

export interface DailyPlanData {
  _id: string;
  date: string;
  burnoutRisk: 'low' | 'medium' | 'high';
  difficultyBalance: { easy: number; medium: number; hard: number };
  recommendedOrder: RecommendedHabit[];
  fallbackPlan: FallbackHabit[];
  createdAt: string;
}

interface DailyPlanState {
  plan: DailyPlanData | null;
  isLoading: boolean;
  isGenerating: boolean;
  error: string | null;
  fetchTodayPlan: () => Promise<void>;
  generatePlan: () => Promise<void>;
}

export const useDailyPlanStore = create<DailyPlanState>((set) => ({
  plan: null,
  isLoading: false,
  isGenerating: false,
  error: null,

  fetchTodayPlan: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.get('/ai/daily-plan/today');
      set({ plan: (data as any)?.data ?? null, isLoading: false });
    } catch (error: any) {
      set({ isLoading: false, error: error.message || 'Failed to fetch daily plan' });
    }
  },

  generatePlan: async () => {
    set({ isGenerating: true, error: null });
    try {
      const data = await api.post('/ai/generate-daily-plan', {});
      set({ plan: (data as any)?.data ?? null, isGenerating: false });
    } catch (error: any) {
      set({ isGenerating: false, error: error.message || 'Failed to generate daily plan' });
    }
  },
}));
