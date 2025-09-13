import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, TokenResponse } from '@/auth/types/auth.api.types';

interface AuthState {
  // 상태
  isAuthenticated: boolean;
  user: User | null;
  tokens: TokenResponse | null;

  // 액션
  login: (tokens: TokenResponse, user: User) => void;
  logout: () => void;
  setUser: (user: User) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // 초기 상태
      isAuthenticated: false,
      user: null,
      tokens: null,

      // 액션들
      login: (tokens, user) => {
        set({
          isAuthenticated: true,
          tokens,
          user,
        });
      },

      logout: () => {
        set({
          isAuthenticated: false,
          tokens: null,
          user: null,
        });
      },

      setUser: (user) => {
        set({ user });
      },

      clearAuth: () => {
        set({
          isAuthenticated: false,
          tokens: null,
          user: null,
        });
      },
    }),
    {
      name: 'auth-storage', // localStorage 키
      // tokens와 user만 persist하고, isAuthenticated는 계산된 값으로 처리
      partialize: (state) => ({
        tokens: state.tokens,
        user: state.user,
      }),
      // persist된 데이터를 복원할 때 isAuthenticated 계산
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isAuthenticated = !!(state.tokens && state.user);
        }
      },
    },
  ),
);
