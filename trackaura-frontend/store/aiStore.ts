import { create } from 'zustand';
import api from '../lib/api';

export interface AIInsightsData {
  consistencyScore: number;
  smartHabitAnalysis: string[];
  personalizedSuggestions: string[];
  burnoutDetection: string | null;
  weeklyReport: string;
  predictiveInsights: string[];
  habitPerformanceRanking: {
    best: string;
    worst: string;
    mostSkipped: string;
  };
  smartReminderOptimization: string[];
  goalOptimization: string[];
}

interface AIState {
  insights: AIInsightsData | null;
  isLoading: boolean;
  error: string | null;
  fetchInsights: () => Promise<void>;
}

export const useAIStore = create<AIState>((set) => ({
  insights: null,
  isLoading: false,
  error: null,

  fetchInsights: async () => {
    set({ isLoading: true, error: null });
    try {
      // Assuming api maps to /api endpoint where AI routes are attached
      const { data } = await api.get('/ai');
      set({ insights: data, isLoading: false });
    } catch (error: any) {
      set({ 
        isLoading: false, 
        error: error.message || 'Failed to fetch AI insights'
      });
    }
  },
}));
