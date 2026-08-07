import { create } from 'zustand';
import api from '../lib/api';

export interface ChatMessage {
  _id?: string;
  role: 'user' | 'assistant';
  message: string;
  createdAt?: string;
  isStreaming?: boolean;
}

interface ChatState {
  messages: ChatMessage[];
  isStreaming: boolean;
  isLoading: boolean;
  error: string | null;
  fetchHistory: () => Promise<void>;
  sendMessage: (text: string) => Promise<void>;
  clearError: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isStreaming: false,
  isLoading: false,
  error: null,

  fetchHistory: async () => {
    set({ isLoading: true, error: null });
    try {
      const res: any = await api.get('/ai/chat-history');
      const history = (res.data || []).map((m: any) => ({
        _id: m._id,
        role: m.role,
        message: m.message,
        createdAt: m.createdAt,
      }));
      set({ messages: history, isLoading: false });
    } catch (error: any) {
      set({ isLoading: false, error: error.message });
    }
  },

  sendMessage: async (text: string) => {
    const userMsg: ChatMessage = { role: 'user', message: text, createdAt: new Date().toISOString() };
    const assistantMsg: ChatMessage = { role: 'assistant', message: '', isStreaming: true, createdAt: new Date().toISOString() };

    set((state) => ({
      messages: [...state.messages, userMsg, assistantMsg],
      isStreaming: true,
      error: null,
    }));

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('trackaura_token') : null;

      if (!token) {
        throw new Error('AUTH_REQUIRED');
      }

      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

      const response = await fetch(`${baseUrl}/ai/chat-stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: text }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('AUTH_REQUIRED');
        }
        throw new Error('Failed to connect to AsHH');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response stream');
      }

      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              if (data.type === 'chunk') {
                fullText += data.content;
                set((state) => {
                  const msgs = [...state.messages];
                  const lastIdx = msgs.length - 1;
                  if (lastIdx >= 0 && msgs[lastIdx].role === 'assistant') {
                    msgs[lastIdx] = { ...msgs[lastIdx], message: fullText };
                  }
                  return { messages: msgs };
                });
              } else if (data.type === 'done') {
                set((state) => {
                  const msgs = [...state.messages];
                  const lastIdx = msgs.length - 1;
                  if (lastIdx >= 0 && msgs[lastIdx].role === 'assistant') {
                    msgs[lastIdx] = { ...msgs[lastIdx], message: data.content, isStreaming: false };
                  }
                  return { messages: msgs, isStreaming: false };
                });
              } else if (data.type === 'error') {
                set((state) => {
                  const msgs = [...state.messages];
                  const lastIdx = msgs.length - 1;
                  if (lastIdx >= 0 && msgs[lastIdx].role === 'assistant') {
                    msgs[lastIdx] = { ...msgs[lastIdx], message: data.content, isStreaming: false };
                  }
                  return { messages: msgs, isStreaming: false, error: data.content };
                });
              }
            } catch {
              // Skip malformed JSON chunks
            }
          }
        }
      }

      // Ensure streaming flag is cleared
      set({ isStreaming: false });
    } catch (error: any) {
      const isAuthError = error.message === 'AUTH_REQUIRED';
      const errorMessage = isAuthError
        ? 'Please log in to chat with AsHH. Sign in or create an account to get started! 🔒'
        : 'Sorry, I couldn\'t connect right now. Please try again.';

      set((state) => {
        const msgs = [...state.messages];
        const lastIdx = msgs.length - 1;
        if (lastIdx >= 0 && msgs[lastIdx].role === 'assistant') {
          msgs[lastIdx] = {
            ...msgs[lastIdx],
            message: errorMessage,
            isStreaming: false,
          };
        }
        return { messages: msgs, isStreaming: false, error: errorMessage };
      });
    }
  },

  clearError: () => set({ error: null }),
}));
