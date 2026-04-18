import { create } from 'zustand';
import api from '../lib/api';

export interface User {
  id: string;
  name: string;
  email: string;
  totalXP: number;
  level: number;
  currentStreak?: number;
  bestStreak?: number;
  themeMode?: 'light' | 'dark' | 'system';
  avatar?: string;
  levelInfo?: {
    level: number;
    title: string;
    minXP: number;
    maxXP: number;
    progressPercent: number;
  };
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  fetchProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (credentials) => {
    try {
      const { data } = await api.post('/auth/login', credentials);
      localStorage.setItem('trackaura_token', data.token);
      set({ user: data.user, token: data.token, isAuthenticated: true });
    } catch (error) {
      throw error;
    }
  },

  register: async (credentials) => {
    try {
      const { data } = await api.post('/auth/register', credentials);
      localStorage.setItem('trackaura_token', data.token);
      set({ user: data.user, token: data.token, isAuthenticated: true });
    } catch (error) {
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('trackaura_token');
    set({ user: null, token: null, isAuthenticated: false });
    window.location.href = '/login';
  },

  fetchProfile: async () => {
    try {
      if (!localStorage.getItem('trackaura_token')) {
        set({ isLoading: false });
        return;
      }
      const { data } = await api.get('/auth/me');
      set({ user: data, isAuthenticated: true, isLoading: false });
    } catch (error) {
      localStorage.removeItem('trackaura_token');
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
