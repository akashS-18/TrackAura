import { create } from 'zustand';
import api from '../lib/api';

export interface FocusSession {
  _id: string;
  userId: string;
  duration: number;
  type: 'pomodoro' | 'short_break' | 'long_break';
  completed: boolean;
  habitId?: string;
  startTime: string;
  endTime?: string;
}

export interface FocusStats {
  totalMinutes: number;
  pomodorosCompleted: number;
}

interface FocusState {
  activeSession: FocusSession | null;
  history: FocusSession[];
  stats: FocusStats;
  isLoading: boolean;

  startSession: (payload: { duration: number; type: FocusSession['type']; habitId?: string }) => Promise<FocusSession | null>;
  completeSession: (id: string) => Promise<void>;
  cancelSession: (id: string) => Promise<void>;
  fetchHistory: () => Promise<void>;
}

export const useFocusStore = create<FocusState>((set, get) => ({
  activeSession: null,
  history: [],
  stats: { totalMinutes: 0, pomodorosCompleted: 0 },
  isLoading: false,

  startSession: async (payload) => {
    set({ isLoading: true });
    try {
      const { data } = await api.post('/focus/start', payload);
      const session: FocusSession = data.data;
      set({ activeSession: session, isLoading: false });
      return session;
    } catch (err: any) {
      set({ isLoading: false });
      return null;
    }
  },

  completeSession: async (id) => {
    try {
      await api.post(`/focus/${id}/complete`);
      set({ activeSession: null });
      // Refresh history stats
      get().fetchHistory();
    } catch (err) {
      console.error('Failed to complete session', err);
    }
  },

  cancelSession: async (id) => {
    try {
      await api.post(`/focus/${id}/cancel`);
      set({ activeSession: null });
    } catch (err) {
      console.error('Failed to cancel session', err);
    }
  },

  fetchHistory: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/focus/history');
      set({
        history: data.data?.sessions || [],
        stats: data.data?.stats || { totalMinutes: 0, pomodorosCompleted: 0 },
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },
}));
