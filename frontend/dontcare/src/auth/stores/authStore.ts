import { create } from 'zustand';
import type { User, TokenResponse } from '@/auth/types/auth.api.types';

interface AuthState {
  // 상태
  isAuthenticated: boolean;
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;

  // 액션
  login: (tokens: TokenResponse, user: User) => void;
  logout: () => void;
  setUser: (user: User | null) => void;
  setAccessToken: (accessToken: string) => void;
  setRefreshToken: (refreshToken: string | null) => void;
  clearAuth: () => void;
  getAccessToken: () => string | null;
  getRefreshToken: () => string | null;
}

const initialState: Pick<AuthState, 'isAuthenticated' | 'user' | 'accessToken' | 'refreshToken'> = {
  isAuthenticated: false,
  user: null,
  accessToken: null,
  refreshToken: null,
};

export const useAuthStore = create<AuthState>((set, get) => ({
  // 초기 상태
  ...initialState,

  // 액션들
  login: (tokens, user) => {
    console.log('🏪 [AUTH_STORE] 로그인 상태 저장:', {
      isAuthenticated: true,
      hasAccessToken: !!tokens.access,
      hasRefreshToken: !!tokens.refresh,
      hasUser: !!user,
      userEmail: user?.email,
      accessTokenLength: tokens.access?.length || 0,
      refreshTokenLength: tokens.refresh?.length || 0,
    });

    set({
      isAuthenticated: true,
      accessToken: tokens.access,
      refreshToken: tokens.refresh,
      user,
    });

    console.log('🏪 [AUTH_STORE] 로그인 상태 저장 완료');
  },

  logout: () => get().clearAuth(),

  setUser: (user) => {
    console.log('🏪 [AUTH_STORE] 사용자 정보 설정:', {
      hasUser: !!user,
      userEmail: user?.email,
    });
    set({ user });
    console.log('🏪 [AUTH_STORE] 사용자 정보 설정 완료');
  },

  setAccessToken: (accessToken) => {
    set({
      accessToken,
      isAuthenticated: Boolean(accessToken),
    });
  },

  setRefreshToken: (refreshToken) => {
    set({ refreshToken });
  },

  clearAuth: () => {
    console.log('🏪 [AUTH_STORE] 인증 상태 초기화');
    set(() => ({ ...initialState }));
    console.log('🏪 [AUTH_STORE] 인증 상태 초기화 완료');
  },

  getAccessToken: () => {
    const token = get().accessToken;
    console.log('🏪 [AUTH_STORE] Access Token 조회:', {
      hasToken: !!token,
      tokenLength: token?.length || 0,
    });
    return token;
  },

  getRefreshToken: () => {
    const token = get().refreshToken;
    console.log('🏪 [AUTH_STORE] Refresh Token 조회:', {
      hasToken: !!token,
      tokenLength: token?.length || 0,
    });
    return token;
  },
}));
