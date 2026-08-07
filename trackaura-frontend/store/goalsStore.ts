import { create } from 'zustand';
import api from '../lib/api';

export interface Milestone {
  _id?: string;
  label: string;
  targetValue: number;
  achieved: boolean;
  achievedAt?: string;
}

export interface Goal {
  _id: string;
  title: string;
  description?: string;
  emoji: string;
  category: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline?: string;
  status: 'active' | 'completed' | 'paused';
  aiPrediction?: string;
  milestones: Milestone[];
  createdAt: string;
  updatedAt: string;
}

interface GoalsState {
  goals: Goal[];
  isLoading: boolean;
  error: string | null;
  fetchGoals: () => Promise<void>;
  createGoal: (data: Partial<Goal> & { milestones?: { label: string; targetValue: number }[] }) => Promise<void>;
  updateProgress: (id: string, currentValue: number) => Promise<void>;
  toggleStatus: (id: string, status: Goal['status']) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
}

export const useGoalsStore = create<GoalsState>((set) => ({
  goals: [],
  isLoading: false,
  error: null,

  fetchGoals: async () => {
    set({ isLoading: true, error: null });
    try {
      const res: any = await api.get('/goals');
      set({ goals: res?.data ?? res ?? [], isLoading: false });
    } catch (e: any) {
      set({ isLoading: false, error: e.message });
    }
  },

  createGoal: async (data) => {
    const res: any = await api.post('/goals', data);
    const goal: Goal = res?.data ?? res;
    set(s => ({ goals: [goal, ...s.goals] }));
  },

  updateProgress: async (id, currentValue) => {
    const res: any = await api.patch(`/goals/${id}/progress`, { currentValue });
    const updated: Goal = res?.data ?? res;
    set(s => ({ goals: s.goals.map(g => g._id === id ? updated : g) }));
  },

  toggleStatus: async (id, status) => {
    const res: any = await api.patch(`/goals/${id}/status`, { status });
    const updated: Goal = res?.data ?? res;
    set(s => ({ goals: s.goals.map(g => g._id === id ? updated : g) }));
  },

  deleteGoal: async (id) => {
    await api.delete(`/goals/${id}`);
    set(s => ({ goals: s.goals.filter(g => g._id !== id) }));
  },
}));
