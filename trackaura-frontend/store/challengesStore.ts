import { create } from 'zustand';
import api from '../lib/api';

export interface UserChallenge {
  _id: string;
  challengeId: string;
  startDate: string;
  currentDay: number;
  completedDays: string[];
  status: 'active' | 'completed' | 'failed' | 'paused';
  xpEarned: number;
  completedAt?: string;
}

export interface Challenge {
  _id: string;
  title: string;
  description: string;
  emoji: string;
  category: string;
  durationDays: number;
  xpReward: number;
  badgeLabel: string;
  badgeEmoji: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  rules: string[];
  createdBy?: string; // if set → custom (user-created)
  userChallenge: UserChallenge | null;
}

export interface CreateChallengeInput {
  title: string;
  description: string;
  emoji: string;
  category: string;
  durationDays: number;
  xpReward?: number;
  badgeLabel: string;
  badgeEmoji: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  rules: string[];
}

interface ChallengesState {
  challenges: Challenge[];
  isLoading: boolean;
  error: string | null;
  fetchChallenges: () => Promise<void>;
  createChallenge: (data: CreateChallengeInput) => Promise<void>;
  deleteChallenge: (challengeId: string) => Promise<void>;
  joinChallenge: (challengeId: string) => Promise<void>;
  checkIn: (userChallengeId: string) => Promise<void>;
  quitChallenge: (userChallengeId: string) => Promise<void>;
}

export const useChallengesStore = create<ChallengesState>((set) => ({
  challenges: [],
  isLoading: false,
  error: null,

  fetchChallenges: async () => {
    set({ isLoading: true, error: null });
    try {
      const res: any = await api.get('/challenges');
      set({ challenges: res?.data ?? res ?? [], isLoading: false });
    } catch (e: any) {
      set({ isLoading: false, error: e.message });
    }
  },

  createChallenge: async (data) => {
    const res: any = await api.post('/challenges', data);
    const challenge: Challenge = res?.data ?? res;
    set(s => ({ challenges: [challenge, ...s.challenges] }));
  },

  deleteChallenge: async (challengeId) => {
    await api.delete(`/challenges/${challengeId}`);
    set(s => ({ challenges: s.challenges.filter(c => c._id !== challengeId) }));
  },

  joinChallenge: async (challengeId) => {
    const res: any = await api.post(`/challenges/${challengeId}/join`, {});
    const uc: UserChallenge = res?.data ?? res;
    set(s => ({
      challenges: s.challenges.map(c =>
        c._id === challengeId ? { ...c, userChallenge: uc } : c
      ),
    }));
  },

  checkIn: async (userChallengeId) => {
    const res: any = await api.post(`/challenges/${userChallengeId}/checkin`, {});
    const updated: UserChallenge = res?.data ?? res;
    set(s => ({
      challenges: s.challenges.map(c =>
        c.userChallenge?._id === userChallengeId
          ? { ...c, userChallenge: updated }
          : c
      ),
    }));
  },

  quitChallenge: async (userChallengeId) => {
    await api.delete(`/challenges/${userChallengeId}/quit`);
    set(s => ({
      challenges: s.challenges.map(c =>
        c.userChallenge?._id === userChallengeId
          ? { ...c, userChallenge: null }
          : c
      ),
    }));
  },
}));
