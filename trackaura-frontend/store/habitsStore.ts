import { create } from 'zustand';
import api from '../lib/api';

export interface Habit {
  _id: string;
  title: string;
  categoryName?: string;
  categoryColor?: string;
  icon?: string;
  emoji?: string;
  targetFrequency: 'daily' | 'weekly' | 'custom';
  difficulty: 'easy' | 'medium' | 'hard';
  weight: number;
  scheduleDays: number[];
  preferredTime: 'morning' | 'afternoon' | 'evening' | 'anytime';
  currentStreak: number;
  bestStreak: number;
  totalCompletions: number;
}

export interface HabitLog {
  _id: string;
  habitId: string;
  date: string;
  completed: boolean;
  xpEarned: number;
}

interface HabitsState {
  habits: Habit[];
  logs: Record<string, HabitLog[]>; // habitId -> logs array
  isLoading: boolean;
  fetchHabits: () => Promise<void>;
  createHabit: (data: any) => Promise<void>;
  updateHabit: (id: string, data: any) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabit: (habitId: string, date: string, completed: boolean) => Promise<void>;
  fetchLogsForMonth: (month: number, year: number) => Promise<void>;
}

export const useHabitsStore = create<HabitsState>((set, get) => ({
  habits: [],
  logs: {},
  isLoading: false,

  fetchHabits: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/habits');
      set({ habits: data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  createHabit: async (habitData) => {
    try {
      const { data } = await api.post('/habits', habitData);
      set((state) => ({ habits: [data, ...state.habits] }));
    } catch (error) {
      throw error;
    }
  },

  updateHabit: async (id, habitData) => {
    try {
      const { data } = await api.put(`/habits/${id}`, habitData);
      set((state) => ({
        habits: state.habits.map((h) => (h._id === id ? data : h)),
      }));
    } catch (error) {
      throw error;
    }
  },

  deleteHabit: async (id) => {
    try {
      await api.delete(`/habits/${id}`);
      set((state) => ({
        habits: state.habits.filter((h) => h._id !== id),
      }));
    } catch (error) {
      throw error;
    }
  },

  toggleHabit: async (habitId, date, completed) => {
    try {
      const { data } = await api.post(`/habits/${habitId}/toggle`, { date, completed });
      
      // Update local logs state optimistically
      set((state) => {
        const habitLogs = [...(state.logs[habitId] || [])];
        const existingIndex = habitLogs.findIndex(l => l.date === date);
        if (existingIndex > -1) {
          habitLogs[existingIndex] = data.log;
        } else {
          habitLogs.push(data.log);
        }
        
        // Find habit and update streak
        const habits = state.habits.map(h => {
          if (h._id === habitId) {
            return { ...h, currentStreak: data.streak, totalCompletions: completed ? h.totalCompletions + 1 : h.totalCompletions - 1 };
          }
          return h;
        });

        return { logs: { ...state.logs, [habitId]: habitLogs }, habits };
      });
    } catch (error) {
      throw error;
    }
  },

  fetchLogsForMonth: async (month, year) => {
    try {
      const { data } = await api.get(`/habits/logs/all?month=${month}&year=${year}`);
      
      // Group logs by habitId
      const groupedLogs: Record<string, HabitLog[]> = {};
      data.forEach((log: HabitLog) => {
        if (!groupedLogs[log.habitId]) groupedLogs[log.habitId] = [];
        groupedLogs[log.habitId].push(log);
      });
      
      set({ logs: groupedLogs });
    } catch (error) {
      throw error;
    }
  },
}));
