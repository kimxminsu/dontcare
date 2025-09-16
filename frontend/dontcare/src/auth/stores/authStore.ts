import { create } from 'zustand';
import type { User, TokenResponse } from '@/auth/types/auth.api.types';

interface AuthState {
  // 상태
  isAuthenticated: boolean;
  user: User | null;
  accessToken: string | null;
  // refreshToken은 httpOnly 쿠키에서 관리하므로 메모리에서 제거

  // 액션
  login: (tokens: TokenResponse, user: User) => void;
  logout: () => void;
  setUser: (user: User | null) => void;
  setAccessToken: (accessToken: string) => void;
  clearAuth: () => void;
  getAccessToken: () => string | null;
}

const initialState: Pick<AuthState, 'isAuthenticated' | 'user' | 'accessToken'> = {
  isAuthenticated: false,
  user: null,
  accessToken: null,
};

export const useAuthStore = create<AuthState>((set, get) => ({
  // 초기 상태
  ...initialState,

  // 액션들
  login: (tokens, user) => {
    set({
      isAuthenticated: true,
      accessToken: tokens.access,
      // refreshToken은 httpOnly 쿠키에서 관리
      user,
    });
  },

  logout: () => get().clearAuth(),

  setUser: (user) => {
    set({ user });
  },

  setAccessToken: (accessToken) => {
    set({
      accessToken,
      isAuthenticated: Boolean(accessToken),
    });
  },

  clearAuth: () => set(() => ({ ...initialState })),

  getAccessToken: () => {
    return get().accessToken;
  },
}));
