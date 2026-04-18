import { create } from 'zustand';
import api from '../lib/api';

export interface AnalyticsData {
  overview: {
    totalHabits: number;
    totalCompleted: number;
    totalPossible: number;
    completionPercentage: number;
  };
  dailyData: {
    date: string;
    day: number;
    completed: number;
    total: number;
    percentage: number;
  }[];
  weeklyData: {
    week: number;
    completed: number;
    total: number;
    percentage: number;
  }[];
  categoryData: {
    name: string;
    color: string;
    percentage: number;
    completions: number;
  }[];
  habitData: {
    id: string;
    title: string;
    icon: string;
    completions: number;
    total: number;
    percentage: number;
    currentStreak: number;
    bestStreak: number;
  }[];
  timeOfDayData?: {
    name: string;
    value: number;
    percentage: number;
  }[];
  dayOfWeekData?: {
    name: string;
    completed: number;
    total: number;
    percentage: number;
  }[];
}

interface AnalyticsState {
  data: AnalyticsData | null;
  isLoading: boolean;
  fetchAnalytics: (month?: number, year?: number) => Promise<void>;
}

export const useAnalyticsStore = create<AnalyticsState>((set) => ({
  data: null,
  isLoading: false,

  fetchAnalytics: async (month, year) => {
    set({ isLoading: true });
    try {
      const url = month && year ? `/analytics?month=${month}&year=${year}` : '/analytics';
      const { data } = await api.get(url);
      set({ data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },
}));
