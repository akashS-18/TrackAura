import { create } from 'zustand';
import api from '../lib/api';

export interface Category {
  _id: string;
  name: string;
  colorHex: string;
  icon: string;
  description?: string;
}

interface CategoriesState {
  categories: Category[];
  isLoading: boolean;
  fetchCategories: () => Promise<void>;
  createCategory: (data: any) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
}

export const useCategoriesStore = create<CategoriesState>((set) => ({
  categories: [],
  isLoading: false,

  fetchCategories: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/categories');
      set({ categories: data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  createCategory: async (categoryData) => {
    try {
      const { data } = await api.post('/categories', categoryData);
      set((state) => ({ categories: [data, ...state.categories] }));
    } catch (error) {
      throw error;
    }
  },

  deleteCategory: async (id) => {
    try {
      await api.delete(`/categories/${id}`);
      set((state) => ({
        categories: state.categories.filter((c) => c._id !== id),
      }));
    } catch (error) {
      throw error;
    }
  },
}));
